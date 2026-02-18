export type ItemType = "link" | "note";

export interface Item {
  id: string;
  type: ItemType;
  url?: string;
  title: string;
  notes?: string;
  recommender?: string;
  reviewed: boolean;
  addedAt: string; // ISO 8601
}

export interface DayFile {
  date: string; // YYYY-MM-DD
  closed: boolean;
  items: Item[];
}
