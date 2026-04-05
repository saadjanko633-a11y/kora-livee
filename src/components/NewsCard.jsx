export function NewsCard({ news, featured }) {
  const colorMap = { "عاجل": "#EF4444", "انتقالات": "#8B5CF6", "دوري أبطال أوروبا": "#0D1541", "دوري روشن": "#1B5E20", "البريميرليغ": "#3D195B", "لا ليغا": "#EE8707", "كرة قدم": "#10B981" };
  const bgPatterns = {
    salah: "linear-gradient(135deg, #C8102E 0%, #8B0000 100%)",
    madrid: "linear-gradient(135deg, #FEBE10 0%, #00529F 100%)",
    ucl: "linear-gradient(135deg, #0D1541 0%, #1A237E 100%)",
    ronaldo: "linear-gradient(135deg, #FEE12B 0%, #D4A800 100%)",
  };

  const handleClick = () => { if (news.url) window.open(news.url, "_blank", "noopener"); };

  if (featured) {
    const bgStyle = news.imageUrl
      ? { backgroundImage: `url(${news.imageUrl})`, backgroundSize: "cover", backgroundPosition: "center" }
      : { background: bgPatterns[news.image] || "linear-gradient(135deg, #1E293B, #0F172A)" };
    return (
      <div onClick={handleClick} style={{ ...bgStyle, borderRadius: 20, overflow: "hidden", cursor: "pointer", position: "relative", minHeight: 220 }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.25) 100%)" }} />
        <div style={{ position: "relative", zIndex: 1, padding: 24, display: "flex", flexDirection: "column", justifyContent: "flex-end", minHeight: 220 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <span style={{ background: colorMap[news.category] || "#6B7280", color: "#fff", fontSize: 11, padding: "3px 10px", borderRadius: 20, fontWeight: 700 }}>{news.category}</span>
            {news.hot && <span style={{ background: "rgba(255,255,255,0.15)", color: "#fff", fontSize: 11, padding: "3px 10px", borderRadius: 20, fontWeight: 600, backdropFilter: "blur(10px)" }}>🔥 رائج</span>}
          </div>
          <h3 style={{ fontSize: 20, fontWeight: 800, color: "#fff", lineHeight: 1.5, margin: 0, marginBottom: 8 }}>{news.title}</h3>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.6, margin: 0, marginBottom: 12 }}>{news.excerpt}</p>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>{news.time}</span>
            {news.source && <span style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>{news.source}</span>}
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>💬 {news.comments}</span>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div onClick={handleClick} style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", padding: 16, cursor: "pointer", display: "flex", gap: 14 }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <span style={{ background: `${colorMap[news.category] || "#6B7280"}22`, color: colorMap[news.category] || "#6B7280", fontSize: 11, padding: "2px 8px", borderRadius: 6, fontWeight: 700 }}>{news.category}</span>
          {news.hot && <span style={{ fontSize: 11, color: "#F97316" }}>🔥</span>}
        </div>
        <h4 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.6, margin: 0, marginBottom: 8 }}>{news.title}</h4>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{news.time}</span>
          {news.source && <span style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{news.source}</span>}
        </div>
      </div>
      {news.imageUrl && (
        <img src={news.imageUrl} alt="" style={{
          width: 72, height: 72, borderRadius: 10, objectFit: "cover", flexShrink: 0,
          background: "var(--border-color)",
        }} onError={(e) => { e.target.style.display = "none"; }} />
      )}
    </div>
  );
}
