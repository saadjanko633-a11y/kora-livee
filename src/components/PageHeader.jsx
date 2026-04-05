
export function PageHeader({ title, subtitle, onBack }) {
  return (
    <div style={{
      padding: "16px 20px 14px", display: "flex", alignItems: "center", gap: 14,
      position: "sticky", top: 0, zIndex: 100,
      background: "linear-gradient(180deg, var(--bg-primary), var(--bg-primary) 80%, transparent)",
      backdropFilter: "blur(20px)",
    }}>
      <button onClick={onBack} style={{
        background: "var(--card-bg)", border: "1px solid var(--border-color)",
        borderRadius: 12, width: 40, height: 40, display: "flex",
        alignItems: "center", justifyContent: "center", cursor: "pointer",
        fontSize: 18, color: "var(--text-secondary)", flexShrink: 0,
      }}>→</button>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: "var(--text-primary)", margin: 0, lineHeight: 1.3 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 12, color: "var(--text-tertiary)", margin: 0, marginTop: 2 }}>{subtitle}</p>}
      </div>
    </div>
  );
}

