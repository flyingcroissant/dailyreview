export type ItemType = "link" | "note";

export interface Item {
  id: string;
  type: ItemType;
  url?: string;
  title: string;
  notes?: string;
  recommender?: string;
  reviewed: boolean;
  addedAt: string;
}

export interface DayFile {
  date: string;
  closed: boolean;
  items: Item[];
}
