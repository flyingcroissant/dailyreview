import { useState } from "react";
import type { Item } from "../types.js";
import { updateItem, deleteItem } from "../api/client.js";

interface Props {
  item: Item;
  date: string;
  onChange: (updated: Item) => void;
  onDelete: (id: string) => void;
  readOnly?: boolean;
}

export default function ItemCard({ item, date, onChange, onDelete, readOnly }: Props) {
  const [deleting, setDeleting] = useState(false);

  async function toggleReviewed() {
    const updated = await updateItem(date, item.id, { reviewed: !item.reviewed });
    onChange(updated);
  }

  async function handleDelete() {
    if (!confirm("Delete this item?")) return;
    setDeleting(true);
    try {
      await deleteItem(date, item.id);
      onDelete(item.id);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className={`card ${item.reviewed ? "reviewed" : ""}`}>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        {!readOnly && (
          <input
            type="checkbox"
            className="checkbox"
            checked={item.reviewed}
            onChange={toggleReviewed}
            style={{ marginTop: 3 }}
          />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="item-title">
            {item.url ? (
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                {item.title}
              </a>
            ) : (
              item.title
            )}
          </div>

          {item.notes && (
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>
              {item.notes}
            </p>
          )}

          <div className="item-meta">
            <span className="badge">{item.type}</span>
            {item.recommender && <span>via {item.recommender}</span>}
            <span>{new Date(item.addedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          </div>
        </div>

        {!readOnly && (
          <button
            className="danger"
            onClick={handleDelete}
            disabled={deleting}
            style={{ padding: "4px 8px", fontSize: 12 }}
          >
            {deleting ? "…" : "Delete"}
          </button>
        )}
      </div>
    </div>
  );
}
