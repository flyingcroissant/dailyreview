import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listDays, getDay } from "../api/client.js";
import type { DayFile } from "../types.js";
import NavBar from "../components/NavBar.js";
import ErrorMessage from "../components/ErrorMessage.js";

interface DaySummary {
  date: string;
  total: number;
  reviewed: number;
  closed: boolean;
}

type Filter = "all" | "unreviewed" | "closed" | "open";

export default function HistoryPage() {
  const [summaries, setSummaries] = useState<DaySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function load() {
      const dates = await listDays();
      const days: DayFile[] = await Promise.all(dates.map((d) => getDay(d)));
      setSummaries(
        days.map((d) => ({
          date: d.date,
          total: d.items.length,
          reviewed: d.items.filter((i) => i.reviewed).length,
          closed: d.closed,
        }))
      );
    }
    load().catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const filtered = summaries.filter((s) => {
    if (search && !s.date.includes(search)) return false;
    if (filter === "unreviewed") return s.reviewed < s.total;
    if (filter === "closed") return s.closed;
    if (filter === "open") return !s.closed;
    return true;
  });

  if (error) return <><NavBar /><ErrorMessage message={error} /></>;

  return (
    <>
      <NavBar />
      <div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          {(["all", "unreviewed", "open", "closed"] as Filter[]).map((f) => (
            <button
              key={f}
              className={filter === f ? "primary" : "ghost"}
              onClick={() => setFilter(f)}
              style={{ textTransform: "capitalize" }}
            >
              {f}
            </button>
          ))}
          <input
            type="search"
            placeholder="Search by date…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 160 }}
          />
        </div>

        {loading ? (
          <p style={{ color: "var(--text-muted)" }}>Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <p>No days match this filter.</p>
          </div>
        ) : (
          filtered.map((s) => (
            <Link key={s.date} to={`/day/${s.date}`} className="day-list-item">
              <span className="date">{s.date}</span>
              <span className="meta">
                <span>{s.reviewed}/{s.total} reviewed</span>
                {s.closed && <span className="badge">closed</span>}
                {!s.closed && s.reviewed < s.total && (
                  <span className="badge" style={{ borderColor: "var(--accent)", color: "var(--accent)" }}>
                    pending
                  </span>
                )}
              </span>
            </Link>
          ))
        )}
      </div>
    </>
  );
}
