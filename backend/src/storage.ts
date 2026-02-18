import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import type { DayFile } from "./types.js";

const client = new S3Client({
  endpoint: process.env.BUCKET_ENDPOINT,
  region: process.env.BUCKET_REGION ?? "auto",
  credentials: {
    accessKeyId: process.env.BUCKET_ACCESS_KEY_ID!,
    secretAccessKey: process.env.BUCKET_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true,
});

const BUCKET = process.env.BUCKET_NAME!;

function keyForDate(date: string) {
  return `${date}.json`;
}

export async function getDay(date: string): Promise<DayFile> {
  try {
    const res = await client.send(
      new GetObjectCommand({ Bucket: BUCKET, Key: keyForDate(date) })
    );
    const body = await res.Body!.transformToString();
    return JSON.parse(body) as DayFile;
  } catch (err: unknown) {
    const name = (err as { name?: string }).name;
    if (name === "NoSuchKey" || name === "NotFound") {
      return { date, closed: false, items: [] };
    }
    throw err;
  }
}

export async function saveDay(day: DayFile): Promise<void> {
  await client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: keyForDate(day.date),
      Body: JSON.stringify(day, null, 2),
      ContentType: "application/json",
    })
  );
}

/** Returns all YYYY-MM-DD dates that have a stored file, newest first. */
export async function listDays(): Promise<string[]> {
  const dates: string[] = [];
  let continuationToken: string | undefined;

  do {
    const res = await client.send(
      new ListObjectsV2Command({
        Bucket: BUCKET,
        ContinuationToken: continuationToken,
      })
    );
    for (const obj of res.Contents ?? []) {
      const key = obj.Key ?? "";
      if (/^\d{4}-\d{2}-\d{2}\.json$/.test(key)) {
        dates.push(key.replace(".json", ""));
      }
    }
    continuationToken = res.NextContinuationToken;
  } while (continuationToken);

  return dates.sort().reverse();
}
