interface Props {
  message: string;
}

export default function ErrorMessage({ message }: Props) {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--danger)",
        borderRadius: "var(--radius)",
        padding: "20px 24px",
        marginTop: 24,
      }}
    >
      <p style={{ fontWeight: 600, color: "var(--danger)", marginBottom: 6 }}>
        Something went wrong
      </p>
      <p style={{ fontSize: 14, color: "var(--text-muted)" }}>{message}</p>
    </div>
  );
}
