import { useState, useEffect } from "react";
import { fetchMatchDetail, fetchHead2Head, mapMatchDetail, mapMatchToCard, classifyError } from "../utils/api.js";

export function useMatchDetail(matchId) {
  const [match, setMatch]     = useState(null);
  const [h2h, setH2h]         = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    if (!matchId) return;
    let cancelled = false;
    setLoading(true);

    Promise.allSettled([
      fetchMatchDetail(matchId),
      fetchHead2Head(matchId, 8),
    ]).then(([mRes, h2hRes]) => {
      if (cancelled) return;
      if (mRes.status === "fulfilled") setMatch(mapMatchDetail(mRes.value));
      if (h2hRes.status === "fulfilled") setH2h((h2hRes.value.aggregates?.matches || h2hRes.value.matches || []).map(mapMatchToCard));
      if (mRes.status === "rejected") setError(mRes.reason?.classified || classifyError(mRes.reason));
      setLoading(false);
    });

    return () => { cancelled = true; };
  }, [matchId]);

  return { match, h2h, loading, error };
}
