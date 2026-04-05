import { useState, useEffect, useRef, useCallback } from "react";

// ── Utils ──
import { LEAGUES, getLeagueChipInfo } from "./utils/config.js";
import { GLOBAL_STYLES } from "./utils/styles.js";

// ── Hooks ──
import { useFootballData } from "./hooks/useFootballData.js";
import { useNewsData } from "./hooks/useNewsData.js";

// ── Components ──
import { PulsingDot, LoadingState, ErrorBanner, LastUpdatedBar, EmptyState, SkeletonCard, Spinner } from "./components/Common.jsx";
import { LiveMatchCard, UpcomingMatchCard, FinishedMatchCard } from "./components/MatchCards.jsx";
import { NewsCard } from "./components/NewsCard.jsx";
import { StandingsTable } from "./components/StandingsTable.jsx";
import { TopScorers } from "./components/TopScorers.jsx";

// ── Pages ──
import { TeamPage } from "./pages/TeamPage.jsx";
import { LeaguePage } from "./pages/LeaguePage.jsx";
import { SearchPage } from "./pages/SearchPage.jsx";
import { MatchPage } from "./pages/MatchPage.jsx";

// ══════════════════════════════════════════════════════════════
//  MAIN APP
// ══════════════════════════════════════════════════════════════
export default function KoraLiveApp() {
  const [activeTab, setActiveTab] = useState("home");
  const [activeLeague, setActiveLeague] = useState("all");
  const [expandedMatch, setExpandedMatch] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const leagueScrollRef = useRef(null);

  // ── التنقل بين الصفحات ──
  const [currentPage, setCurrentPage] = useState(null);

  const navigateToTeam = useCallback((teamId) => {
    if (!teamId) return;
    setCurrentPage({ type: "team", id: teamId });
    window.history.pushState({ page: "team", id: teamId }, "", `#/team/${teamId}`);
    window.scrollTo(0, 0);
  }, []);

  const navigateToLeague = useCallback((code) => {
    if (!code) return;
    setCurrentPage({ type: "league", code });
    window.history.pushState({ page: "league", code }, "", `#/league/${code}`);
    window.scrollTo(0, 0);
  }, []);

  const navigateToSearch = useCallback(() => {
    setCurrentPage({ type: "search" });
    window.history.pushState({ page: "search" }, "", `#/search`);
    window.scrollTo(0, 0);
  }, []);

  const navigateToMatch = useCallback((matchId) => {
    if (!matchId) return;
    setCurrentPage({ type: "match", id: matchId });
    window.history.pushState({ page: "match", id: matchId }, "", `#/match/${matchId}`);
    window.scrollTo(0, 0);
  }, []);

  const handleBack = useCallback(() => {
    setCurrentPage(null);
    window.history.pushState(null, "", "#/");
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    function onPopState() { setCurrentPage(null); }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // ── Sub-pages ──
  if (currentPage?.type === "team") {
    return <TeamPage teamId={currentPage.id} onBack={handleBack} onNavigateTeam={navigateToTeam} />;
  }
  if (currentPage?.type === "league") {
    return <LeaguePage code={currentPage.code} onBack={handleBack} onNavigateTeam={navigateToTeam} />;
  }
  if (currentPage?.type === "search") {
    return <SearchPage onBack={handleBack} onNavigateTeam={navigateToTeam} onNavigateLeague={navigateToLeague} />;
  }
  if (currentPage?.type === "match") {
    return <MatchPage matchId={currentPage.id} onBack={handleBack} onNavigateTeam={navigateToTeam} />;
  }

  // ── Main page (tabs) ──
  return <MainTabs
    activeTab={activeTab} setActiveTab={setActiveTab}
    activeLeague={activeLeague} setActiveLeague={setActiveLeague}
    expandedMatch={expandedMatch} setExpandedMatch={setExpandedMatch}
    currentTime={currentTime} setCurrentTime={setCurrentTime}
    leagueScrollRef={leagueScrollRef}
    navigateToTeam={navigateToTeam} navigateToLeague={navigateToLeague} navigateToSearch={navigateToSearch} navigateToMatch={navigateToMatch}
  />;
}

// ══════════════════════════════════════════════════════════════
//  MAIN TABS — الصفحة الرئيسية بالتبويبات
// ══════════════════════════════════════════════════════════════
function MainTabs({
  activeTab, setActiveTab, activeLeague, setActiveLeague,
  expandedMatch, setExpandedMatch, currentTime, setCurrentTime,
  leagueScrollRef, navigateToTeam, navigateToLeague, navigateToSearch, navigateToMatch,
}) {
  const {
    liveMatches, upcomingMatches, finishedMatches,
    standings, scorers, standingsLoading,
    loading, error, lastUpdated, usingMock, refresh,
  } = useFootballData(activeLeague);

  const { news, newsLoading, refreshNews } = useNewsData();
  const activeLeagueInfo = getLeagueChipInfo(activeLeague === "all" ? "pl" : activeLeague);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, [setCurrentTime]);

  const filterByLeague = (matches) =>
    activeLeague === "all" ? matches : matches.filter((m) => m.league === activeLeague);

  const filteredLive     = filterByLeague(liveMatches);
  const filteredUpcoming = filterByLeague(upcomingMatches);
  const filteredFinished = filterByLeague(finishedMatches);

  const TABS = [
    { id: "home", label: "الرئيسية", icon: "⚽" },
    { id: "matches", label: "المباريات", icon: "📅" },
    { id: "news", label: "الأخبار", icon: "📰" },
    { id: "standings", label: "الترتيب", icon: "🏆" },
  ];

  return (
    <div dir="rtl" style={{ fontFamily: "var(--font-main)", background: "var(--bg-primary)", minHeight: "100vh", color: "var(--text-primary)", maxWidth: 480, margin: "0 auto", position: "relative", overflow: "hidden" }}>
      <style>{GLOBAL_STYLES}</style>

      {/* HEADER */}
      <header style={{ padding: "16px 20px 12px", background: "linear-gradient(180deg, var(--bg-primary) 0%, transparent 100%)", position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(20px)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, background: "linear-gradient(135deg, #10B981, #3B82F6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.5px" }}>كورة لايف</h1>
            <p style={{ fontSize: 11, color: "var(--text-tertiary)", marginTop: 2, fontWeight: 500 }}>
              {currentTime.toLocaleDateString("ar-AE", { weekday: "long", day: "numeric", month: "long" })}
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button onClick={refresh} style={{ background: "var(--card-bg)", border: "1px solid var(--border-color)", borderRadius: 12, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 18, color: "var(--text-secondary)" }}>🔄</button>
            <button style={{ background: "var(--card-bg)", border: "1px solid var(--border-color)", borderRadius: 12, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 18, color: "var(--text-secondary)" }}>🔔</button>
            <button onClick={navigateToSearch} style={{ background: "var(--card-bg)", border: "1px solid var(--border-color)", borderRadius: 12, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 18, color: "var(--text-secondary)" }}>🔍</button>
          </div>
        </div>
      </header>

      {/* LEAGUE FILTER */}
      <div ref={leagueScrollRef} style={{ display: "flex", gap: 8, padding: "0 20px 16px", overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        {LEAGUES.map((league) => (
          <button key={league.id} className="league-chip" onClick={() => setActiveLeague(league.id)} style={{
            flexShrink: 0, display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 24, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "var(--font-main)", transition: "all 0.2s ease",
            background: activeLeague === league.id ? "linear-gradient(135deg, #10B981, #059669)" : "var(--card-bg)",
            color: activeLeague === league.id ? "#fff" : "var(--text-secondary)",
            boxShadow: activeLeague === league.id ? "0 4px 12px rgba(16,185,129,0.25)" : "none",
          }}>
            <span style={{ fontSize: 15 }}>{league.icon}</span><span>{league.name}</span>
          </button>
        ))}
      </div>

      {/* STATUS */}
      <ErrorBanner onRetry={refresh} usingMock={usingMock} error={error} />
      <LastUpdatedBar lastUpdated={lastUpdated} />

      {/* CONTENT */}
      <div style={{ padding: "0 16px 100px", animation: "fadeIn 0.3s ease" }}>

        {activeTab === "home" && (
          <>
            {loading && <LoadingState />}

            {!loading && filteredLive.length > 0 && (
              <section style={{ marginBottom: 28 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, padding: "0 4px" }}>
                  <PulsingDot />
                  <h2 style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)" }}>مباريات مباشرة</h2>
                  <span style={{ background: "#EF444422", color: "#EF4444", fontSize: 12, fontWeight: 800, padding: "2px 10px", borderRadius: 20, fontFamily: "var(--font-mono)" }}>{filteredLive.length}</span>
                </div>
                <div className="section-enter" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {filteredLive.map((match) => (
                    <LiveMatchCard key={match.id} match={match} expanded={expandedMatch === match.id}
                      onToggle={() => setExpandedMatch(expandedMatch === match.id ? null : match.id)} onNavigateMatch={navigateToMatch} />
                  ))}
                </div>
              </section>
            )}

            {!loading && filteredUpcoming.length > 0 && (
              <section style={{ marginBottom: 28 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, padding: "0 4px" }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#3B82F6" }} />
                  <h2 style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)" }}>مباريات قادمة</h2>
                </div>
                <div className="section-enter" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {filteredUpcoming.map((match) => <UpcomingMatchCard key={match.id} match={match} onNavigateMatch={navigateToMatch} />)}
                </div>
              </section>
            )}

            {!loading && filteredLive.length === 0 && filteredUpcoming.length === 0 && filteredFinished.length === 0 && (
              <div style={{ marginBottom: 28 }}><EmptyState icon="📭" text="لا توجد مباريات اليوم لهذا الدوري" /></div>
            )}

            <div style={{ background: "linear-gradient(135deg, #1E293B, #0F172A)", borderRadius: 16, padding: 20, marginBottom: 28, border: "1px dashed var(--border-color)", textAlign: "center" }}>
              <span style={{ fontSize: 11, color: "var(--text-tertiary)", letterSpacing: 2, fontWeight: 600 }}>مساحة إعلانية</span>
            </div>

            <section style={{ marginBottom: 28 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, padding: "0 4px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <h2 style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)" }}>📰 آخر الأخبار</h2>
                  {newsLoading && <Spinner />}
                </div>
                <span style={{ fontSize: 12, color: "var(--accent-blue)", fontWeight: 600, cursor: "pointer" }} onClick={() => setActiveTab("news")}>عرض الكل ←</span>
              </div>
              <div className="section-enter" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {news[0] && <NewsCard news={news[0]} featured />}
                {news[1] && <NewsCard news={news[1]} />}
              </div>
            </section>

            {!loading && filteredFinished.length > 0 && (
              <section style={{ marginBottom: 28 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, padding: "0 4px" }}>
                  <h2 style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)" }}>نتائج اليوم</h2>
                </div>
                <div className="section-enter" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {filteredFinished.map((match) => <FinishedMatchCard key={match.id} match={match} onNavigateMatch={navigateToMatch} />)}
                </div>
              </section>
            )}

            <section style={{ marginBottom: 28 }}><StandingsTable data={standings} leagueInfo={activeLeagueInfo} isLoading={standingsLoading} onNavigateTeam={navigateToTeam} onNavigateLeague={navigateToLeague} /></section>

            <div style={{ background: "linear-gradient(135deg, #1E293B, #0F172A)", borderRadius: 16, padding: 20, marginBottom: 28, border: "1px dashed var(--border-color)", textAlign: "center" }}>
              <span style={{ fontSize: 11, color: "var(--text-tertiary)", letterSpacing: 2, fontWeight: 600 }}>مساحة إعلانية</span>
            </div>

            <section style={{ marginBottom: 28 }}><TopScorers data={scorers} leagueInfo={activeLeagueInfo} onNavigateTeam={navigateToTeam} /></section>
          </>
        )}

        {activeTab === "matches" && (
          <>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, padding: "0 4px" }}>📅 جدول المباريات</h2>
            {loading && <LoadingState />}
            {!loading && filteredLive.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}><PulsingDot /><span style={{ fontSize: 14, fontWeight: 700, color: "#EF4444" }}>مباشر الآن</span></div>
                <div className="section-enter" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {filteredLive.map((m) => <LiveMatchCard key={m.id} match={m} expanded={expandedMatch === m.id} onToggle={() => setExpandedMatch(expandedMatch === m.id ? null : m.id)} onNavigateMatch={navigateToMatch} />)}
                </div>
              </div>
            )}
            {!loading && filteredUpcoming.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 12, display: "block" }}>⏰ قادمة</span>
                <div className="section-enter" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {filteredUpcoming.map((m) => <UpcomingMatchCard key={m.id} match={m} onNavigateMatch={navigateToMatch} />)}
                </div>
              </div>
            )}
            {!loading && filteredFinished.length > 0 && (
              <div>
                <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 12, display: "block" }}>✅ انتهت</span>
                <div className="section-enter" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {filteredFinished.map((m) => <FinishedMatchCard key={m.id} match={m} onNavigateMatch={navigateToMatch} />)}
                </div>
              </div>
            )}
            {!loading && filteredLive.length === 0 && filteredUpcoming.length === 0 && filteredFinished.length === 0 && (
              <EmptyState icon="📭" text="لا توجد مباريات اليوم لهذا الدوري" />
            )}
          </>
        )}

        {activeTab === "news" && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, padding: "0 4px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <h2 style={{ fontSize: 18, fontWeight: 800 }}>📰 آخر الأخبار</h2>
                {newsLoading && <Spinner size={16} />}
              </div>
              <button onClick={refreshNews} style={{ background: "var(--card-bg)", border: "1px solid var(--border-color)", borderRadius: 10, padding: "6px 12px", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", cursor: "pointer", fontFamily: "var(--font-main)", display: "flex", alignItems: "center", gap: 6 }}>🔄 تحديث</button>
            </div>
            {newsLoading && news.length <= 4 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}><SkeletonCard /><SkeletonCard /><SkeletonCard /></div>
            )}
            <div className="section-enter" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {news[0] && <NewsCard news={news[0]} featured />}
              {news.slice(1).map((n) => <NewsCard key={n.id} news={n} />)}
            </div>
            {!newsLoading && news.length === 0 && <EmptyState icon="📭" text="لا توجد أخبار متاحة حالياً" />}
          </>
        )}

        {activeTab === "standings" && (
          <>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, padding: "0 4px" }}>🏆 جداول الترتيب</h2>
            <div className="section-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <StandingsTable data={standings} leagueInfo={activeLeagueInfo} isLoading={standingsLoading} onNavigateTeam={navigateToTeam} onNavigateLeague={navigateToLeague} />
              <TopScorers data={scorers} leagueInfo={activeLeagueInfo} onNavigateTeam={navigateToTeam} />
            </div>
          </>
        )}
      </div>

      {/* BOTTOM NAV */}
      <nav style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, background: "var(--nav-bg)", backdropFilter: "blur(24px) saturate(180%)", borderTop: "1px solid var(--border-color)", display: "flex", justifyContent: "space-around", padding: "8px 0 calc(8px + env(safe-area-inset-bottom))", zIndex: 200 }}>
        {TABS.map((tab) => (
          <button key={tab.id} className="bottom-tab" onClick={() => setActiveTab(tab.id)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "6px 16px", borderRadius: 12, transition: "all 0.2s ease", fontFamily: "var(--font-main)" }}>
            <span style={{ fontSize: 22, filter: activeTab === tab.id ? "none" : "grayscale(1) opacity(0.4)", transition: "all 0.2s ease" }}>{tab.icon}</span>
            <span style={{ fontSize: 10, fontWeight: 700, color: activeTab === tab.id ? "#10B981" : "var(--text-tertiary)", transition: "all 0.2s ease" }}>{tab.label}</span>
            {activeTab === tab.id && <div style={{ width: 4, height: 4, borderRadius: "50%", background: "#10B981", marginTop: -2 }} />}
          </button>
        ))}
      </nav>
    </div>
  );
}
