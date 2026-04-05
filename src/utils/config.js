// ══════════════════════════════════════════════
//  CONFIGURATION + CONSTANTS + MOCK DATA
// ══════════════════════════════════════════════

export const API_BASE = "/api";
export const REFETCH_LIVE_MS   = 60_000;
export const REFETCH_STATIC_MS = 5 * 60_000;
export const API_TIMEOUT_MS    = 15_000;
export const NEWS_REFETCH_MS   = 10 * 60_000;

// ── League Mapping (API code → UI info) ──
export const LEAGUE_MAP = {
  PL:  { id: "pl",   name: "البريميرليغ",    icon: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", color: "#3D195B" },
  PD:  { id: "liga", name: "لا ليغا",        icon: "🇪🇸", color: "#EE8707" },
  CL:  { id: "ucl",  name: "دوري الأبطال",   icon: "🏆", color: "#0D1541" },
  BL1: { id: "bl",   name: "البوندسليغا",    icon: "🇩🇪", color: "#D3010C" },
  SA:  { id: "sa",   name: "الدوري الإيطالي", icon: "🇮🇹", color: "#024494" },
  FL1: { id: "fl",   name: "الدوري الفرنسي",  icon: "🇫🇷", color: "#091C3E" },
  PPL: { id: "ppl",  name: "الدوري البرتغالي", icon: "🇵🇹", color: "#006600" },
  ELC: { id: "elc",  name: "التشامبيونشيب",   icon: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", color: "#1C2C5B" },
  EC:  { id: "ec",   name: "كأس أوروبا",      icon: "🇪🇺", color: "#003399" },
  WC:  { id: "wc",   name: "كأس العالم",      icon: "🌍", color: "#56042C" },
};

export const TEAM_COLORS = {
  LIV: "#C8102E", MCI: "#6CABDD", ARS: "#EF0107", CHE: "#034694",
  MUN: "#DA291C", TOT: "#132257", NEW: "#241F20", AVL: "#670E36",
  WHU: "#7A263A", BHA: "#0057B8", WOL: "#FDB913", EVE: "#003399",
  FCB: "#A50044", RMA: "#FEBE10", ATM: "#CB3524", SEV: "#F43333",
  BAY: "#DC052D", BVB: "#FDE100", JUV: "#000000", ACM: "#FB090B",
  INT: "#009BDB", NAP: "#12A0D7", PSG: "#004170", OL:  "#0E5EB5",
  BEN: "#FF0000", POR: "#003DA5",
};

// ── League Filter Chips (UI) ──
export const LEAGUES = [
  { id: "all",  name: "الكل",            icon: "⚽",   apiCode: "PL"  },
  { id: "pl",   name: "البريميرليغ",     icon: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", color: "#3D195B", apiCode: "PL"  },
  { id: "liga", name: "لا ليغا",         icon: "🇪🇸",  color: "#EE8707", apiCode: "PD"  },
  { id: "ucl",  name: "دوري الأبطال",    icon: "🏆",   color: "#0D1541", apiCode: "CL"  },
  { id: "bl",   name: "البوندسليغا",     icon: "🇩🇪",  color: "#D3010C", apiCode: "BL1" },
  { id: "sa",   name: "الدوري الإيطالي",  icon: "🇮🇹",  color: "#024494", apiCode: "SA"  },
  { id: "fl",   name: "الدوري الفرنسي",   icon: "🇫🇷",  color: "#091C3E", apiCode: "FL1" },
];

export function getApiCode(leagueId) {
  return LEAGUES.find((l) => l.id === leagueId)?.apiCode || "PL";
}

export function getLeagueChipInfo(leagueId) {
  return LEAGUES.find((l) => l.id === leagueId) || LEAGUES[0];
}

// ── Error Types ──
export const ERROR_TYPES = {
  BACKEND:    { code: "BACKEND",    icon: "🖥️", color: "#EF4444", retry: true,  message: "تعذر الاتصال بالسيرفر — تأكد إن الباكند شغال (npm run server)" },
  MISSING_KEY:{ code: "MISSING_KEY",icon: "🔑", color: "#EF4444", retry: false, message: "مفتاح API غير مُعدّ في السيرفر — أضف المفاتيح في ملف .env" },
  NETWORK:    { code: "NETWORK",    icon: "📡", color: "#F59E0B", retry: true,  message: "لا يوجد اتصال بالإنترنت — تحقق من الشبكة وحاول مرة أخرى" },
  TIMEOUT:    { code: "TIMEOUT",    icon: "⏱️", color: "#F59E0B", retry: true,  message: "الاستجابة بطيئة جداً — السيرفر لم يرد في الوقت المحدد" },
  AUTH:       { code: "AUTH",       icon: "🔒", color: "#EF4444", retry: false, message: "مفتاح API غير صالح أو منتهي — تحقق من المفتاح في .env على السيرفر" },
  RATE_LIMIT: { code: "RATE_LIMIT", icon: "⏳", color: "#F97316", retry: true,  message: "تم تجاوز الحد المسموح من الطلبات — انتظر دقيقة" },
  NOT_FOUND:  { code: "NOT_FOUND",  icon: "❓", color: "#6B7280", retry: false, message: "البيانات المطلوبة غير موجودة" },
  SERVER:     { code: "SERVER",     icon: "🔧", color: "#EF4444", retry: true,  message: "خطأ في سيرفر Football-Data — حاول لاحقاً" },
  PARSE:      { code: "PARSE",      icon: "⚠️", color: "#F59E0B", retry: true,  message: "خطأ في قراءة البيانات" },
  UNKNOWN:    { code: "UNKNOWN",    icon: "⚠️", color: "#F59E0B", retry: true,  message: "خطأ غير متوقع — حاول مرة أخرى" },
};

// ── Cache Config ──
export const CACHE_KEYS = {
  MATCHES:   "kora_matches",
  standings: (code) => `kora_standings_${code}`,
  scorers:   (code) => `kora_scorers_${code}`,
};
export const CACHE_TTL = {
  MATCHES:   60 * 1000,
  STANDINGS: 30 * 60 * 1000,
  SCORERS:   30 * 60 * 1000,
};
export const NEWS_CACHE_KEY = "kora_news";
export const NEWS_CACHE_TTL = 10 * 60 * 1000;

// ── Mock / Fallback Data ──
export const MOCK_LIVE = [
  { id: 901, league: "pl", leagueName: "البريميرليغ", status: "live", minute: 67,
    home: { id: null, name: "ليفربول", logo: "LIV", score: 2, color: "#C8102E" },
    away: { id: null, name: "مانشستر سيتي", logo: "MCI", score: 1, color: "#6CABDD" },
    events: [
      { type: "goal", team: "home", player: "صلاح", minute: 23 },
      { type: "goal", team: "away", player: "هالاند", minute: 45 },
      { type: "goal", team: "home", player: "نونيز", minute: 58 },
    ],
  },
  { id: 902, league: "ucl", leagueName: "دوري الأبطال", status: "live", minute: 34,
    home: { id: null, name: "ريال مدريد", logo: "RMA", score: 1, color: "#FEBE10" },
    away: { id: null, name: "بايرن ميونخ", logo: "BAY", score: 1, color: "#DC052D" },
    events: [
      { type: "goal", team: "home", player: "مبابي", minute: 12 },
      { type: "goal", team: "away", player: "كين", minute: 29 },
    ],
  },
];
export const MOCK_UPCOMING = [
  { id: 905, league: "pl", leagueName: "البريميرليغ", status: "upcoming", time: "21:00",
    home: { id: null, name: "آرسنال", logo: "ARS", color: "#EF0107" },
    away: { id: null, name: "تشيلسي", logo: "CHE", color: "#034694" },
  },
  { id: 906, league: "liga", leagueName: "لا ليغا", status: "upcoming", time: "22:00",
    home: { id: null, name: "برشلونة", logo: "FCB", color: "#A50044" },
    away: { id: null, name: "إشبيلية", logo: "SEV", color: "#F43333" },
  },
];
export const MOCK_FINISHED = [
  { id: 908, league: "pl", leagueName: "البريميرليغ", status: "finished",
    home: { id: null, name: "مانشستر يونايتد", logo: "MUN", score: 0, color: "#DA291C" },
    away: { id: null, name: "توتنهام", logo: "TOT", score: 3, color: "#132257" },
  },
];
export const MOCK_STANDINGS = [
  { pos: 1, team: "ليفربول",      teamId: null, played: 28, won: 21, draw: 5, lost: 2, gd: "+45", points: 68, logo: "LIV", color: "#C8102E" },
  { pos: 2, team: "آرسنال",       teamId: null, played: 28, won: 20, draw: 4, lost: 4, gd: "+38", points: 64, logo: "ARS", color: "#EF0107" },
  { pos: 3, team: "مانشستر سيتي", teamId: null, played: 28, won: 18, draw: 5, lost: 5, gd: "+30", points: 59, logo: "MCI", color: "#6CABDD" },
  { pos: 4, team: "تشيلسي",       teamId: null, played: 28, won: 16, draw: 6, lost: 6, gd: "+22", points: 54, logo: "CHE", color: "#034694" },
  { pos: 5, team: "أستون فيلا",   teamId: null, played: 28, won: 15, draw: 5, lost: 8, gd: "+15", points: 50, logo: "AVL", color: "#670E36" },
  { pos: 6, team: "نيوكاسل",      teamId: null, played: 28, won: 14, draw: 5, lost: 9, gd: "+12", points: 47, logo: "NEW", color: "#241F20" },
];
export const MOCK_SCORERS = [
  { pos: 1, name: "محمد صلاح",      team: "ليفربول",      teamId: null, goals: 22, assists: 12, logo: "LIV", color: "#C8102E" },
  { pos: 2, name: "إيرلينغ هالاند", team: "مانشستر سيتي", teamId: null, goals: 20, assists: 4,  logo: "MCI", color: "#6CABDD" },
  { pos: 3, name: "ألكسندر إيزاك",  team: "نيوكاسل",      teamId: null, goals: 17, assists: 5,  logo: "NEW", color: "#241F20" },
  { pos: 4, name: "كول بالمر",      team: "تشيلسي",       teamId: null, goals: 16, assists: 9,  logo: "CHE", color: "#034694" },
  { pos: 5, name: "بوكايو ساكا",   team: "آرسنال",       teamId: null, goals: 14, assists: 11, logo: "ARS", color: "#EF0107" },
];
export const STATIC_NEWS = [
  { id: 1, category: "عاجل", title: "رسمياً: صلاح يجدد عقده مع ليفربول حتى 2028",
    excerpt: "أعلن نادي ليفربول الإنجليزي رسمياً عن تجديد عقد نجمه المصري محمد صلاح.",
    image: "salah", imageUrl: null, time: "منذ 15 دقيقة", comments: 234, hot: true, url: null },
  { id: 2, category: "انتقالات", title: "ريال مدريد يقترب من ضم نجم جديد من البريميرليغ",
    excerpt: "تشير التقارير إلى أن ريال مدريد يقترب من إتمام صفقة جديدة.",
    image: "madrid", imageUrl: null, time: "منذ ساعة", comments: 187, hot: true, url: null },
  { id: 3, category: "دوري أبطال أوروبا", title: "قرعة دور الـ16 تسفر عن مواجهات نارية",
    excerpt: "أسفرت قرعة دور الـ16 عن مواجهات قوية أبرزها برشلونة ضد باريس.",
    image: "ucl", imageUrl: null, time: "منذ 3 ساعات", comments: 98, hot: false, url: null },
  { id: 4, category: "دوري روشن", title: "رونالدو يسجل هاتريك تاريخي ويقود النصر للفوز",
    excerpt: "سجل كريستيانو رونالدو ثلاثة أهداف رائعة قاد بها النصر للفوز.",
    image: "ronaldo", imageUrl: null, time: "منذ 5 ساعات", comments: 456, hot: false, url: null },
];
