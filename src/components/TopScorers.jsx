import { TeamBadgeSmart } from "./Common.jsx";

export function TopScorers({ data, leagueInfo, onNavigateTeam }) {
  const players = data && data.length > 0 ? data : [];
  const title = leagueInfo ? `⚽ هدافي ${leagueInfo.name}` : "⚽ هدافي البريميرليغ";

  if (players.length === 0) return null;

  return (
    <div style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", overflow: "hidden" }}>
      <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border-color)", background: "var(--card-header-bg)" }}>
        <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>{title}</span>
      </div>
      {players.map((player, i) => (
        <div key={i} onClick={() => onNavigateTeam && player.teamId && onNavigateTeam(player.teamId)} style={{
          display: "flex", alignItems: "center", padding: "12px 16px", gap: 12,
          borderBottom: i < players.length - 1 ? "1px solid var(--border-color)" : "none",
          cursor: onNavigateTeam && player.teamId ? "pointer" : "default",
        }}>
          <span style={{ fontSize: 16, fontWeight: 900, color: i === 0 ? "#F59E0B" : i === 1 ? "#9CA3AF" : i === 2 ? "#B45309" : "var(--text-tertiary)", fontFamily: "var(--font-mono)", minWidth: 24 }}>{player.pos}</span>
          <TeamBadgeSmart code={player.logo} color={player.color} size={30} crest={player.crest} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{player.name}</div>
            <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{player.team}</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: "var(--accent-green)", fontFamily: "var(--font-mono)" }}>{player.goals}</div>
            <div style={{ fontSize: 9, color: "var(--text-tertiary)", fontWeight: 600 }}>هدف</div>
          </div>
          <div style={{ textAlign: "center", marginRight: 4 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>{player.assists}</div>
            <div style={{ fontSize: 9, color: "var(--text-tertiary)", fontWeight: 600 }}>تمريرة</div>
          </div>
        </div>
      ))}
    </div>
  );
}
