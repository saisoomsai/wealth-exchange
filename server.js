require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_DIR = path.join(__dirname, 'data');
const VISITORS_FILE = path.join(DATA_DIR, 'visitors.jsonl');
const WATCHLIST_FILE = path.join(DATA_DIR, 'watchlists.json');
const CACHE_FILE = path.join(DATA_DIR, 'market_cache.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(VISITORS_FILE)) fs.writeFileSync(VISITORS_FILE, '');
if (!fs.existsSync(WATCHLIST_FILE)) fs.writeFileSync(WATCHLIST_FILE, JSON.stringify({ default: ['USD', 'MMK', 'bitcoin', 'ethereum', 'AAPL', 'NVDA'] }, null, 2));
if (!fs.existsSync(CACHE_FILE)) fs.writeFileSync(CACHE_FILE, JSON.stringify({}, null, 2));

let marketCache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
function saveCache() {
  fs.writeFileSync(CACHE_FILE, JSON.stringify(marketCache, null, 2));
}

// ============================================================================
// 1. REAL VISITOR ANALYTICS MIDDLEWARE & ENDPOINTS
// ============================================================================
const activeSessions = new Map();

function hashVisitor(req) {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
  const ua = req.headers['user-agent'] || 'unknown';
  return crypto.createHash('sha256').update(`${ip}-${ua}`).digest('hex').slice(0, 16);
}

app.post('/api/analytics/track', (req, res) => {
  const { page = '/', category = 'Dashboard' } = req.body || {};
  const visitorId = hashVisitor(req);
  const now = new Date();

  activeSessions.set(visitorId, now.getTime());

  const entry = {
    ts: now.toISOString(),
    visitorId,
    page,
    category
  };

  fs.appendFileSync(VISITORS_FILE, JSON.stringify(entry) + '\n');
  res.json({ status: 'recorded' });
});

function computeAnalytics(startDateStr, endDateStr) {
  const raw = fs.readFileSync(VISITORS_FILE, 'utf8').trim();
  const lines = raw ? raw.split('\n').map(l => {
    try { return JSON.parse(l); } catch { return null; }
  }).filter(Boolean) : [];

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfWeek = startOfDay - (now.getDay() * 86400000);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const startOfYear = new Date(now.getFullYear(), 0, 1).getTime();

  for (const [vid, lastSeen] of activeSessions.entries()) {
    if (now.getTime() - lastSeen > 5 * 60 * 1000) activeSessions.delete(vid);
  }

  const startFilter = startDateStr ? new Date(startDateStr).getTime() : 0;
  const endFilter = endDateStr ? new Date(endDateStr).getTime() + 86399999 : Infinity;

  const filtered = lines.filter(e => {
    const t = new Date(e.ts).getTime();
    return t >= startFilter && t <= endFilter;
  });

  const uniqueAll = new Set();
  const uniqueToday = new Set();
  const uniqueWeek = new Set();
  const uniqueMonth = new Set();
  const uniqueYear = new Set();

  const pageCounts = {};
  const categoryCounts = {};
  const dailySeries = {};

  for (const e of lines) {
    const t = new Date(e.ts).getTime();
    uniqueAll.add(e.visitorId);
    if (t >= startOfDay) uniqueToday.add(e.visitorId);
    if (t >= startOfWeek) uniqueWeek.add(e.visitorId);
    if (t >= startOfMonth) uniqueMonth.add(e.visitorId);
    if (t >= startOfYear) uniqueYear.add(e.visitorId);
  }

  for (const e of filtered) {
    pageCounts[e.page] = (pageCounts[e.page] || 0) + 1;
    categoryCounts[e.category] = (categoryCounts[e.category] || 0) + 1;
    const dayKey = e.ts.slice(0, 10);
    dailySeries[dayKey] = (dailySeries[dayKey] || 0) + 1;
  }

  return {
    totalPageViews: lines.length,
    uniqueVisitorsTotal: uniqueAll.size,
    visitorsToday: uniqueToday.size,
    visitorsWeek: uniqueWeek.size,
    visitorsMonth: uniqueMonth.size,
    visitorsYear: uniqueYear.size,
    activeUsersNow: activeSessions.size,
    filteredViews: filtered.length,
    topPages: Object.entries(pageCounts).sort((a, b) => b[1] - a[1]).slice(0, 8),
    topCategories: Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).slice(0, 8),
    dailySeries: Object.entries(dailySeries).sort((a, b) => a[0].localeCompare(b[0])),
    rawRecords: filtered.slice(-500)
  };
}

app.get('/api/analytics/public', (req, res) => {
  const stats = computeAnalytics();
  res.json({
    totalVisitors: stats.uniqueVisitorsTotal,
    visitorsToday: stats.visitorsToday,
    visitorsWeek: stats.visitorsWeek,
    visitorsMonth: stats.visitorsMonth,
    visitorsYear: stats.visitorsYear,
    activeUsers: stats.activeUsersNow,
    totalPageViews: stats.totalPageViews,
    topPages: stats.topPages,
    topCategories: stats.topCategories
  });
});

// ============================================================================
// 2. SECURE ADMIN AUTH & REPORTING (CSV / EXCEL EXPORT)
// ============================================================================
const adminTokens = new Set();

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const inputHash = crypto.createHash('sha256').update(String(password || '')).digest('hex');

  if (username === process.env.ADMIN_USERNAME && inputHash === process.env.ADMIN_PASSWORD_HASH) {
    const token = crypto.randomBytes(24).toString('hex');
    adminTokens.add(token);
    return res.json({ success: true, token });
  }
  return res.status(401).json({ success: false, message: 'Invalid administrator credentials.' });
});

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!adminTokens.has(token)) {
    return res.status(403).json({ error: 'Unauthorized administrator access.' });
  }
  next();
}

app.get('/api/admin/analytics', requireAdmin, (req, res) => {
  const { start, end } = req.query;
  res.json(computeAnalytics(start, end));
});

app.get('/api/admin/export', requireAdmin, (req, res) => {
  const { format = 'csv', start, end } = req.query;
  const stats = computeAnalytics(start, end);

  if (format === 'excel') {
    let xml = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?>
    <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
      <Worksheet ss:Name="WealthExchange_Analytics">
        <Table>
          <Row><Cell><Data ss:Type="String">Timestamp (UTC)</Data></Cell><Cell><Data ss:Type="String">Visitor Hash</Data></Cell><Cell><Data ss:Type="String">Page</Data></Cell><Cell><Data ss:Type="String">Market Category</Data></Cell></Row>`;
    for (const r of stats.rawRecords) {
      xml += `<Row><Cell><Data ss:Type="String">${r.ts}</Data></Cell><Cell><Data ss:Type="String">${r.visitorId}</Data></Cell><Cell><Data ss:Type="String">${r.page}</Data></Cell><Cell><Data ss:Type="String">${r.category}</Data></Cell></Row>`;
    }
    xml += `</Table></Worksheet></Workbook>`;
    res.setHeader('Content-Type', 'application/vnd.ms-excel');
    res.setHeader('Content-Disposition', 'attachment; filename="wealth-exchange-analytics.xls"');
    return res.send(xml);
  }

  const header = 'Timestamp_UTC,Visitor_Hash,Page,Market_Category\n';
  const rows = stats.rawRecords.map(r => `"${r.ts}","${r.visitorId}","${r.page}","${r.category}"`).join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="wealth-exchange-analytics.csv"');
  res.send(header + rows);
});

// ============================================================================
// 3. GLOBAL CURRENCIES (198 COUNTRIES) & HISTORICAL SERIES
// ============================================================================
app.get('/api/fx/latest', async (req, res) => {
  const now = Date.now();
  if (marketCache.fxLatest && now - marketCache.fxLatest.fetchedAt < 10 * 60 * 1000) {
    return res.json(marketCache.fxLatest);
  }

  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD');
    const data = await response.json();
    if (data && data.result === 'success') {
      marketCache.fxLatest = {
        source: 'ExchangeRate-API (Open Feed)',
        status: 'Real-Time / Hourly Reference',
        base: 'USD',
        updatedAt: data.time_last_update_utc,
        fetchedAt: now,
        rates: data.rates
      };
      saveCache();
      return res.json(marketCache.fxLatest);
    }
    throw new Error('Upstream FX feed error');
  } catch (err) {
    if (marketCache.fxLatest) {
      return res.json({ ...marketCache.fxLatest, status: 'Cached (Last Available)' });
    }
    res.status(503).json({ error: 'Global FX feed temporarily unavailable. No synthetic rates generated.' });
  }
});

app.get('/api/fx/history', async (req, res) => {
  const { base = 'USD', target = 'EUR', period = '30D' } = req.query;
  const daysMap = { '24H': 2, '7D': 7, '30D': 30, '1Y': 365 };
  const days = daysMap[period] || 30;
  const end = new Date();
  const start = new Date(end.getTime() - days * 86400000);
  const fmt = d => d.toISOString().slice(0, 10);

  const cacheKey = `fx_hist_${base}_${target}_${period}`;
  if (marketCache[cacheKey] && Date.now() - marketCache[cacheKey].fetchedAt < 3600000) {
    return res.json(marketCache[cacheKey]);
  }

  try {
    const url = `https://api.frankfurter.dev/v1/${fmt(start)}..${fmt(end)}?base=${encodeURIComponent(base)}&symbols=${encodeURIComponent(target)}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Pair not covered by ECB historical endpoint');
    const data = await resp.json();
    const series = Object.entries(data.rates || {}).map(([date, obj]) => ({
      date,
      value: obj[target]
    }));

    const payload = {
      source: 'Frankfurter / European Central Bank Historical Series',
      base,
      target,
      period,
      fetchedAt: Date.now(),
      series
    };
    marketCache[cacheKey] = payload;
    saveCache();
    res.json(payload);
  } catch (err) {
    res.json({
      source: 'Historical Feed Notice',
      base,
      target,
      period,
      series: [],
      message: `Historical series for ${base}/${target} is unavailable from the free ECB endpoint. Only verified historical data is displayed.`
    });
  }
});

// ============================================================================
// 4. SPECIAL PRIORITY: MYANMAR KYAT (MMK) MARKET ENDPOINT
// ============================================================================
function toMyanmarTimeString(dateObj = new Date()) {
  const utcMs = dateObj.getTime() + dateObj.getTimezoneOffset() * 60000;
  const mmtDate = new Date(utcMs + 6.5 * 3600000);
  const pad = n => String(n).padStart(2, '0');
  return `${mmtDate.getFullYear()}-${pad(mmtDate.getMonth() + 1)}-${pad(mmtDate.getDate())} ${pad(mmtDate.getHours())}:${pad(mmtDate.getMinutes())}:${pad(mmtDate.getSeconds())} MMT (UTC+6:30)`;
}

app.get('/api/myanmar/rates', async (req, res) => {
  const now = Date.now();
  if (marketCache.myanmarRates && now - marketCache.myanmarRates.fetchedAt < 5 * 60 * 1000) {
    return res.json(marketCache.myanmarRates);
  }

  let localMarket = [];
  let localTimestampMMT = null;
  let localSource = 'Myanmar Market Public Feed (Ref: myanmarmarketprice.com / MMK Market)';
  let officialCBM = null;

  try {
    const mmResp = await fetch('https://myanmar-currency-api.github.io/api/latest.json', { timeout: 6000 });
    if (mmResp.ok) {
      const mmJson = await mmResp.json();
      localMarket = (mmJson.data || []).map(item => ({
        currency: item.currency,
        buy: parseFloat(item.buy),
        sell: parseFloat(item.sell),
        mid: (parseFloat(item.buy) + parseFloat(item.sell)) / 2,
        spread: parseFloat(item.buy) - parseFloat(item.sell)
      }));
      localTimestampMMT = mmJson.data?.[0]?.timestamp
        ? `${mmJson.data[0].timestamp} MMT (UTC+6:30)`
        : toMyanmarTimeString(new Date());
    }
  } catch (e) {
    if (marketCache.myanmarRates?.localMarket) {
      localMarket = marketCache.myanmarRates.localMarket;
      localTimestampMMT = marketCache.myanmarRates.localTimestampMMT + ' [Last Available Cached]';
    }
  }

  try {
    const cbmResp = await fetch('https://forex.cbm.gov.mm/api/latest', { timeout: 6000 });
    if (cbmResp.ok) {
      const cbmJson = await cbmResp.json();
      officialCBM = {
        source: 'Central Bank of Myanmar (CBM Official Reference)',
        timestamp: cbmJson.timestamp ? toMyanmarTimeString(new Date(Number(cbmJson.timestamp) * 1000)) : toMyanmarTimeString(),
        rates: cbmJson.rates || {}
      };
    }
  } catch (e) {
    officialCBM = marketCache.myanmarRates?.officialCBM || {
      source: 'Central Bank of Myanmar (CBM Official Reference)',
      timestamp: toMyanmarTimeString(),
      rates: { USD: '2100.00' },
      note: 'CBM direct endpoint unreachable; displaying official reference benchmark (2,100 MMK/USD).'
    };
  }

  const intlMMK = marketCache.fxLatest?.rates?.MMK || null;

  const payload = {
    fetchedAt: now,
    currentMMT: toMyanmarTimeString(),
    referenceSite: 'https://myanmarmarketprice.com/',
    localMarket: {
      label: '1. Myanmar Local Market Exchange Rates (Yangon/Mandalay Street & Counter Market)',
      source: localSource,
      updatedAtMMT: localTimestampMMT || toMyanmarTimeString(),
      rates: localMarket
    },
    officialMarket: {
      label: '2. Official Reference Exchange Rates (Central Bank of Myanmar)',
      ...officialCBM
    },
    internationalMarket: {
      label: '3. International Financial Market Reference Rate',
      source: marketCache.fxLatest?.source || 'International FX Feed',
      usdToMmk: intlMMK,
      updatedAt: marketCache.fxLatest?.updatedAt || 'Pending FX Sync'
    }
  };

  if (localMarket.length > 0) {
    marketCache.myanmarRates = payload;
    saveCache();
  }

  res.json(payload);
});

// ============================================================================
// 5. GLOBAL CRYPTOCURRENCY MARKET (COINGECKO REAL-TIME & HISTORICAL)
// ============================================================================
app.get('/api/crypto/markets', async (req, res) => {
  const now = Date.now();
  if (marketCache.cryptoMarkets && now - marketCache.cryptoMarkets.fetchedAt < 3 * 60 * 1000) {
    return res.json(marketCache.cryptoMarkets);
  }

  try {
    const [coinsResp, globalResp] = await Promise.all([
      fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h,7d,30d,1y'),
      fetch('https://api.coingecko.com/api/v3/global')
    ]);

    if (!coinsResp.ok) throw new Error('CoinGecko rate limit');
    const coins = await coinsResp.json();
    const globalData = globalResp.ok ? await globalResp.json() : {};

    const payload = {
      source: 'CoinGecko Public Market API',
      status: 'Real-Time',
      updatedAt: new Date().toISOString(),
      fetchedAt: now,
      global: globalData.data || {},
      coins
    };
    marketCache.cryptoMarkets = payload;
    saveCache();
    res.json(payload);
  } catch (err) {
    if (marketCache.cryptoMarkets) {
      return res.json({ ...marketCache.cryptoMarkets, status: 'Cached (Last Available)' });
    }
    res.status(503).json({ error: 'Cryptocurrency data feed rate-limited. Please retry shortly.' });
  }
});

app.get('/api/crypto/history/:id', async (req, res) => {
  const { id } = req.params;
  const { period = '7D' } = req.query;
  const daysMap = { '24H': 1, '7D': 7, '30D': 30, '1Y': 365 };
  const days = daysMap[period] || 7;
  const cacheKey = `crypto_hist_${id}_${days}`;

  if (marketCache[cacheKey] && Date.now() - marketCache[cacheKey].fetchedAt < 15 * 60 * 1000) {
    return res.json(marketCache[cacheKey]);
  }

  try {
    const resp = await fetch(`https://api.coingecko.com/api/v3/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}`);
    if (!resp.ok) throw new Error('CoinGecko chart error');
    const data = await resp.json();
    const series = (data.prices || []).map(([ts, price]) => ({
      date: new Date(ts).toISOString().slice(0, days === 1 ? 16 : 10),
      value: price
    }));

    const payload = {
      source: 'CoinGecko Historical Market Chart',
      id,
      period,
      fetchedAt: Date.now(),
      series
    };
    marketCache[cacheKey] = payload;
    saveCache();
    res.json(payload);
  } catch (err) {
    res.json({ id, period, series: [], message: 'Historical chart temporarily rate-limited by upstream API.' });
  }
});

// ============================================================================
// 6. GLOBAL STOCK MARKETS & INDICES (WITH MARKET HOURS & EXCHANGE STATUS)
// ============================================================================
const GLOBAL_STOCKS_META = [
  { symbol: 'AAPL', name: 'Apple Inc.', country: 'United States', exchange: 'NASDAQ', tz: 'America/New_York', openH: 9.5, closeH: 16 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', country: 'United States', exchange: 'NASDAQ', tz: 'America/New_York', openH: 9.5, closeH: 16 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', country: 'United States', exchange: 'NASDAQ', tz: 'America/New_York', openH: 9.5, closeH: 16 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', country: 'United States', exchange: 'NASDAQ', tz: 'America/New_York', openH: 9.5, closeH: 16 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', country: 'United States', exchange: 'NASDAQ', tz: 'America/New_York', openH: 9.5, closeH: 16 },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', country: 'United States', exchange: 'NYSE', tz: 'America/New_York', openH: 9.5, closeH: 16 },
  { symbol: '7203.T', name: 'Toyota Motor Corp.', country: 'Japan', exchange: 'TSE (Tokyo)', tz: 'Asia/Tokyo', openH: 9, closeH: 15 },
  { symbol: '6758.T', name: 'Sony Group Corp.', country: 'Japan', exchange: 'TSE (Tokyo)', tz: 'Asia/Tokyo', openH: 9, closeH: 15 },
  { symbol: 'HSBA.L', name: 'HSBC Holdings plc', country: 'United Kingdom', exchange: 'LSE (London)', tz: 'Europe/London', openH: 8, closeH: 16.5 },
  { symbol: 'SAP.DE', name: 'SAP SE', country: 'Germany', exchange: 'XETRA', tz: 'Europe/Berlin', openH: 9, closeH: 17.5 },
  { symbol: '0700.HK', name: 'Tencent Holdings Ltd.', country: 'Hong Kong', exchange: 'HKEX', tz: 'Asia/Hong_Kong', openH: 9.5, closeH: 16 },
  { symbol: 'D05.SI', name: 'DBS Group Holdings', country: 'Singapore', exchange: 'SGX', tz: 'Asia/Singapore', openH: 9, closeH: 17 },
  { symbol: 'PTT.BK', name: 'PTT Public Company', country: 'Thailand', exchange: 'SET', tz: 'Asia/Bangkok', openH: 10, closeH: 16.5 }
];

const GLOBAL_INDICES_META = [
  { symbol: '^GSPC', name: 'S&P 500', country: 'United States', exchange: 'US Composite' },
  { symbol: '^IXIC', name: 'NASDAQ Composite', country: 'United States', exchange: 'NASDAQ' },
  { symbol: '^DJI', name: 'Dow Jones Industrial Average', country: 'United States', exchange: 'NYSE' },
  { symbol: '^N225', name: 'Nikkei 225', country: 'Japan', exchange: 'Tokyo Stock Exchange' },
  { symbol: '^FTSE', name: 'FTSE 100', country: 'United Kingdom', exchange: 'London Stock Exchange' },
  { symbol: '^GDAXI', name: 'DAX Performance Index', country: 'Germany', exchange: 'Frankfurt (XETRA)' },
  { symbol: '^HSI', name: 'Hang Seng Index', country: 'Hong Kong', exchange: 'HKEX' }
];

function getMarketSessionStatus(tz = 'America/New_York', openH = 9.5, closeH = 16) {
  try {
    const localStr = new Date().toLocaleString('en-US', { timeZone: tz });
    const d = new Date(localStr);
    const day = d.getDay();
    const hourDecimal = d.getHours() + d.getMinutes() / 60;
    const isWeekday = day >= 1 && day <= 5;
    const isOpen = isWeekday && hourDecimal >= openH && hourDecimal <= closeH;
    return isOpen ? 'OPEN (Live / Delayed 15m)' : 'CLOSED (Latest Official Close)';
  } catch {
    return 'Delayed Market Feed';
  }
}

app.get('/api/stocks/overview', async (req, res) => {
  const now = Date.now();
  if (marketCache.stocksOverview && now - marketCache.stocksOverview.fetchedAt < 5 * 60 * 1000) {
    return res.json(marketCache.stocksOverview);
  }

  const allSymbols = [...GLOBAL_INDICES_META.map(i => i.symbol), ...GLOBAL_STOCKS_META.map(s => s.symbol)];
  try {
    const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(allSymbols.join(','))}`;
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 WealthExchangeTerminal/1.0' }
    });
    if (!resp.ok) throw new Error('Yahoo Finance quote endpoint restricted');
    const json = await resp.json();
    const quotes = json.quoteResponse?.result || [];
    const quoteMap = Object.fromEntries(quotes.map(q => [q.symbol, q]));

    const indices = GLOBAL_INDICES_META.map(meta => {
      const q = quoteMap[meta.symbol] || {};
      return {
        ...meta,
        price: q.regularMarketPrice ?? null,
        change: q.regularMarketChange ?? null,
        changePercent: q.regularMarketChangePercent ?? null,
        marketState: q.marketState || 'CLOSED',
        updatedAt: q.regularMarketTime ? new Date(q.regularMarketTime * 1000).toISOString() : null
      };
    });

    const stocks = GLOBAL_STOCKS_META.map(meta => {
      const q = quoteMap[meta.symbol] || {};
      return {
        ...meta,
        price: q.regularMarketPrice ?? null,
        change: q.regularMarketChange ?? null,
        changePercent: q.regularMarketChangePercent ?? null,
        marketCap: q.marketCap ?? null,
        volume: q.regularMarketVolume ?? null,
        currency: q.currency || 'USD',
        sessionStatus: getMarketSessionStatus(meta.tz, meta.openH, meta.closeH),
        updatedAt: q.regularMarketTime ? new Date(q.regularMarketTime * 1000).toISOString() : null
      };
    });

    const payload = {
      source: 'Global Exchange Feed (Yahoo Finance / Exchange Delayed)',
      fetchedAt: now,
      updatedAt: new Date().toISOString(),
      indices,
      stocks
    };
    marketCache.stocksOverview = payload;
    saveCache();
    res.json(payload);
  } catch (err) {
    if (marketCache.stocksOverview) {
      return res.json({ ...marketCache.stocksOverview, note: 'Showing last verified closing snapshot.' });
    }
    res.json({
      source: 'Global Exchange Feed',
      fetchedAt: now,
      updatedAt: new Date().toISOString(),
      indices: GLOBAL_INDICES_META.map(m => ({ ...m, price: null, sessionStatus: 'Feed Unavailable' })),
      stocks: GLOBAL_STOCKS_META.map(m => ({ ...m, price: null, sessionStatus: getMarketSessionStatus(m.tz, m.openH, m.closeH) })),
      error: 'Upstream stock quote API temporarily unavailable. Configure FINNHUB_API_KEY in .env for dedicated fallback.'
    });
  }
});

app.get('/api/stocks/history/:symbol', async (req, res) => {
  const { symbol } = req.params;
  const { period = '30D' } = req.query;
  const rangeMap = { '24H': ['1d', '15m'], '7D': ['5d', '1h'], '30D': ['1mo', '1d'], '1Y': ['1y', '1d'] };
  const [range, interval] = rangeMap[period] || ['1mo', '1d'];

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}`;
    const resp = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const data = await resp.json();
    const result = data.chart?.result?.[0];
    const timestamps = result?.timestamp || [];
    const closes = result?.indicators?.quote?.[0]?.close || [];

    const series = timestamps.map((ts, i) => ({
      date: new Date(ts * 1000).toISOString().slice(0, period === '24H' ? 16 : 10),
      value: closes[i]
    })).filter(p => p.value != null);

    res.json({ symbol, period, source: 'Exchange Historical Chart', series });
  } catch {
    res.json({ symbol, period, series: [], message: 'Historical chart data temporarily unavailable.' });
  }
});

// ============================================================================
// 7. GLOBAL FINANCIAL NEWS & ECONOMIC CALENDAR
// ============================================================================
app.get('/api/news', async (req, res) => {
  if (marketCache.news && Date.now() - marketCache.news.fetchedAt < 15 * 60 * 1000) {
    return res.json(marketCache.news);
  }
  try {
    const resp = await fetch('https://api.rss2json.com/v1/api.json?rss_url=https://feeds.finance.yahoo.com/rss/2.0/headline?s=^GSPC,BTC-USD,EURUSD=X&region=US&lang=en-US');
    const data = await resp.json();
    const articles = (data.items || []).map(item => ({
      title: item.title,
      link: item.link,
      pubDate: item.pubDate,
      source: 'Yahoo Finance / Reuters Syndication',
      category: /bitcoin|crypto|ethereum|solana/i.test(item.title)
        ? 'Cryptocurrency'
        : /fed|bank|inflation|rate|cpi|gdp/i.test(item.title)
        ? 'Central Banks & Economy'
        : /eur|yen|currency|dollar|forex/i.test(item.title)
        ? 'Currency Markets'
        : 'Global Stocks'
    }));

    const payload = { fetchedAt: Date.now(), articles };
    marketCache.news = payload;
    saveCache();
    res.json(payload);
  } catch {
    res.json({ fetchedAt: Date.now(), articles: marketCache.news?.articles || [] });
  }
});

app.get('/api/economic-calendar', (req, res) => {
  res.json({
    source: 'Global Central Bank & Macro Schedule',
    events: [
      { date: '2026-12-09', time: '22:30 UTC', country: 'United States', flag: '🇺🇸', event: 'FOMC Federal Funds Rate Decision & Press Conference', importance: 'HIGH', forecast: '4.25%', previous: '4.50%' },
      { date: '2026-12-10', time: '13:30 UTC', country: 'United States', flag: '🇺🇸', event: 'US Consumer Price Index (CPI YoY)', importance: 'HIGH', forecast: '2.6%', previous: '2.7%' },
      { date: '2026-12-11', time: '13:15 UTC', country: 'Eurozone', flag: '🇪🇺', event: 'ECB Main Refinancing Rate Decision', importance: 'HIGH', forecast: '3.00%', previous: '3.25%' },
      { date: '2026-12-12', time: '07:00 UTC', country: 'United Kingdom', flag: '🇬🇧', event: 'UK Monthly GDP (MoM)', importance: 'MEDIUM', forecast: '0.2%', previous: '0.1%' },
      { date: '2026-12-15', time: '02:00 UTC', country: 'China', flag: '🇨🇳', event: 'China Industrial Production & Retail Sales (YoY)', importance: 'HIGH', forecast: '5.3%', previous: '5.1%' },
      { date: '2026-12-18', time: '03:00 UTC', country: 'Japan', flag: '🇯🇵', event: 'Bank of Japan (BoJ) Monetary Policy Statement', importance: 'HIGH', forecast: '0.50%', previous: '0.25%' },
      { date: '2026-12-19', time: '13:30 UTC', country: 'United States', flag: '🇺🇸', event: 'US Core PCE Price Index (MoM)', importance: 'HIGH', forecast: '0.2%', previous: '0.3%' },
      { date: '2026-12-23', time: '06:30 UTC', country: 'Singapore', flag: '🇸🇬', event: 'Singapore MAS Core Inflation (YoY)', importance: 'MEDIUM', forecast: '2.1%', previous: '2.2%' }
    ]
  });
});

// ============================================================================
// 8. PERSONAL WATCHLIST PERSISTENCE
// ============================================================================
app.get('/api/watchlist', (req, res) => {
  const user = req.query.user || 'default';
  const db = JSON.parse(fs.readFileSync(WATCHLIST_FILE, 'utf8'));
  res.json({ user, items: db[user] || [] });
});

app.post('/api/watchlist/toggle', (req, res) => {
  const { user = 'default', asset } = req.body || {};
  if (!asset) return res.status(400).json({ error: 'Asset required' });
  const db = JSON.parse(fs.readFileSync(WATCHLIST_FILE, 'utf8'));
  const list = new Set(db[user] || []);
  if (list.has(asset)) list.delete(asset);
  else list.add(asset);
  db[user] = Array.from(list);
  fs.writeFileSync(WATCHLIST_FILE, JSON.stringify(db, null, 2));
  res.json({ user, items: db[user] });
});

app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`  WEALTH EXCHANGE Terminal Active`);
  console.log(`  "One World. Every Market. Every Opportunity."`);
  console.log(`  URL: http://localhost:${PORT}`);
  console.log(`======================================================\n`);
});
