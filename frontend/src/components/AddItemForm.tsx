import { useState, FormEvent } from "react";
import type { Item, ItemType } from "../types.js";
import { addItem } from "../api/client.js";

interface Props {
  date?: string;
  onAdded: (item: Item) => void;
}

export default function AddItemForm({ date, onAdded }: Props) {
  const [type, setType] = useState<ItemType>("link");
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [recommender, setRecommender] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const item = await addItem({ date, type, url: url || undefined, title, notes: notes || undefined, recommender: recommender || undefined });
      onAdded(item);
      setUrl("");
      setTitle("");
      setNotes("");
      setRecommender("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="add-form">
      <h2>Add item</h2>
      <div className="type-toggle">
        <button
          type="button"
          className={type === "link" ? "active" : ""}
          onClick={() => setType("link")}
        >
          Link
        </button>
        <button
          type="button"
          className={type === "note" ? "active" : ""}
          onClick={() => setType("note")}
        >
          Note
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {type === "link" && (
          <div className="form-group">
            <label htmlFor="url">URL</label>
            <input
              id="url"
              type="url"
              placeholder="https://…"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            id="title"
            type="text"
            placeholder={type === "link" ? "Article title…" : "Note…"}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="recommender">Recommended by</label>
            <input
              id="recommender"
              type="text"
              placeholder="Name…"
              value={recommender}
              onChange={(e) => setRecommender(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            placeholder="Any extra context…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {error && (
          <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 10 }}>
            {error}
          </p>
        )}

        <button type="submit" className="primary" disabled={loading}>
          {loading ? "Adding…" : "Add"}
        </button>
      </form>
    </div>
  );
}
