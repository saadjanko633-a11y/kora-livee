import { useState } from "react";
import { useMatchDetail } from "../hooks/useMatchDetail.js";
import { TeamBadgeSmart, PulsingDot, LoadingState, EmptyState } from "../components/Common.jsx";
import { PageHeader } from "../components/PageHeader.jsx";

// ── Tab Switcher ──
function TabBar({ tabs, active, onChange }) {
  return (
    <div style={{ display: "flex", gap: 4, padding: "0 16px 16px", overflowX: "auto" }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)} style={{
          flex: 1, padding: "10px 0", borderRadius: 10, border: "none", cursor: "pointer",
          fontSize: 12, fontWeight: 700, fontFamily: "var(--font-main)",
          background: active === t.id ? "linear-gradient(135deg, #10B981, #059669)" : "var(--card-bg)",
          color: active === t.id ? "#fff" : "var(--text-tertiary)",
          transition: "all 0.2s ease",
        }}>{t.icon} {t.label}</button>
      ))}
    </div>
  );
}

// ── Event Row ──
function EventRow({ event }) {
  const iconMap = { goal: "⚽", yellow: "🟨", red: "🟥", sub: "🔄" };
  const icon = iconMap[event.type] || "•";
  const isAway = event.team === "away";

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10, padding: "8px 14px",
      background: "var(--card-bg)", borderRadius: 10,
      flexDirection: isAway ? "row-reverse" : "row",
    }}>
      <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "var(--accent-green)", fontWeight: 700, minWidth: 28, textAlign: isAway ? "right" : "left" }}>{event.minute}'</span>
      <span style={{ fontSize: 16 }}>{icon}</span>
      <div style={{ flex: 1, textAlign: isAway ? "right" : "left" }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
          {event.type === "sub" ? event.playerIn : event.player}
        </span>
        {event.type === "goal" && event.assist && (
          <span style={{ fontSize: 11, color: "var(--text-tertiary)", marginRight: 6 }}> (تمريرة: {event.assist})</span>
        )}
        {event.type === "sub" && (
          <span style={{ fontSize: 11, color: "#EF4444", marginRight: 6 }}> ← {event.playerOut}</span>
        )}
      </div>
    </div>
  );
}

// ── Lineup Row ──
function LineupPlayer({ player, color }) {
  const posMap = { Goalkeeper: "حارس", Defender: "دفاع", Midfielder: "وسط", Forward: "هجوم" };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px" }}>
      <span style={{
        width: 26, height: 26, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 11, fontWeight: 800, color: "#fff", background: color, flexShrink: 0,
        fontFamily: "var(--font-mono)",
      }}>{player.shirtNumber || "—"}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", flex: 1 }}>{player.name}</span>
      <span style={{ fontSize: 10, color: "var(--text-tertiary)" }}>{posMap[player.position] || player.position || ""}</span>
    </div>
  );
}

// ── Stat Bar ──
function StatBar({ label, home, away }) {
  const total = (home || 0) + (away || 0);
  const homePct = total > 0 ? (home / total) * 100 : 50;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>{home ?? "—"}</span>
        <span style={{ fontSize: 11, color: "var(--text-tertiary)", fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>{away ?? "—"}</span>
      </div>
      <div style={{ display: "flex", gap: 4, height: 6, borderRadius: 3 }}>
        <div style={{ width: `${homePct}%`, background: "var(--accent-green)", borderRadius: 3, transition: "width 0.5s ease" }} />
        <div style={{ flex: 1, background: "var(--border-color)", borderRadius: 3 }} />
      </div>
    </div>
  );
}

// ── H2H Mini Card ──
function H2HRow({ match }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", background: "var(--card-bg)", borderRadius: 10, border: "1px solid var(--border-color)" }}>
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8 }}>
        <TeamBadgeSmart code={match.home.logo} color={match.home.color} size={22} crest={match.home.crest} />
        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{match.home.name}</span>
      </div>
      <span style={{ fontSize: 16, fontWeight: 900, fontFamily: "var(--font-mono)", color: "var(--text-primary)", minWidth: 40, textAlign: "center" }}>
        {match.status === "upcoming" ? match.time : `${match.home.score ?? 0}-${match.away.score ?? 0}`}
      </span>
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, justifyContent: "flex-end" }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{match.away.name}</span>
        <TeamBadgeSmart code={match.away.logo} color={match.away.color} size={22} crest={match.away.crest} />
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  MATCH PAGE
// ══════════════════════════════════════════════════════════════
export function MatchPage({ matchId, onBack, onNavigateTeam }) {
  const { match: m, h2h, loading, error } = useMatchDetail(matchId);
  const [activeTab, setActiveTab] = useState("events");

  const shell = (c) => (
    <div dir="rtl" style={{ fontFamily: "var(--font-main)", background: "var(--bg-primary)", minHeight: "100vh", maxWidth: 480, margin: "0 auto", color: "var(--text-primary)" }}>{c}</div>
  );

  if (loading) return shell(<><PageHeader title="تفاصيل المباراة" onBack={onBack} /><div style={{ padding: "0 16px" }}><LoadingState /></div></>);
  if (error || !m) return shell(<><PageHeader title="خطأ" onBack={onBack} /><div style={{ padding: "0 16px" }}><EmptyState icon="❌" text="تعذر تحميل تفاصيل المباراة" /></div></>);

  const isLive = m.status === "live";
  const isFinished = m.status === "finished";
  const hasLineup = m.lineup.home.length > 0 || m.lineup.away.length > 0;
  const hasStats = Object.keys(m.stats).length > 0;

  const tabs = [
    { id: "events", icon: "⚡", label: "الأحداث" },
    ...(hasLineup ? [{ id: "lineup", icon: "👥", label: "التشكيلة" }] : []),
    ...(hasStats ? [{ id: "stats", icon: "📊", label: "الإحصائيات" }] : []),
    { id: "h2h", icon: "🔄", label: "مواجهات" },
  ];

  return shell(
    <>
      <PageHeader title={`${m.home.name} ضد ${m.away.name}`} subtitle={m.competition.name} onBack={onBack} />

      {/* Score Hero Card */}
      <div style={{
        margin: "0 16px 16px", borderRadius: 20, overflow: "hidden",
        background: `linear-gradient(135deg, ${m.home.color}22, ${m.away.color}22, var(--card-bg))`,
        border: "1px solid var(--border-color)", padding: "24px 20px",
      }}>
        {/* Teams + Score */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          {/* Home */}
          <div onClick={() => m.home.id && onNavigateTeam(m.home.id)} style={{ textAlign: "center", cursor: m.home.id ? "pointer" : "default", flex: 1 }}>
            <TeamBadgeSmart code={m.home.tla} color={m.home.color} size={56} crest={m.home.crest} />
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 8 }}>{m.home.name}</div>
            {m.home.formation && <div style={{ fontSize: 10, color: "var(--text-tertiary)", marginTop: 2 }}>{m.home.formation}</div>}
          </div>

          {/* Score */}
          <div style={{ textAlign: "center", minWidth: 100 }}>
            {isLive && <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 6, marginBottom: 8 }}><PulsingDot /><span style={{ fontSize: 12, color: "#EF4444", fontWeight: 700, fontFamily: "var(--font-mono)" }}>{m.minute}'</span></div>}
            {m.score.home !== null ? (
              <div style={{ fontSize: 40, fontWeight: 900, fontFamily: "var(--font-mono)", lineHeight: 1 }}>
                {m.score.home} - {m.score.away}
              </div>
            ) : (
              <div style={{ fontSize: 20, fontWeight: 700, color: "var(--accent-blue)", fontFamily: "var(--font-mono)" }}>{m.time}</div>
            )}
            {m.score.htHome !== null && (
              <div style={{ fontSize: 11, color: "var(--text-tertiary)", marginTop: 6 }}>الشوط الأول: {m.score.htHome} - {m.score.htAway}</div>
            )}
          </div>

          {/* Away */}
          <div onClick={() => m.away.id && onNavigateTeam(m.away.id)} style={{ textAlign: "center", cursor: m.away.id ? "pointer" : "default", flex: 1 }}>
            <TeamBadgeSmart code={m.away.tla} color={m.away.color} size={56} crest={m.away.crest} />
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 8 }}>{m.away.name}</div>
            {m.away.formation && <div style={{ fontSize: 10, color: "var(--text-tertiary)", marginTop: 2 }}>{m.away.formation}</div>}
          </div>
        </div>

        {/* Match Info */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
          {m.competition.name && <span style={{ fontSize: 10, color: "var(--text-tertiary)", background: "var(--card-bg)", padding: "3px 10px", borderRadius: 12 }}>🏆 {m.competition.name}</span>}
          {m.matchday && <span style={{ fontSize: 10, color: "var(--text-tertiary)", background: "var(--card-bg)", padding: "3px 10px", borderRadius: 12 }}>📅 الجولة {m.matchday}</span>}
          {m.venue && <span style={{ fontSize: 10, color: "var(--text-tertiary)", background: "var(--card-bg)", padding: "3px 10px", borderRadius: 12 }}>🏟️ {m.venue}</span>}
          {m.referee && <span style={{ fontSize: 10, color: "var(--text-tertiary)", background: "var(--card-bg)", padding: "3px 10px", borderRadius: 12 }}>👨‍⚖️ {m.referee}</span>}
        </div>

        {/* Date */}
        <div style={{ textAlign: "center", marginTop: 10 }}>
          <span style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{m.date}</span>
        </div>
      </div>

      {/* Tab Bar */}
      <TabBar tabs={tabs} active={activeTab} onChange={setActiveTab} />

      {/* Tab Content */}
      <div style={{ padding: "0 16px 40px" }}>

        {/* ── الأحداث ── */}
        {activeTab === "events" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {m.events.length === 0 && <EmptyState icon="⏳" text={m.status === "upcoming" ? "لم تبدأ المباراة بعد" : "لا توجد أحداث مسجلة"} />}
            {m.events.map((e, i) => <EventRow key={i} event={e} />)}
          </div>
        )}

        {/* ── التشكيلة ── */}
        {activeTab === "lineup" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Home Lineup */}
            <div style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border-color)", background: `${m.home.color}11`, display: "flex", alignItems: "center", gap: 8 }}>
                <TeamBadgeSmart code={m.home.tla} color={m.home.color} size={22} crest={m.home.crest} />
                <span style={{ fontSize: 13, fontWeight: 800 }}>{m.home.name}</span>
                {m.home.coach && <span style={{ fontSize: 10, color: "var(--text-tertiary)", marginRight: "auto" }}>({m.home.coach})</span>}
              </div>
              {m.lineup.home.map((p, i) => <LineupPlayer key={i} player={p} color={m.home.color} />)}
              {m.lineup.homeBench.length > 0 && (
                <>
                  <div style={{ padding: "8px 16px", background: "var(--card-header-bg)", fontSize: 11, fontWeight: 700, color: "var(--text-tertiary)" }}>البدلاء</div>
                  {m.lineup.homeBench.map((p, i) => <LineupPlayer key={`hb-${i}`} player={p} color={`${m.home.color}66`} />)}
                </>
              )}
            </div>

            {/* Away Lineup */}
            <div style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border-color)", background: `${m.away.color}11`, display: "flex", alignItems: "center", gap: 8 }}>
                <TeamBadgeSmart code={m.away.tla} color={m.away.color} size={22} crest={m.away.crest} />
                <span style={{ fontSize: 13, fontWeight: 800 }}>{m.away.name}</span>
                {m.away.coach && <span style={{ fontSize: 10, color: "var(--text-tertiary)", marginRight: "auto" }}>({m.away.coach})</span>}
              </div>
              {m.lineup.away.map((p, i) => <LineupPlayer key={i} player={p} color={m.away.color} />)}
              {m.lineup.awayBench.length > 0 && (
                <>
                  <div style={{ padding: "8px 16px", background: "var(--card-header-bg)", fontSize: 11, fontWeight: 700, color: "var(--text-tertiary)" }}>البدلاء</div>
                  {m.lineup.awayBench.map((p, i) => <LineupPlayer key={`ab-${i}`} player={p} color={`${m.away.color}66`} />)}
                </>
              )}
            </div>
          </div>
        )}

        {/* ── الإحصائيات ── */}
        {activeTab === "stats" && (
          <div style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <TeamBadgeSmart code={m.home.tla} color={m.home.color} size={20} crest={m.home.crest} />
                <span style={{ fontSize: 12, fontWeight: 700 }}>{m.home.name}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 700 }}>{m.away.name}</span>
                <TeamBadgeSmart code={m.away.tla} color={m.away.color} size={20} crest={m.away.crest} />
              </div>
            </div>
            {/* الإحصائيات من الـ API — لو موجودة */}
            {Object.entries(m.stats).length > 0 ? (
              Object.entries(m.stats).map(([key, val]) => (
                <StatBar key={key} label={key} home={val.home} away={val.away} />
              ))
            ) : (
              <>
                <StatBar label="الأهداف" home={m.score.home} away={m.score.away} />
                <StatBar label="أهداف الشوط الأول" home={m.score.htHome} away={m.score.htAway} />
                <StatBar label="بطاقات صفراء" home={m.bookings.filter(b => b.type === "yellow" && b.team === "home").length} away={m.bookings.filter(b => b.type === "yellow" && b.team === "away").length} />
                <StatBar label="بطاقات حمراء" home={m.bookings.filter(b => b.type === "red" && b.team === "home").length} away={m.bookings.filter(b => b.type === "red" && b.team === "away").length} />
                <StatBar label="تبديلات" home={m.subs.filter(s => s.team === "home").length} away={m.subs.filter(s => s.team === "away").length} />
              </>
            )}
          </div>
        )}

        {/* ── المواجهات السابقة ── */}
        {activeTab === "h2h" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {h2h.length === 0 && <EmptyState icon="🔄" text="لا توجد مواجهات سابقة" />}
            {h2h.map(m => <H2HRow key={m.id} match={m} />)}
          </div>
        )}
      </div>
    </>
  );
}
