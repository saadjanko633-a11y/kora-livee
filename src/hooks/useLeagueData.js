import { useState, useEffect } from "react";
import { fetchFullStandings, fetchFullScorers, mapFullStandings, mapScorersToList, classifyError } from "../utils/api.js";

export function useLeagueData(code) {
  const [standings, setStandings] = useState([]);
  const [scorers, setScorers]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    setLoading(true);
    Promise.allSettled([fetchFullStandings(code), fetchFullScorers(code)])
      .then(([sRes, scRes]) => {
        if (cancelled) return;
        if (sRes.status === "fulfilled") setStandings(mapFullStandings(sRes.value));
        if (scRes.status === "fulfilled") setScorers(mapScorersToList(scRes.value, 20));
        if (sRes.status === "rejected") setError(sRes.reason?.classified || classifyError(sRes.reason));
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [code]);

  return { standings, scorers, loading, error };
}
