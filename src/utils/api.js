// ══════════════════════════════════════════════
//  API LAYER — fetch, cache, errors, mappers
// ══════════════════════════════════════════════
import {
  API_BASE, API_TIMEOUT_MS, ERROR_TYPES, LEAGUE_MAP, TEAM_COLORS, LEAGUES,
  CACHE_KEYS, CACHE_TTL, NEWS_CACHE_KEY, NEWS_CACHE_TTL,
} from "./config.js";

// ── Error Classification ──
export function classifyError(err, status = null) {
  if (err instanceof TypeError && err.message?.includes("fetch")) {
    if (!navigator.onLine) return ERROR_TYPES.NETWORK;
    return ERROR_TYPES.BACKEND;
  }
  if (err?.name === "AbortError") return ERROR_TYPES.TIMEOUT;
  if (status === 401 || status === 403) return ERROR_TYPES.AUTH;
  if (status === 429) return ERROR_TYPES.RATE_LIMIT;
  if (status === 404) return ERROR_TYPES.NOT_FOUND;
  if (status >= 500)  return ERROR_TYPES.SERVER;
  if (err instanceof SyntaxError) return ERROR_TYPES.PARSE;
  const m = err?.message?.match(/^API (\d{3})/);
  if (m) return classifyError(err, parseInt(m[1]));
  return ERROR_TYPES.UNKNOWN;
}

// ── Core Fetch ──
export async function apiFetch(endpoint) {
  const url = `${API_BASE}${endpoint}`;
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  let res;
  try {
    res = await fetch(url, { signal: controller.signal });
  } catch (e) {
    clearTimeout(tid);
    throw Object.assign(e, { classified: classifyError(e) });
  }
  clearTimeout(tid);

  if (!res.ok) {
    let msg = res.statusText;
    try { const b = await res.json(); msg = b.error || msg; } catch {}
    const classified = res.status === 500 && msg.includes("غير مُعدّ")
      ? ERROR_TYPES.MISSING_KEY : classifyError(null, res.status);
    const err = new Error(`API ${res.status}: ${msg}`);
    err.classified = classified; err.status = res.status;
    throw err;
  }
  try { return await res.json(); }
  catch (e) { throw Object.assign(e, { classified: ERROR_TYPES.PARSE }); }
}

// ── Football Fetch Functions ──
export async function fetchTodayMatches() {
  const today = new Date().toISOString().slice(0, 10);
  return apiFetch(`/matches?dateFrom=${today}&dateTo=${today}`);
}
export async function fetchStandings(code = "PL") {
  return apiFetch(`/standings/${code}`);
}
export async function fetchScorers(code = "PL", limit = 5) {
  return apiFetch(`/scorers/${code}?limit=${limit}`);
}
export async function fetchTeamInfo(teamId) {
  return apiFetch(`/teams/${teamId}`);
}
export async function fetchTeamMatches(teamId, limit = 15) {
  return apiFetch(`/teams/${teamId}/matches?limit=${limit}`);
}
export async function fetchFullStandings(code) {
  return apiFetch(`/standings/${code}`);
}
export async function fetchFullScorers(code) {
  return apiFetch(`/scorers/${code}?limit=20`);
}

// ── Search Fetch ──
export async function fetchSearchResults(query, type = "all") {
  return apiFetch(`/search?q=${encodeURIComponent(query)}&type=${type}`);
}

// ── Match Detail Fetch ──
export async function fetchMatchDetail(matchId) {
  return apiFetch(`/matches/${matchId}`);
}
export async function fetchHead2Head(matchId, limit = 10) {
  return apiFetch(`/head2head/${matchId}?limit=${limit}`);
}

/** تحويل بيانات المباراة المفصلة لصيغة الصفحة */
export function mapMatchDetail(m) {
  if (!m) return null;
  const homeTla = m.homeTeam?.tla || "HOM";
  const awayTla = m.awayTeam?.tla || "AWY";
  const status = m.status === "IN_PLAY" || m.status === "PAUSED" ? "live" : m.status === "FINISHED" ? "finished" : "upcoming";

  const goals = (m.goals || []).map(g => ({
    type: "goal", team: g.team?.id === m.homeTeam?.id ? "home" : "away",
    player: g.scorer?.name || "—", assist: g.assist?.name || null,
    minute: g.minute || 0,
  }));

  const bookings = (m.bookings || []).map(b => ({
    type: b.card === "RED" ? "red" : "yellow",
    team: b.team?.id === m.homeTeam?.id ? "home" : "away",
    player: b.player?.name || "—", minute: b.minute || 0,
  }));

  const subs = (m.substitutions || []).map(s => ({
    type: "sub", team: s.team?.id === m.homeTeam?.id ? "home" : "away",
    playerIn: s.playerIn?.name || "—", playerOut: s.playerOut?.name || "—",
    minute: s.minute || 0,
  }));

  const events = [...goals, ...bookings, ...subs].sort((a, b) => a.minute - b.minute);

  const lineup = {
    home: (m.homeTeam?.lineup || []).map(p => ({ id: p.id, name: p.name, position: p.position, shirtNumber: p.shirtNumber })),
    away: (m.awayTeam?.lineup || []).map(p => ({ id: p.id, name: p.name, position: p.position, shirtNumber: p.shirtNumber })),
    homeBench: (m.homeTeam?.bench || []).map(p => ({ id: p.id, name: p.name, position: p.position, shirtNumber: p.shirtNumber })),
    awayBench: (m.awayTeam?.bench || []).map(p => ({ id: p.id, name: p.name, position: p.position, shirtNumber: p.shirtNumber })),
  };

  const stats = m.statistics || {};

  return {
    id: m.id, status,
    date: m.utcDate ? new Date(m.utcDate).toLocaleDateString("ar-AE", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dubai" }) : "",
    time: m.utcDate ? new Date(m.utcDate).toLocaleTimeString("ar-AE", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Dubai" }) : "",
    minute: m.minute || (m.status === "PAUSED" ? 45 : m.status === "FINISHED" ? 90 : 0),
    competition: { name: m.competition?.name || "", code: m.competition?.code || "", emblem: m.competition?.emblem || null },
    venue: m.venue || "",
    matchday: m.matchday || null,
    referee: m.referees?.[0]?.name || null,
    score: {
      home: m.score?.fullTime?.home ?? null, away: m.score?.fullTime?.away ?? null,
      htHome: m.score?.halfTime?.home ?? null, htAway: m.score?.halfTime?.away ?? null,
    },
    home: { id: m.homeTeam?.id, name: m.homeTeam?.shortName || m.homeTeam?.name || "—", tla: homeTla, crest: m.homeTeam?.crest, color: getTeamColor(homeTla), coach: m.homeTeam?.coach?.name || null, formation: m.homeTeam?.formation || null },
    away: { id: m.awayTeam?.id, name: m.awayTeam?.shortName || m.awayTeam?.name || "—", tla: awayTla, crest: m.awayTeam?.crest, color: getTeamColor(awayTla), coach: m.awayTeam?.coach?.name || null, formation: m.awayTeam?.formation || null },
    events, lineup, stats, goals, bookings, subs,
  };
}

// ── News Fetch ──
export async function fetchNews() {
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(`${API_BASE}/news`, { signal: controller.signal });
  } catch (e) {
    clearTimeout(tid);
    throw Object.assign(e, { classified: classifyError(e) });
  }
  clearTimeout(tid);
  if (!res.ok) {
    let msg = res.statusText;
    try { const b = await res.json(); msg = b.error || msg; } catch {}
    const classified = res.status === 500 && msg.includes("غير مُعدّ")
      ? ERROR_TYPES.MISSING_KEY : classifyError(null, res.status);
    throw Object.assign(new Error(`News API ${res.status}: ${msg}`), { classified });
  }
  const data = await res.json();
  for (const mapper of [NEWS_MAPPERS.newsdata, NEWS_MAPPERS.gnews, NEWS_MAPPERS.mediastack]) {
    const articles = mapper(data);
    if (articles.length > 0) return articles;
  }
  throw new Error("No articles returned");
}

// ── Cache ──
export function cacheSet(key, data, ttl) {
  try { localStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now(), ttl })); }
  catch {}
}
export function cacheGet(key) {
  try { const r = localStorage.getItem(key); if (!r) return null; return JSON.parse(r)?.data ?? null; }
  catch { return null; }
}
export function cacheGetFresh(key) {
  try {
    const r = localStorage.getItem(key); if (!r) return null;
    const e = JSON.parse(r); if (!e?.data || !e?.timestamp) return null;
    return Date.now() - e.timestamp < (e.ttl || Infinity) ? e.data : null;
  } catch { return null; }
}
export function loadCachedState(competitionCode = "PL") {
  const m = cacheGet(CACHE_KEYS.MATCHES);
  return {
    live: m?.live || [], upcoming: m?.upcoming || [], finished: m?.finished || [],
    standings: cacheGet(CACHE_KEYS.standings(competitionCode)),
    scorers:   cacheGet(CACHE_KEYS.scorers(competitionCode)),
    hasCachedMatches: !!(m?.live?.length || m?.upcoming?.length || m?.finished?.length),
  };
}

// ── Helpers ──
export function getTeamColor(tla) {
  return TEAM_COLORS[tla] || `#${Math.floor(Math.random()*0xCCCCCC + 0x333333).toString(16)}`;
}
export function getLeagueInfo(code) {
  return LEAGUE_MAP[code] || { id: code?.toLowerCase() || "other", name: code || "أخرى", icon: "⚽", color: "#6B7280" };
}

// ── Data Mappers ──
function calcMinute(match) {
  if (match.minute) return match.minute;
  if (match.status === "IN_PLAY" && match.utcDate) return Math.min(Math.max(Math.floor((Date.now() - new Date(match.utcDate).getTime()) / 60000), 1), 90);
  if (match.status === "PAUSED") return 45;
  if (match.status === "FINISHED") return 90;
  return 0;
}

export function mapMatchToCard(apiMatch) {
  const leagueInfo = getLeagueInfo(apiMatch.competition?.code);
  const homeTla = apiMatch.homeTeam?.tla || apiMatch.homeTeam?.shortName?.slice(0, 3).toUpperCase() || "HOM";
  const awayTla = apiMatch.awayTeam?.tla || apiMatch.awayTeam?.shortName?.slice(0, 3).toUpperCase() || "AWY";
  const status = apiMatch.status === "IN_PLAY" || apiMatch.status === "PAUSED" ? "live" : apiMatch.status === "FINISHED" ? "finished" : "upcoming";
  const matchTime = new Date(apiMatch.utcDate).toLocaleTimeString("ar-AE", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Dubai" });
  const events = (apiMatch.goals || []).map(g => ({
    type: "goal", team: g.team?.id === apiMatch.homeTeam?.id ? "home" : "away",
    player: g.scorer?.name?.split(" ").pop() || "—", minute: g.minute || 0,
  }));
  return {
    id: apiMatch.id, league: leagueInfo.id, leagueName: leagueInfo.name,
    leagueCode: apiMatch.competition?.code || "", status, minute: calcMinute(apiMatch), time: matchTime,
    home: { id: apiMatch.homeTeam?.id || null, name: apiMatch.homeTeam?.shortName || apiMatch.homeTeam?.name || "فريق", logo: homeTla, score: apiMatch.score?.fullTime?.home ?? apiMatch.score?.halfTime?.home ?? null, color: getTeamColor(homeTla), crest: apiMatch.homeTeam?.crest || null },
    away: { id: apiMatch.awayTeam?.id || null, name: apiMatch.awayTeam?.shortName || apiMatch.awayTeam?.name || "فريق", logo: awayTla, score: apiMatch.score?.fullTime?.away ?? apiMatch.score?.halfTime?.away ?? null, color: getTeamColor(awayTla), crest: apiMatch.awayTeam?.crest || null },
    events,
  };
}

export function mapStandingsToTable(apiData) {
  return (apiData?.standings?.[0]?.table || []).slice(0, 8).map(r => ({
    pos: r.position, team: r.team?.shortName || r.team?.name || "—", teamId: r.team?.id || null,
    played: r.playedGames, won: r.won, draw: r.draw, lost: r.lost,
    gd: (r.goalDifference > 0 ? "+" : "") + r.goalDifference,
    points: r.points, logo: r.team?.tla || "—", color: getTeamColor(r.team?.tla), crest: r.team?.crest || null,
  }));
}

export function mapFullStandings(apiData) {
  return (apiData?.standings?.[0]?.table || []).map(r => ({
    pos: r.position, team: r.team?.shortName || r.team?.name || "—", teamId: r.team?.id || null,
    played: r.playedGames, won: r.won, draw: r.draw, lost: r.lost,
    gd: (r.goalDifference > 0 ? "+" : "") + r.goalDifference,
    points: r.points, logo: r.team?.tla || "—", color: getTeamColor(r.team?.tla), crest: r.team?.crest || null,
  }));
}

export function mapScorersToList(apiData, limit) {
  return (apiData?.scorers || []).slice(0, limit || 999).map((s, i) => ({
    pos: i + 1, name: s.player?.name || "—", team: s.team?.shortName || s.team?.name || "—", teamId: s.team?.id || null,
    goals: s.goals || 0, assists: s.assists || 0, logo: s.team?.tla || "—",
    color: getTeamColor(s.team?.tla), crest: s.team?.crest || null,
  }));
}

// ── News Helpers ──
export function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000), hours = Math.floor(diff / 3600000), days = Math.floor(diff / 86400000);
  if (mins < 2) return "الآن"; if (mins < 60) return `منذ ${mins} دقيقة`;
  if (hours < 24) return `منذ ${hours} ساعة`; if (days < 7) return `منذ ${days} يوم`;
  return new Date(dateStr).toLocaleDateString("ar-AE", { day: "numeric", month: "short" });
}

export function detectCategory(title = "", desc = "") {
  const t = `${title} ${desc}`.toLowerCase();
  if (/champions|أبطال|ucl/.test(t)) return "دوري أبطال أوروبا";
  if (/transfer|انتقال|صفقة|ضم/.test(t)) return "انتقالات";
  if (/saudi|روشن|نصر|هلال/.test(t)) return "دوري روشن";
  if (/premier|بريميرليغ|إنجليزي/.test(t)) return "البريميرليغ";
  if (/liga|ليغا|إسباني/.test(t)) return "لا ليغا";
  if (/break|عاجل|official|رسمي/.test(t)) return "عاجل";
  return "كرة قدم";
}

export const NEWS_MAPPERS = {
  newsdata: (data) => (data?.results || []).map((item, i) => ({
    id: item.article_id || `news-${i}`, category: detectCategory(item.title, item.description),
    title: item.title || "", excerpt: item.description || item.content?.slice(0, 150) || "",
    image: null, imageUrl: item.image_url || null, time: timeAgo(item.pubDate),
    comments: Math.floor(Math.random() * 200) + 10, hot: i < 2, url: item.link || null, source: item.source_name || "",
  })),
  gnews: (data) => (data?.articles || []).map((item, i) => ({
    id: `gnews-${i}`, category: detectCategory(item.title, item.description),
    title: item.title || "", excerpt: item.description || item.content?.slice(0, 150) || "",
    image: null, imageUrl: item.image || null, time: timeAgo(item.publishedAt),
    comments: Math.floor(Math.random() * 200) + 10, hot: i < 2, url: item.url || null, source: item.source?.name || "",
  })),
  mediastack: (data) => (data?.data || []).map((item, i) => ({
    id: `ms-${i}`, category: detectCategory(item.title, item.description),
    title: item.title || "", excerpt: item.description || "",
    image: null, imageUrl: item.image || null, time: timeAgo(item.published_at),
    comments: Math.floor(Math.random() * 200) + 10, hot: i < 2, url: item.url || null, source: item.source || "",
  })),
};
