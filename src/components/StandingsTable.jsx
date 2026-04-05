import { TeamBadgeSmart } from "./Common.jsx";
import { MOCK_STANDINGS } from "../utils/config.js";

export function StandingsTable({ data, leagueInfo, isLoading, onNavigateTeam, onNavigateLeague }) {
  const rows = data && data.length > 0 ? data : MOCK_STANDINGS;
  const title = leagueInfo ? `${leagueInfo.icon} ترتيب ${leagueInfo.name}` : "🏴󠁧󠁢󠁥󠁮󠁧󠁿 ترتيب البريميرليغ";
  return (
    <div style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", overflow: "hidden", opacity: isLoading ? 0.6 : 1, transition: "opacity 0.3s ease" }}>
      <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border-color)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "var(--card-header-bg)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>{title}</span>
          {isLoading && <div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid var(--accent-green)", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }} />}
        </div>
        <span onClick={() => onNavigateLeague && leagueInfo?.apiCode && onNavigateLeague(leagueInfo.apiCode)}
          style={{ fontSize: 11, color: "var(--accent-blue)", fontWeight: 600, cursor: "pointer" }}>عرض الكل ←</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "30px 1fr 36px 36px 36px 36px 44px", padding: "10px 16px", gap: 4, fontSize: 10, color: "var(--text-tertiary)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, borderBottom: "1px solid var(--border-color)" }}>
        <span>#</span><span>الفريق</span><span style={{ textAlign: "center" }}>لع</span>
        <span style={{ textAlign: "center" }}>ف</span><span style={{ textAlign: "center" }}>ت</span>
        <span style={{ textAlign: "center" }}>خ</span><span style={{ textAlign: "center", fontWeight: 800 }}>نقاط</span>
      </div>
      {rows.map((row, i) => (
        <div key={i} onClick={() => onNavigateTeam && row.teamId && onNavigateTeam(row.teamId)} style={{
          display: "grid", gridTemplateColumns: "30px 1fr 36px 36px 36px 36px 44px",
          padding: "10px 16px", gap: 4, alignItems: "center",
          borderBottom: i < rows.length - 1 ? "1px solid var(--border-color)" : "none",
          background: i < 4 ? "var(--ucl-zone-bg)" : "transparent",
          cursor: onNavigateTeam && row.teamId ? "pointer" : "default",
        }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: i < 4 ? "#3B82F6" : "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>{row.pos}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <TeamBadgeSmart code={row.logo} color={row.color} size={26} crest={row.crest} />
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{row.team}</span>
          </div>
          <span style={{ fontSize: 12, textAlign: "center", color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>{row.played}</span>
          <span style={{ fontSize: 12, textAlign: "center", color: "var(--accent-green)", fontFamily: "var(--font-mono)", fontWeight: 600 }}>{row.won}</span>
          <span style={{ fontSize: 12, textAlign: "center", color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>{row.draw}</span>
          <span style={{ fontSize: 12, textAlign: "center", color: "#EF4444", fontFamily: "var(--font-mono)" }}>{row.lost}</span>
          <span style={{ fontSize: 13, textAlign: "center", fontWeight: 900, color: "var(--text-primary)", fontFamily: "var(--font-mono)", background: "var(--points-bg)", borderRadius: 6, padding: "2px 0" }}>{row.points}</span>
        </div>
      ))}
    </div>
  );
}
