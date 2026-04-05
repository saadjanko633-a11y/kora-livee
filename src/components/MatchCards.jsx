import { TeamBadgeSmart, PulsingDot } from "./Common.jsx";

export function LiveMatchCard({ match, expanded, onToggle, onNavigateMatch }) {
  const isHot = (match.home.score || 0) + (match.away.score || 0) >= 4 || match.minute > 80;
  return (
    <div onClick={onToggle} style={{ background: "var(--card-bg)", borderRadius: 16, padding: 0, cursor: "pointer", border: "1px solid var(--border-color)", overflow: "hidden", transition: "all 0.3s cubic-bezier(.4,0,.2,1)", boxShadow: isHot ? "0 0 20px rgba(239,68,68,0.15)" : "0 2px 8px rgba(0,0,0,0.15)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderBottom: "1px solid var(--border-color)", background: "var(--card-header-bg)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <PulsingDot />
          <span style={{ fontSize: 12, color: "#EF4444", fontWeight: 700, fontFamily: "var(--font-mono)" }}>{match.minute}'</span>
          <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>|</span>
          <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>{match.leagueName}</span>
        </div>
        {isHot && <span style={{ background: "linear-gradient(135deg, #EF4444, #F97316)", color: "#fff", fontSize: 10, padding: "2px 8px", borderRadius: 20, fontWeight: 700 }}>🔥 مباراة ساخنة</span>}
      </div>
      <div style={{ padding: "16px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
            <TeamBadgeSmart code={match.home.logo} color={match.home.color} size={44} crest={match.home.crest} />
            <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{match.home.name}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--score-bg)", borderRadius: 12, padding: "8px 16px", minWidth: 90, justifyContent: "center" }}>
            <span style={{ fontSize: 28, fontWeight: 900, color: "var(--text-primary)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>{match.home.score ?? 0}</span>
            <span style={{ fontSize: 16, color: "var(--text-tertiary)", fontWeight: 300 }}>-</span>
            <span style={{ fontSize: 28, fontWeight: 900, color: "var(--text-primary)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>{match.away.score ?? 0}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, justifyContent: "flex-end" }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{match.away.name}</span>
            <TeamBadgeSmart code={match.away.logo} color={match.away.color} size={44} crest={match.away.crest} />
          </div>
        </div>
        <div style={{ marginTop: 12, height: 3, borderRadius: 2, background: "var(--border-color)", overflow: "hidden" }}>
          <div style={{ width: `${(match.minute / 90) * 100}%`, height: "100%", background: "linear-gradient(90deg, #10B981, #EF4444)", borderRadius: 2, transition: "width 1s ease" }} />
        </div>
      </div>
      <div style={{ maxHeight: expanded ? 300 : 0, overflow: "hidden", transition: "max-height 0.4s cubic-bezier(.4,0,.2,1)" }}>
        <div style={{ padding: "0 20px 16px", display: "flex", flexDirection: "column", gap: 6, borderTop: "1px solid var(--border-color)", paddingTop: 12 }}>
          <span style={{ fontSize: 11, color: "var(--text-tertiary)", fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>أحداث المباراة</span>
          {(match.events || []).length === 0 && <span style={{ fontSize: 12, color: "var(--text-tertiary)", textAlign: "center", padding: 8 }}>لا توجد أحداث مسجلة بعد</span>}
          {(match.events || []).map((e, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", borderRadius: 8, background: "var(--event-bg)", flexDirection: e.team === "away" ? "row-reverse" : "row" }}>
              <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--accent-green)", fontWeight: 700, minWidth: 28 }}>{e.minute}'</span>
              <span style={{ fontSize: 13 }}>⚽</span>
              <span style={{ fontSize: 13, color: "var(--text-primary)", fontWeight: 600 }}>{e.player}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 16px", borderTop: "1px solid var(--border-color)" }}>
        <span style={{ color: "var(--text-tertiary)", fontSize: 10 }}>{expanded ? "▲ إغلاق" : "▼ أحداث"}</span>
        {onNavigateMatch && <span onClick={(e) => { e.stopPropagation(); onNavigateMatch(match.id); }} style={{ color: "var(--accent-blue)", fontSize: 10, fontWeight: 700, cursor: "pointer" }}>تفاصيل المباراة ←</span>}
      </div>
    </div>
  );
}

export function UpcomingMatchCard({ match, onNavigateMatch }) {
  return (
    <div onClick={() => onNavigateMatch && onNavigateMatch(match.id)} style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", overflow: "hidden", cursor: onNavigateMatch ? "pointer" : "default" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", borderBottom: "1px solid var(--border-color)", background: "var(--card-header-bg)" }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#3B82F6" }} />
        <span style={{ fontSize: 12, color: "#3B82F6", fontWeight: 700 }}>{match.time}</span>
        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>|</span>
        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{match.leagueName}</span>
      </div>
      <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
          <TeamBadgeSmart code={match.home.logo} color={match.home.color} size={40} crest={match.home.crest} />
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{match.home.name}</span>
        </div>
        <div style={{ background: "var(--score-bg)", borderRadius: 10, padding: "6px 14px", fontSize: 14, fontWeight: 700, color: "#3B82F6", fontFamily: "var(--font-mono)" }}>{match.time}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, justifyContent: "flex-end" }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{match.away.name}</span>
          <TeamBadgeSmart code={match.away.logo} color={match.away.color} size={40} crest={match.away.crest} />
        </div>
      </div>
    </div>
  );
}

export function FinishedMatchCard({ match, onNavigateMatch }) {
  const homeWin = (match.home.score ?? 0) > (match.away.score ?? 0);
  const awayWin = (match.away.score ?? 0) > (match.home.score ?? 0);
  return (
    <div onClick={() => onNavigateMatch && onNavigateMatch(match.id)} style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", overflow: "hidden", opacity: 0.85, cursor: onNavigateMatch ? "pointer" : "default" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", borderBottom: "1px solid var(--border-color)", background: "var(--card-header-bg)" }}>
        <span style={{ fontSize: 12, color: "var(--text-tertiary)", fontWeight: 600 }}>انتهت</span>
        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>|</span>
        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{match.leagueName}</span>
      </div>
      <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, opacity: homeWin ? 1 : 0.5 }}>
          <TeamBadgeSmart code={match.home.logo} color={match.home.color} size={40} crest={match.home.crest} />
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{match.home.name}</span>
        </div>
        <div style={{ background: "var(--score-bg)", borderRadius: 10, padding: "6px 14px", display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 22, fontWeight: 900, color: homeWin ? "var(--accent-green)" : "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>{match.home.score}</span>
          <span style={{ color: "var(--text-tertiary)" }}>-</span>
          <span style={{ fontSize: 22, fontWeight: 900, color: awayWin ? "var(--accent-green)" : "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>{match.away.score}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, justifyContent: "flex-end", opacity: awayWin ? 1 : 0.5 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{match.away.name}</span>
          <TeamBadgeSmart code={match.away.logo} color={match.away.color} size={40} crest={match.away.crest} />
        </div>
      </div>
    </div>
  );
}

export function CompactMatchRow({ match, highlightTeamId }) {
  const isHome = match.home.id === highlightTeamId;
  const myScore = isHome ? match.home.score : match.away.score;
  const theirScore = isHome ? match.away.score : match.home.score;
  const opponent = isHome ? match.away : match.home;
  const venue = isHome ? "🏟️" : "✈️";
  let result = "draw", resultLabel = "ت", resultColor = "var(--text-tertiary)";
  if (myScore > theirScore) { result = "win"; resultLabel = "ف"; resultColor = "var(--accent-green)"; }
  if (myScore < theirScore) { result = "loss"; resultLabel = "خ"; resultColor = "#EF4444"; }
  if (match.status === "upcoming") { result = "upcoming"; resultLabel = "—"; }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border-color)" }}>
      <span style={{ width: 26, height: 26, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff", flexShrink: 0, background: result === "win" ? "#10B981" : result === "loss" ? "#EF4444" : result === "draw" ? "#6B7280" : "#3B82F6" }}>{resultLabel}</span>
      <TeamBadgeSmart code={opponent.logo} color={opponent.color} size={28} crest={opponent.crest} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{venue} {opponent.name}</div>
        <div style={{ fontSize: 10, color: "var(--text-tertiary)" }}>{match.leagueName}</div>
      </div>
      <div style={{ textAlign: "center", minWidth: 45 }}>
        {match.status === "upcoming"
          ? <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-blue)", fontFamily: "var(--font-mono)" }}>{match.time}</span>
          : <span style={{ fontSize: 16, fontWeight: 900, fontFamily: "var(--font-mono)", color: "var(--text-primary)" }}>{match.home.score}-{match.away.score}</span>}
      </div>
    </div>
  );
}
