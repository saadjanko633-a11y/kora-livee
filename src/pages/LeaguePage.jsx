import { useLeagueData } from "../hooks/useLeagueData.js";
import { LEAGUE_MAP } from "../utils/config.js";
import { TeamBadgeSmart, LoadingState } from "../components/Common.jsx";
import { PageHeader } from "../components/PageHeader.jsx";

export function LeaguePage({ code, onBack, onNavigateTeam }) {
  const { standings, scorers, loading } = useLeagueData(code);
  const info = LEAGUE_MAP[code];
  const title = `${info?.icon || "⚽"} ${info?.name || code}`;

  const shell = (content) => (
    <div dir="rtl" style={{ fontFamily: "var(--font-main)", background: "var(--bg-primary)", minHeight: "100vh", maxWidth: 480, margin: "0 auto", color: "var(--text-primary)" }}>
      {content}
    </div>
  );

  if (loading) return shell(<><PageHeader title={title} onBack={onBack} /><div style={{ padding: "0 16px" }}><LoadingState /></div></>);

  return shell(
    <>
      <PageHeader title={title} subtitle="الترتيب الكامل والهدافين" onBack={onBack} />
      <div style={{ padding: "0 16px 40px" }}>

        {/* الترتيب الكامل */}
        <div style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", overflow: "hidden", marginBottom: 20 }}>
          <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border-color)", background: "var(--card-header-bg)" }}>
            <span style={{ fontSize: 14, fontWeight: 800 }}>🏆 الترتيب الكامل</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "30px 1fr 36px 36px 36px 36px 44px", padding: "10px 16px", gap: 4, fontSize: 10, color: "var(--text-tertiary)", fontWeight: 700, letterSpacing: 0.5, borderBottom: "1px solid var(--border-color)" }}>
            <span>#</span><span>الفريق</span><span style={{ textAlign: "center" }}>لع</span>
            <span style={{ textAlign: "center" }}>ف</span><span style={{ textAlign: "center" }}>ت</span>
            <span style={{ textAlign: "center" }}>خ</span><span style={{ textAlign: "center", fontWeight: 800 }}>نقاط</span>
          </div>
          {standings.map((row, i) => (
            <div key={i} onClick={() => row.teamId && onNavigateTeam(row.teamId)} style={{
              display: "grid", gridTemplateColumns: "30px 1fr 36px 36px 36px 36px 44px",
              padding: "10px 16px", gap: 4, alignItems: "center", cursor: row.teamId ? "pointer" : "default",
              borderBottom: i < standings.length - 1 ? "1px solid var(--border-color)" : "none",
              background: i < 4 ? "var(--ucl-zone-bg)" : i >= standings.length - 3 ? "rgba(239,68,68,0.04)" : "transparent",
            }}>
              <span style={{ fontSize: 12, fontWeight: 800, color: i < 4 ? "#3B82F6" : i >= standings.length - 3 ? "#EF4444" : "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>{row.pos}</span>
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
          <div style={{ padding: "10px 16px", display: "flex", gap: 16, borderTop: "1px solid var(--border-color)" }}>
            <span style={{ fontSize: 10, color: "#3B82F6" }}>● دوري الأبطال</span>
            <span style={{ fontSize: 10, color: "#EF4444" }}>● هبوط</span>
          </div>
        </div>

        {/* الهدافين */}
        {scorers.length > 0 && (
          <div style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", overflow: "hidden" }}>
            <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border-color)", background: "var(--card-header-bg)" }}>
              <span style={{ fontSize: 14, fontWeight: 800 }}>⚽ الهدافين</span>
            </div>
            {scorers.map((player, i) => (
              <div key={i} onClick={() => player.teamId && onNavigateTeam(player.teamId)} style={{
                display: "flex", alignItems: "center", padding: "12px 16px", gap: 12,
                borderBottom: i < scorers.length - 1 ? "1px solid var(--border-color)" : "none",
                cursor: player.teamId ? "pointer" : "default",
              }}>
                <span style={{ fontSize: 14, fontWeight: 900, color: i === 0 ? "#F59E0B" : i === 1 ? "#9CA3AF" : i === 2 ? "#B45309" : "var(--text-tertiary)", fontFamily: "var(--font-mono)", minWidth: 24 }}>{player.pos}</span>
                <TeamBadgeSmart code={player.logo} color={player.color} size={30} crest={player.crest} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{player.name}</div>
                  <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{player.team}</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 900, color: "var(--accent-green)", fontFamily: "var(--font-mono)" }}>{player.goals}</div>
                  <div style={{ fontSize: 9, color: "var(--text-tertiary)" }}>هدف</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>{player.assists}</div>
                  <div style={{ fontSize: 9, color: "var(--text-tertiary)" }}>تمريرة</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
