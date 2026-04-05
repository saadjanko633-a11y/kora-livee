import { useState, useEffect, useRef, useCallback } from "react";
import { fetchSearchResults } from "../utils/api.js";

export function useSearch() {
  const [query, setQuery]       = useState("");
  const [results, setResults]   = useState({ teams: [], players: [], leagues: [] });
  const [loading, setLoading]   = useState(false);
  const [searched, setSearched] = useState(false);
  const debounceRef = useRef(null);

  const search = useCallback(async (q) => {
    const trimmed = q.trim();
    if (trimmed.length < 2) {
      setResults({ teams: [], players: [], leagues: [] });
      setSearched(false);
      return;
    }

    try {
      setLoading(true);
      setSearched(true);
      const data = await fetchSearchResults(trimmed);
      setResults(data);
    } catch (err) {
      console.warn("⚠️ Search failed:", err.message);
      setResults({ teams: [], players: [], leagues: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced search — ينتظر 400ms بعد آخر حرف
  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (query.trim().length < 2) {
      setResults({ teams: [], players: [], leagues: [] });
      setSearched(false);
      return;
    }
    debounceRef.current = setTimeout(() => search(query), 400);
    return () => clearTimeout(debounceRef.current);
  }, [query, search]);

  const clear = useCallback(() => {
    setQuery("");
    setResults({ teams: [], players: [], leagues: [] });
    setSearched(false);
  }, []);

  const totalResults = results.teams.length + results.players.length + results.leagues.length;

  return { query, setQuery, results, loading, searched, totalResults, clear };
}
