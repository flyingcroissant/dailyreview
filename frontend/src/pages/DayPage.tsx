import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import type { DayFile, Item } from "../types.js";
import { getDay, setDayClosed } from "../api/client.js";
import NavBar from "../components/NavBar.js";
import AddItemForm from "../components/AddItemForm.js";
import ItemCard from "../components/ItemCard.js";
import ErrorMessage from "../components/ErrorMessage.js";

export default function DayPage() {
  const { date } = useParams<{ date: string }>();
  const [day, setDay] = useState<DayFile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!date) return;
    getDay(date)
      .then(setDay)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [date]);

  function handleAdded(item: Item) {
    setDay((d) => d ? { ...d, items: [item, ...d.items] } : d);
  }

  function handleChange(updated: Item) {
    setDay((d) => d ? { ...d, items: d.items.map((i) => i.id === updated.id ? updated : i) } : d);
  }

  function handleDelete(id: string) {
    setDay((d) => d ? { ...d, items: d.items.filter((i) => i.id !== id) } : d);
  }

  async function handleToggleClosed() {
    if (!day || !date) return;
    const updated = await setDayClosed(date, !day.closed);
    setDay(updated);
  }

  if (loading) return <p style={{ padding: 32, color: "var(--text-muted)" }}>Loading…</p>;
  if (error) return <><NavBar /><ErrorMessage message={error} /></>;
  if (!day) return null;

  const reviewedCount = day.items.filter((i) => i.reviewed).length;
  const total = day.items.length;
  const progress = total > 0 ? (reviewedCount / total) * 100 : 0;

  return (
    <>
      <NavBar />
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
              <Link to="/history">← History</Link>
            </p>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>{date}</h2>
            {total > 0 && (
              <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
                {reviewedCount}/{total} reviewed
              </p>
            )}
          </div>
          <button
            className={day.closed ? "ghost" : "primary"}
            onClick={handleToggleClosed}
          >
            {day.closed ? "Reopen day" : "Close day"}
          </button>
        </div>

        {total > 0 && (
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        )}

        {!day.closed && <AddItemForm date={date} onAdded={handleAdded} />}

        {day.items.length === 0 ? (
          <div className="empty-state">
            <p>No items for this day.</p>
          </div>
        ) : (
          day.items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              date={date!}
              onChange={handleChange}
              onDelete={handleDelete}
              readOnly={day.closed}
            />
          ))
        )}
      </div>
    </>
  );
}
