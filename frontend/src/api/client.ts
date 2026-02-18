import type { DayFile, Item, ItemType } from "../types.js";

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? res.statusText);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function login(username: string, password: string): Promise<void> {
  const { token } = await request<{ token: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  localStorage.setItem("token", token);
}

export function logout(): void {
  localStorage.removeItem("token");
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

export async function getDay(date: string): Promise<DayFile> {
  return request<DayFile>(`/api/items/${date}`);
}

export async function addItem(
  data: {
    date?: string;
    type: ItemType;
    url?: string;
    title: string;
    notes?: string;
    recommender?: string;
  }
): Promise<Item> {
  return request<Item>("/api/items", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateItem(
  date: string,
  id: string,
  updates: Partial<Omit<Item, "id" | "addedAt">>
): Promise<Item> {
  return request<Item>(`/api/items/${date}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function deleteItem(date: string, id: string): Promise<void> {
  return request<void>(`/api/items/${date}/${id}`, { method: "DELETE" });
}

export async function listDays(): Promise<string[]> {
  const { dates } = await request<{ dates: string[] }>("/api/days");
  return dates;
}

export async function setDayClosed(
  date: string,
  closed: boolean
): Promise<DayFile> {
  return request<DayFile>(`/api/days/${date}`, {
    method: "PATCH",
    body: JSON.stringify({ closed }),
  });
}
