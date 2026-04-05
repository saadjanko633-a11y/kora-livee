// ══════════════════════════════════════════════════════════════
//  كورة لايف — Backend API Server
// ══════════════════════════════════════════════════════════════
//  يعمل كوسيط بين الفرونت والـ APIs الخارجية:
//    • يحمي مفاتيح الـ API (ما تتكشف في المتصفح أبداً)
//    • يحل مشكلة CORS نهائياً (بدون بروكسي خارجي)
//    • يخدم ملفات الفرونت في الإنتاج
//
//  التشغيل:
//    npm run server        → سيرفر فقط (port 3001)
//    npm run dev           → Vite + سيرفر معاً
// ══════════════════════════════════════════════════════════════

import express from "express";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

// ── تحميل .env ──
import dotenv from "dotenv";
dotenv.config();

const app  = express();
const PORT = process.env.PORT || 3001;

// ── المفاتيح (سيرفر فقط — لا تُرسل للمتصفح أبداً) ──
const FOOTBALL_API_KEY = process.env.FOOTBALL_API_KEY || "";
const NEWS_API_KEY     = process.env.NEWS_API_KEY     || "";
const NEWS_PROVIDER    = process.env.NEWS_PROVIDER    || "newsdata";

if (!FOOTBALL_API_KEY) console.warn("⚠️  FOOTBALL_API_KEY غير موجود في .env");
if (!NEWS_API_KEY)     console.warn("⚠️  NEWS_API_KEY غير موجود في .env");

// ── Rate limiting بسيط (في الذاكرة) ──
const rateLimiter = {
  requests: new Map(),
  limit: 60,          // طلب بالدقيقة
  window: 60 * 1000,  // دقيقة واحدة

  check(ip) {
    const now = Date.now();
    const record = this.requests.get(ip);

    if (!record || now - record.start > this.window) {
      this.requests.set(ip, { start: now, count: 1 });
      return true;
    }

    if (record.count >= this.limit) return false;
    record.count++;
    return true;
  },
};

// ── Middleware ──
app.use(express.json());

// Rate limiter
app.use("/api", (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  if (!rateLimiter.check(ip)) {
    return res.status(429).json({
      error: "تم تجاوز الحد المسموح من الطلبات — انتظر دقيقة",
    });
  }
  next();
});

// CORS headers (يسمح للفرونت بالوصول)
app.use("/api", (req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// ══════════════════════════════════════════════════════════════
//  PROXY HELPER — يمرر الطلب لـ API خارجي بأمان
// ══════════════════════════════════════════════════════════════
async function proxyRequest(externalUrl, headers, res) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const apiRes = await fetch(externalUrl, {
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const contentType = apiRes.headers.get("content-type") || "";
    const body = contentType.includes("json")
      ? await apiRes.json()
      : await apiRes.text();

    // تمرير كود الحالة + الاستجابة كما هي
    res.status(apiRes.status);
    if (typeof body === "string") {
      res.type("text/plain").send(body);
    } else {
      res.json(body);
    }
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === "AbortError") {
      return res.status(504).json({ error: "API timeout (15s)" });
    }
    console.error("Proxy error:", err.message);
    res.status(502).json({ error: "فشل الاتصال بالـ API الخارجي" });
  }
}

// ══════════════════════════════════════════════════════════════
//  FOOTBALL-DATA.ORG ROUTES
// ══════════════════════════════════════════════════════════════
const FOOTBALL_BASE = "https://api.football-data.org/v4";

// GET /api/matches?dateFrom=...&dateTo=...
app.get("/api/matches", (req, res) => {
  if (!FOOTBALL_API_KEY) {
    return res.status(500).json({ error: "FOOTBALL_API_KEY غير مُعدّ في السيرفر" });
  }

  const { dateFrom, dateTo } = req.query;
  let url = `${FOOTBALL_BASE}/matches`;
  const params = new URLSearchParams();
  if (dateFrom) params.set("dateFrom", dateFrom);
  if (dateTo)   params.set("dateTo", dateTo);
  if (params.toString()) url += `?${params}`;

  proxyRequest(url, { "X-Auth-Token": FOOTBALL_API_KEY }, res);
});

// GET /api/matches/:id — تفاصيل مباراة محددة
app.get("/api/matches/:id", (req, res) => {
  if (!FOOTBALL_API_KEY) {
    return res.status(500).json({ error: "FOOTBALL_API_KEY غير مُعدّ في السيرفر" });
  }

  const id = parseInt(req.params.id);
  if (!id) return res.status(400).json({ error: "معرّف المباراة غير صالح" });

  const url = `${FOOTBALL_BASE}/matches/${id}`;
  proxyRequest(url, { "X-Auth-Token": FOOTBALL_API_KEY }, res);
});

// GET /api/head2head/:id?limit=10 — المواجهات السابقة
app.get("/api/head2head/:id", (req, res) => {
  if (!FOOTBALL_API_KEY) {
    return res.status(500).json({ error: "FOOTBALL_API_KEY غير مُعدّ في السيرفر" });
  }

  const id = parseInt(req.params.id);
  if (!id) return res.status(400).json({ error: "معرّف المباراة غير صالح" });
  const limit = parseInt(req.query.limit) || 10;

  const url = `${FOOTBALL_BASE}/matches/${id}/head2head?limit=${limit}`;
  proxyRequest(url, { "X-Auth-Token": FOOTBALL_API_KEY }, res);
});

// GET /api/standings/:code
app.get("/api/standings/:code", (req, res) => {
  if (!FOOTBALL_API_KEY) {
    return res.status(500).json({ error: "FOOTBALL_API_KEY غير مُعدّ في السيرفر" });
  }

  const code = req.params.code.toUpperCase();
  const url = `${FOOTBALL_BASE}/competitions/${code}/standings`;
  proxyRequest(url, { "X-Auth-Token": FOOTBALL_API_KEY }, res);
});

// GET /api/scorers/:code?limit=5
app.get("/api/scorers/:code", (req, res) => {
  if (!FOOTBALL_API_KEY) {
    return res.status(500).json({ error: "FOOTBALL_API_KEY غير مُعدّ في السيرفر" });
  }

  const code  = req.params.code.toUpperCase();
  const limit = parseInt(req.query.limit) || 5;
  const url   = `${FOOTBALL_BASE}/competitions/${code}/scorers?limit=${limit}`;
  proxyRequest(url, { "X-Auth-Token": FOOTBALL_API_KEY }, res);
});

// ══════════════════════════════════════════════════════════════
//  TEAM ROUTES
// ══════════════════════════════════════════════════════════════

// GET /api/teams/:id — معلومات الفريق
app.get("/api/teams/:id", (req, res) => {
  if (!FOOTBALL_API_KEY) {
    return res.status(500).json({ error: "FOOTBALL_API_KEY غير مُعدّ في السيرفر" });
  }

  const id = parseInt(req.params.id);
  if (!id) return res.status(400).json({ error: "معرّف الفريق غير صالح" });

  const url = `${FOOTBALL_BASE}/teams/${id}`;
  proxyRequest(url, { "X-Auth-Token": FOOTBALL_API_KEY }, res);
});

// GET /api/teams/:id/matches?limit=10&status=FINISHED
app.get("/api/teams/:id/matches", (req, res) => {
  if (!FOOTBALL_API_KEY) {
    return res.status(500).json({ error: "FOOTBALL_API_KEY غير مُعدّ في السيرفر" });
  }

  const id = parseInt(req.params.id);
  if (!id) return res.status(400).json({ error: "معرّف الفريق غير صالح" });

  const limit  = parseInt(req.query.limit) || 15;
  const status = req.query.status || "";
  const params = new URLSearchParams();
  params.set("limit", limit);
  if (status) params.set("status", status);

  const url = `${FOOTBALL_BASE}/teams/${id}/matches?${params}`;
  proxyRequest(url, { "X-Auth-Token": FOOTBALL_API_KEY }, res);
});

// GET /api/competitions/:code/teams — فرق الدوري
app.get("/api/competitions/:code/teams", (req, res) => {
  if (!FOOTBALL_API_KEY) {
    return res.status(500).json({ error: "FOOTBALL_API_KEY غير مُعدّ في السيرفر" });
  }

  const code = req.params.code.toUpperCase();
  const url = `${FOOTBALL_BASE}/competitions/${code}/teams`;
  proxyRequest(url, { "X-Auth-Token": FOOTBALL_API_KEY }, res);
});

// ══════════════════════════════════════════════════════════════
//  SEARCH ROUTE — بحث موحد (فرق + لاعبين + مسابقات)
// ══════════════════════════════════════════════════════════════
// Football-Data.org ما عنده endpoint بحث مباشر
// نجلب فرق كل الدوريات المدعومة ونبحث فيهم server-side
// النتائج تُخزن في الذاكرة لتسريع البحث
// ──────────────────────────────────────────────────────────────
const searchCache = { teams: [], players: [], lastFetch: 0 };
const SEARCH_CACHE_TTL = 60 * 60 * 1000; // ساعة
const SUPPORTED_COMPS = ["PL", "PD", "BL1", "SA", "FL1", "CL"];

async function buildSearchIndex() {
  const now = Date.now();
  if (searchCache.teams.length > 0 && now - searchCache.lastFetch < SEARCH_CACHE_TTL) {
    return; // الكاش لسا طازج
  }

  console.log("🔍 Building search index...");
  const allTeams = [];
  const allPlayers = [];

  for (const comp of SUPPORTED_COMPS) {
    try {
      const res = await fetch(`${FOOTBALL_BASE}/competitions/${comp}/teams`, {
        headers: { "X-Auth-Token": FOOTBALL_API_KEY },
      });
      if (!res.ok) continue;
      const data = await res.json();

      for (const team of (data.teams || [])) {
        allTeams.push({
          id: team.id,
          name: team.name,
          shortName: team.shortName,
          tla: team.tla,
          crest: team.crest,
          area: team.area?.name || "",
          competition: comp,
        });

        for (const player of (team.squad || [])) {
          allPlayers.push({
            id: player.id,
            name: player.name,
            position: player.position,
            nationality: player.nationality,
            teamId: team.id,
            teamName: team.shortName || team.name,
            teamCrest: team.crest,
            teamTla: team.tla,
          });
        }
      }

      // Rate limit: انتظر 6 ثواني بين كل طلب (الباقة المجانية: 10/دقيقة)
      await new Promise(r => setTimeout(r, 6500));
    } catch (err) {
      console.warn(`⚠️ Search index failed for ${comp}:`, err.message);
    }
  }

  searchCache.teams = allTeams;
  searchCache.players = allPlayers;
  searchCache.lastFetch = now;
  console.log(`✅ Search index built: ${allTeams.length} teams, ${allPlayers.length} players`);
}

// GET /api/search?q=salah&type=all|teams|players
app.get("/api/search", async (req, res) => {
  if (!FOOTBALL_API_KEY) {
    return res.status(500).json({ error: "FOOTBALL_API_KEY غير مُعدّ في السيرفر" });
  }

  const query = (req.query.q || "").trim().toLowerCase();
  const type  = req.query.type || "all";

  if (!query || query.length < 2) {
    return res.json({ teams: [], players: [], leagues: [] });
  }

  // بناء الـ index لو ما كان جاهز
  await buildSearchIndex();

  const results = { teams: [], players: [], leagues: [] };

  // بحث في الفرق
  if (type === "all" || type === "teams") {
    results.teams = searchCache.teams
      .filter(t =>
        t.name?.toLowerCase().includes(query) ||
        t.shortName?.toLowerCase().includes(query) ||
        t.tla?.toLowerCase().includes(query)
      )
      .slice(0, 10);
  }

  // بحث في اللاعبين
  if (type === "all" || type === "players") {
    results.players = searchCache.players
      .filter(p => p.name?.toLowerCase().includes(query))
      .slice(0, 10);
  }

  // بحث في الدوريات
  if (type === "all" || type === "leagues") {
    const comps = [
      { code: "PL",  name: "Premier League", nameAr: "البريميرليغ", icon: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
      { code: "PD",  name: "La Liga",        nameAr: "لا ليغا",     icon: "🇪🇸" },
      { code: "BL1", name: "Bundesliga",      nameAr: "البوندسليغا", icon: "🇩🇪" },
      { code: "SA",  name: "Serie A",         nameAr: "الدوري الإيطالي", icon: "🇮🇹" },
      { code: "FL1", name: "Ligue 1",         nameAr: "الدوري الفرنسي",  icon: "🇫🇷" },
      { code: "CL",  name: "Champions League",nameAr: "دوري الأبطال",    icon: "🏆" },
    ];
    results.leagues = comps.filter(c =>
      c.name.toLowerCase().includes(query) ||
      c.nameAr.includes(query) ||
      c.code.toLowerCase().includes(query)
    );
  }

  res.json(results);
});

// ══════════════════════════════════════════════════════════════
//  NEWS ROUTES
// ══════════════════════════════════════════════════════════════
const NEWS_URLS = {
  newsdata:   `https://newsdata.io/api/1/latest?category=sports&language=ar,en&q=football OR soccer&size=10`,
  gnews:      `https://gnews.io/api/v4/search?q=football&lang=ar&max=10`,
  mediastack: `http://api.mediastack.com/v1/news?categories=sports&keywords=football,soccer&languages=ar,en&limit=10`,
};

function buildNewsUrl(provider, key) {
  const base = NEWS_URLS[provider];
  if (!base) return null;
  if (provider === "newsdata")   return `${base}&apikey=${key}`;
  if (provider === "gnews")      return `${base}&token=${key}`;
  if (provider === "mediastack") return `${base}&access_key=${key}`;
  return null;
}

// GET /api/news
app.get("/api/news", (req, res) => {
  if (!NEWS_API_KEY) {
    return res.status(500).json({ error: "NEWS_API_KEY غير مُعدّ في السيرفر" });
  }

  const url = buildNewsUrl(NEWS_PROVIDER, NEWS_API_KEY);
  if (!url) {
    return res.status(500).json({ error: `NEWS_PROVIDER غير صالح: ${NEWS_PROVIDER}` });
  }

  proxyRequest(url, {}, res);
});

// ══════════════════════════════════════════════════════════════
//  HEALTH CHECK
// ══════════════════════════════════════════════════════════════
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    football_api: FOOTBALL_API_KEY ? "configured" : "missing",
    news_api:     NEWS_API_KEY     ? "configured" : "missing",
    news_provider: NEWS_PROVIDER,
    uptime: Math.floor(process.uptime()) + "s",
  });
});

// ══════════════════════════════════════════════════════════════
//  STATIC FILES (الإنتاج فقط — Vite يخدمها في التطوير)
// ══════════════════════════════════════════════════════════════
const __dirname = dirname(fileURLToPath(import.meta.url));
const distPath  = join(__dirname, "..", "dist");

app.use(express.static(distPath));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  res.sendFile(join(distPath, "index.html"));
});

// ══════════════════════════════════════════════════════════════
//  START
// ══════════════════════════════════════════════════════════════
const LISTEN_PORT = process.env.PORT || 3001;
app.listen(LISTEN_PORT, "0.0.0.0", () => {
  console.log(`
╔══════════════════════════════════════════╗
║       ⚽  كورة لايف — API Server        ║
╠══════════════════════════════════════════╣
║  Port:     ${String(PORT).padEnd(29)}║
║  Football: ${(FOOTBALL_API_KEY ? "✅ مفتاح موجود" : "❌ مفتاح ناقص").padEnd(29)}║
║  News:     ${(NEWS_API_KEY ? "✅ مفتاح موجود" : "❌ مفتاح ناقص").padEnd(29)}║
║  Provider: ${NEWS_PROVIDER.padEnd(29)}║
╚══════════════════════════════════════════╝
  `);
});
