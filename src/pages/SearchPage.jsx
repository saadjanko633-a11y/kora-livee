import { useRef, useEffect } from "react";
import { useSearch } from "../hooks/useSearch.js";
import { TeamBadgeSmart, Spinner, EmptyState } from "../components/Common.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { getTeamColor } from "../utils/api.js";

// ── Result Sections ──

function TeamResult({ team, onClick }) {
  const color = getTeamColor(team.tla);
  return (
    <div onClick={() => onClick(team.id)} style={{
      display: "flex", alignItems: "center", gap: 12, padding: "12px 14px",
      background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border-color)",
      cursor: "pointer", transition: "all 0.15s ease",
    }}>
      <TeamBadgeSmart code={team.tla || "—"} color={color} size={38} crest={team.crest} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{team.shortName || team.name}</div>
        <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{team.area}</div>
      </div>
      <span style={{ fontSize: 11, color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>{team.tla}</span>
    </div>
  );
}

function PlayerResult({ player, onClickTeam }) {
  const color = getTeamColor(player.teamTla);
  const posMap = { Goalkeeper: "حارس", Defence: "دفاع", Midfield: "وسط", Offence: "هجوم" };
  return (
    <div onClick={() => onClickTeam(player.teamId)} style={{
      display: "flex", alignItems: "center", gap: 12, padding: "12px 14px",
      background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border-color)",
      cursor: "pointer",
    }}>
      <div style={{
        width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
        background: `linear-gradient(135deg, ${color}33, var(--card-bg))`,
        border: `2px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 16,
      }}>⚽</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{player.name}</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 2 }}>
          {player.teamCrest && <img src={player.teamCrest} alt="" style={{ width: 14, height: 14, objectFit: "contain" }} onError={e => e.target.style.display = "none"} />}
          <span style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{player.teamName}</span>
        </div>
      </div>
      <div style={{ textAlign: "left" }}>
        <div style={{ fontSize: 11, color: "var(--accent-green)", fontWeight: 600 }}>{posMap[player.position] || player.position || "—"}</div>
        <div style={{ fontSize: 10, color: "var(--text-tertiary)" }}>{player.nationality || ""}</div>
      </div>
    </div>
  );
}

function LeagueResult({ league, onClick }) {
  return (
    <div onClick={() => onClick(league.code)} style={{
      display: "flex", alignItems: "center", gap: 12, padding: "12px 14px",
      background: "var(--card-bg)", borderRadius: 12, border: "1px solid var(--border-color)",
      cursor: "pointer",
    }}>
      <span style={{ fontSize: 28 }}>{league.icon}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{league.nameAr}</div>
        <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{league.name}</div>
      </div>
      <span style={{ fontSize: 11, color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>{league.code}</span>
    </div>
  );
}

// ── Section Header ──
function SectionLabel({ icon, label, count }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 4px", marginBottom: 10, marginTop: 20 }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>{label}</span>
      <span style={{ fontSize: 11, color: "var(--text-tertiary)", fontFamily: "var(--font-mono)", background: "var(--card-bg)", padding: "2px 8px", borderRadius: 10 }}>{count}</span>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  SEARCH PAGE
// ══════════════════════════════════════════════════════════════
export function SearchPage({ onBack, onNavigateTeam, onNavigateLeague }) {
  const { query, setQuery, results, loading, searched, totalResults, clear } = useSearch();
  const inputRef = useRef(null);

  // Focus input عند فتح الصفحة
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 150);
  }, []);

  return (
    <div dir="rtl" style={{ fontFamily: "var(--font-main)", background: "var(--bg-primary)", minHeight: "100vh", maxWidth: 480, margin: "0 auto", color: "var(--text-primary)" }}>

      {/* Header */}
      <div style={{
        padding: "16px 20px 0", position: "sticky", top: 0, zIndex: 100,
        background: "var(--bg-primary)", backdropFilter: "blur(20px)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <button onClick={onBack} style={{
            background: "var(--card-bg)", border: "1px solid var(--border-color)",
            borderRadius: 12, width: 40, height: 40, display: "flex",
            alignItems: "center", justifyContent: "center", cursor: "pointer",
            fontSize: 18, color: "var(--text-secondary)", flexShrink: 0,
          }}>→</button>
          <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>🔍 البحث</h1>
        </div>

        {/* Search Input */}
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          background: "var(--card-bg)", borderRadius: 14,
          border: "1px solid var(--border-color)", padding: "0 16px",
          marginBottom: 16,
        }}>
          <span style={{ fontSize: 16, color: "var(--text-tertiary)", flexShrink: 0 }}>🔍</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن فريق، لاعب، أو دوري..."
            style={{
              flex: 1, background: "none", border: "none", outline: "none",
              fontSize: 15, fontWeight: 500, color: "var(--text-primary)",
              fontFamily: "var(--font-main)", padding: "14px 0",
              direction: "rtl",
            }}
          />
          {query && (
            <button onClick={clear} style={{
              background: "var(--border-color)", border: "none", borderRadius: "50%",
              width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", fontSize: 12, color: "var(--text-secondary)", flexShrink: 0,
            }}>✕</button>
          )}
          {loading && <Spinner size={18} />}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "0 16px 40px" }}>

        {/* حالة ما كتب شي */}
        {!searched && !query && (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>🔍</div>
            <p style={{ fontSize: 14, color: "var(--text-tertiary)", lineHeight: 1.8 }}>
              ابحث عن أي فريق أو لاعب أو دوري
            </p>
            {/* اقتراحات سريعة */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 20 }}>
              {["ليفربول", "صلاح", "ريال مدريد", "هالاند", "برشلونة", "مبابي"].map((s) => (
                <button key={s} onClick={() => setQuery(s)} style={{
                  background: "var(--card-bg)", border: "1px solid var(--border-color)",
                  borderRadius: 20, padding: "6px 14px", fontSize: 12, fontWeight: 600,
                  color: "var(--text-secondary)", cursor: "pointer", fontFamily: "var(--font-main)",
                }}>{s}</button>
              ))}
            </div>
          </div>
        )}

        {/* جاري التحميل */}
        {loading && searched && totalResults === 0 && (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <Spinner size={24} />
            <p style={{ fontSize: 13, color: "var(--text-tertiary)", marginTop: 12 }}>جاري البحث...</p>
          </div>
        )}

        {/* لا نتائج */}
        {searched && !loading && totalResults === 0 && (
          <EmptyState icon="🔍" text={`لا توجد نتائج لـ "${query}"`} />
        )}

        {/* النتائج */}
        {totalResults > 0 && (
          <>
            {/* الدوريات */}
            {results.leagues.length > 0 && (
              <>
                <SectionLabel icon="🏆" label="الدوريات" count={results.leagues.length} />
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {results.leagues.map((l) => (
                    <LeagueResult key={l.code} league={l} onClick={onNavigateLeague} />
                  ))}
                </div>
              </>
            )}

            {/* الفرق */}
            {results.teams.length > 0 && (
              <>
                <SectionLabel icon="🛡️" label="الفرق" count={results.teams.length} />
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {results.teams.map((t) => (
                    <TeamResult key={t.id} team={t} onClick={onNavigateTeam} />
                  ))}
                </div>
              </>
            )}

            {/* اللاعبين */}
            {results.players.length > 0 && (
              <>
                <SectionLabel icon="⚽" label="اللاعبين" count={results.players.length} />
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {results.players.map((p) => (
                    <PlayerResult key={p.id} player={p} onClickTeam={onNavigateTeam} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
