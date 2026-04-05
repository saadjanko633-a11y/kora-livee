import { useState, useEffect } from "react";
import { fetchTeamInfo, fetchTeamMatches, mapMatchToCard, classifyError } from "../utils/api.js";

export function useTeamData(teamId) {
  const [team, setTeam]       = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    if (!teamId) return;
    let cancelled = false;
    setLoading(true);
    Promise.allSettled([fetchTeamInfo(teamId), fetchTeamMatches(teamId, 15)])
      .then(([tRes, mRes]) => {
        if (cancelled) return;
        if (tRes.status === "fulfilled") setTeam(tRes.value);
        if (mRes.status === "fulfilled") setMatches((mRes.value.matches || []).map(mapMatchToCard));
        if (tRes.status === "rejected") setError(tRes.reason?.classified || classifyError(tRes.reason));
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [teamId]);

  return { team, matches, loading, error };
}
