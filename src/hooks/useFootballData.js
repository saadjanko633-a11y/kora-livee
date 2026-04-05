import { useState, useEffect, useRef, useCallback } from "react";
import { getApiCode, REFETCH_LIVE_MS, REFETCH_STATIC_MS, CACHE_KEYS, CACHE_TTL, MOCK_LIVE, MOCK_UPCOMING, MOCK_FINISHED, MOCK_STANDINGS } from "../utils/config.js";
import { fetchTodayMatches, fetchStandings, fetchScorers, mapMatchToCard, mapStandingsToTable, mapScorersToList, cacheSet, cacheGet, loadCachedState, classifyError } from "../utils/api.js";

export function useFootballData(activeLeague = "all") {
  const competitionCode = getApiCode(activeLeague);
  const competitionRef = useRef(competitionCode);
  const [cached] = useState(() => loadCachedState(competitionCode));

  const [liveMatches, setLiveMatches]         = useState(cached.live);
  const [upcomingMatches, setUpcomingMatches]  = useState(cached.upcoming);
  const [finishedMatches, setFinishedMatches]  = useState(cached.finished);
  const [standings, setStandings]              = useState(cached.standings);
  const [scorers, setScorers]                  = useState(cached.scorers);
  const [loading, setLoading]                  = useState(!cached.hasCachedMatches);
  const [standingsLoading, setStandingsLoading] = useState(false);
  const [error, setError]                      = useState(null);
  const [lastUpdated, setLastUpdated]          = useState(null);
  const [usingMock, setUsingMock]              = useState(false);
  const liveTimerRef  = useRef(null);
  const staticTimerRef = useRef(null);

  const loadMatches = useCallback(async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);
      const data = await fetchTodayMatches();
      const mapped = (data.matches || []).map(mapMatchToCard);
      const live = mapped.filter(m => m.status === "live");
      const upcoming = mapped.filter(m => m.status === "upcoming");
      const finished = mapped.filter(m => m.status === "finished");
      setLiveMatches(live); setUpcomingMatches(upcoming); setFinishedMatches(finished);
      setLastUpdated(new Date()); setError(null); setUsingMock(false);
      cacheSet(CACHE_KEYS.MATCHES, { live, upcoming, finished }, CACHE_TTL.MATCHES);
    } catch (err) {
      const classified = err.classified || classifyError(err);
      if (isInitial) {
        const fb = cacheGet(CACHE_KEYS.MATCHES);
        if (fb?.live?.length || fb?.upcoming?.length || fb?.finished?.length) {
          setLiveMatches(fb.live || []); setUpcomingMatches(fb.upcoming || []); setFinishedMatches(fb.finished || []);
        } else { setLiveMatches(MOCK_LIVE); setUpcomingMatches(MOCK_UPCOMING); setFinishedMatches(MOCK_FINISHED); }
        setUsingMock(true);
      }
      setError(classified);
    } finally { if (isInitial) setLoading(false); }
  }, []);

  const loadStandings = useCallback(async (code = competitionRef.current) => {
    try {
      setStandingsLoading(true);
      const cs = cacheGet(CACHE_KEYS.standings(code));
      const cc = cacheGet(CACHE_KEYS.scorers(code));
      if (cs) setStandings(cs); if (cc) setScorers(cc);
      const [sRes, scRes] = await Promise.allSettled([fetchStandings(code), fetchScorers(code, 5)]);
      if (sRes.status === "fulfilled") { const m = mapStandingsToTable(sRes.value); setStandings(m); cacheSet(CACHE_KEYS.standings(code), m, CACHE_TTL.STANDINGS); } else if (!cs) setStandings(MOCK_STANDINGS);
      if (scRes.status === "fulfilled") { const m = mapScorersToList(scRes.value); setScorers(m); cacheSet(CACHE_KEYS.scorers(code), m, CACHE_TTL.SCORERS); } else if (!cc) setScorers([]);
    } catch (err) {
      const cs = cacheGet(CACHE_KEYS.standings(code)); const cc = cacheGet(CACHE_KEYS.scorers(code));
      setStandings(cs || MOCK_STANDINGS); setScorers(cc || []);
    } finally { setStandingsLoading(false); }
  }, []);

  useEffect(() => { loadMatches(true); loadStandings(competitionCode); }, [loadMatches, loadStandings, competitionCode]);
  useEffect(() => { if (competitionRef.current !== competitionCode) { competitionRef.current = competitionCode; loadStandings(competitionCode); } }, [competitionCode, loadStandings]);

  useEffect(() => {
    function startTimers() {
      if (!liveTimerRef.current) liveTimerRef.current = setInterval(() => { if (!document.hidden) loadMatches(false); }, REFETCH_LIVE_MS);
      if (!staticTimerRef.current) staticTimerRef.current = setInterval(() => { if (!document.hidden) loadStandings(competitionRef.current); }, REFETCH_STATIC_MS);
    }
    function stopTimers() { clearInterval(liveTimerRef.current); clearInterval(staticTimerRef.current); liveTimerRef.current = null; staticTimerRef.current = null; }
    function onVis() { if (document.hidden) stopTimers(); else { loadMatches(false); loadStandings(competitionRef.current); startTimers(); } }
    startTimers(); document.addEventListener("visibilitychange", onVis);
    return () => { stopTimers(); document.removeEventListener("visibilitychange", onVis); };
  }, [loadMatches, loadStandings]);

  return { liveMatches, upcomingMatches, finishedMatches, standings, scorers, standingsLoading, loading, error, lastUpdated, usingMock, refresh: () => { loadMatches(true); loadStandings(competitionRef.current); } };
}
