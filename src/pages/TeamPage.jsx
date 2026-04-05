import { useTeamData } from "../hooks/useTeamData.js";
import { getTeamColor } from "../utils/api.js";
import { TeamBadgeSmart, LoadingState, EmptyState } from "../components/Common.jsx";
import { CompactMatchRow } from "../components/MatchCards.jsx";
import { PageHeader } from "../components/PageHeader.jsx";

export function TeamPage({ teamId, onBack, onNavigateTeam }) {
  const { team, matches, loading, error } = useTeamData(teamId);

  const shell = (content) => (
    <div dir="rtl" style={{ fontFamily: "var(--font-main)", background: "var(--bg-primary)", minHeight: "100vh", maxWidth: 480, margin: "0 auto", color: "var(--text-primary)" }}>
      {content}
    </div>
  );

  if (loading) return shell(<><PageHeader title="جاري التحميل..." onBack={onBack} /><div style={{ padding: "0 16px" }}><LoadingState /></div></>);
  if (error || !team) return shell(<><PageHeader title="خطأ" onBack={onBack} /><div style={{ padding: "0 16px" }}><EmptyState icon="❌" text="تعذر تحميل بيانات الفريق" /></div></>);

  const tla = team.tla || "—";
  const color = getTeamColor(tla);
  const finished = matches.filter(m => m.status === "finished").slice(0, 5);
  const form = finished.map(m => {
    const isH = m.home.id === parseInt(teamId);
    const my = isH ? m.home.score : m.away.score;
    const th = isH ? m.away.score : m.home.score;
    return my > th ? "W" : my < th ? "L" : "D";
  });
  const countResult = (test) => matches.filter(m => m.status === "finished").filter(m => { const isH = m.home.id === parseInt(teamId); const my = isH ? m.home.score : m.away.score; const th = isH ? m.away.score : m.home.score; return test(my, th); }).length;
  const stats = { wins: countResult((m, t) => m > t), draws: countResult((m, t) => m === t), losses: countResult((m, t) => m < t) };

  return shell(
    <>
      <PageHeader title={team.shortName || team.name} subtitle={team.area?.name || ""} onBack={onBack} />
      <div style={{ padding: "0 16px 40px" }}>
        {/* بطاقة الفريق */}
        <div style={{ background: `linear-gradient(135deg, ${color}22, var(--card-bg))`, borderRadius: 20, padding: 24, marginBottom: 20, border: `1px solid ${color}33`, textAlign: "center" }}>
          {team.crest && <img src={team.crest} alt={tla} style={{ width: 80, height: 80, objectFit: "contain", marginBottom: 12 }} onError={e => e.target.style.display = "none"} />}
          <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>{team.name}</h2>
          <p style={{ fontSize: 12, color: "var(--text-tertiary)", margin: 0 }}>تأسس {team.founded || "—"} · {team.venue || "—"}</p>
          {team.coach?.name && <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "6px 0 0" }}>المدرب: {team.coach.name}</p>}
          {form.length > 0 && (
            <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 14 }}>
              {form.map((r, i) => (
                <span key={i} style={{ width: 28, height: 28, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff", background: r === "W" ? "#10B981" : r === "L" ? "#EF4444" : "#6B7280" }}>{r === "W" ? "ف" : r === "L" ? "خ" : "ت"}</span>
              ))}
            </div>
          )}
        </div>

        {/* إحصائيات */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
          {[{ label: "فوز", value: stats.wins, color: "#10B981" }, { label: "تعادل", value: stats.draws, color: "#6B7280" }, { label: "خسارة", value: stats.losses, color: "#EF4444" }].map((s, i) => (
            <div key={i} style={{ background: "var(--card-bg)", borderRadius: 14, padding: "14px 10px", border: "1px solid var(--border-color)", textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 900, color: s.color, fontFamily: "var(--font-mono)" }}>{s.value}</div>
              <div style={{ fontSize: 11, color: "var(--text-tertiary)", fontWeight: 600, marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* المباريات */}
        <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 12, padding: "0 4px" }}>📅 آخر المباريات</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {matches.length === 0 && <EmptyState icon="📭" text="لا توجد مباريات" />}
          {matches.map(m => <CompactMatchRow key={m.id} match={m} highlightTeamId={parseInt(teamId)} />)}
        </div>

        {/* التشكيلة */}
        {team.squad?.length > 0 && (
          <>
            <h3 style={{ fontSize: 16, fontWeight: 800, margin: "24px 0 12px", padding: "0 4px" }}>👥 التشكيلة</h3>
            <div style={{ background: "var(--card-bg)", borderRadius: 16, border: "1px solid var(--border-color)", overflow: "hidden" }}>
              {team.squad.slice(0, 25).map((p, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderBottom: i < Math.min(team.squad.length, 25) - 1 ? "1px solid var(--border-color)" : "none" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-tertiary)", fontFamily: "var(--font-mono)", minWidth: 24 }}>
                    {p.position === "Goalkeeper" ? "حارس" : p.position === "Defence" ? "دفاع" : p.position === "Midfield" ? "وسط" : p.position === "Offence" ? "هجوم" : "—"}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", flex: 1 }}>{p.name}</span>
                  <span style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{p.nationality || ""}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
