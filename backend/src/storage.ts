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

function friendlyStorageError(err: unknown): Error {
  const name = (err as { name?: string }).name;
  if (name === "AccessDenied") return new Error("Storage access denied — check bucket credentials");
  if (name === "InvalidAccessKeyId") return new Error("Storage access key is invalid");
  if (name === "SignatureDoesNotMatch") return new Error("Storage secret key is incorrect");
  if (name === "NoSuchBucket") return new Error("Storage bucket not found — check BUCKET_NAME");
  if (name === "NetworkingError" || name === "ENOTFOUND") return new Error("Cannot reach storage bucket — check BUCKET_ENDPOINT");
  return err instanceof Error ? err : new Error("Storage error");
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
    throw friendlyStorageError(err);
  }
}

export async function saveDay(day: DayFile): Promise<void> {
  try {
    await client.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: keyForDate(day.date),
        Body: JSON.stringify(day, null, 2),
        ContentType: "application/json",
      })
    );
  } catch (err) {
    throw friendlyStorageError(err);
  }
}

/** Returns all YYYY-MM-DD dates that have a stored file, newest first. */
export async function listDays(): Promise<string[]> {
  const dates: string[] = [];
  let continuationToken: string | undefined;

  try {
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
  } catch (err) {
    throw friendlyStorageError(err);
  }

  return dates.sort().reverse();
}
