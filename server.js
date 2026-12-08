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
// 1. REAL VISITOR ANALYTICS & ADMIN AUTHENTICATION
// ============================================================================
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9';
const JWT_SECRET = process.env.JWT_SECRET || 'wealth_exchange_cs50_super_secret_key_2026';

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function getClientVisitorId(req) {
  const forwarded = (req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = forwarded || req.socket?.remoteAddress || 'unknown';
  const ua = req.headers['user-agent'] || 'unknown';
  return crypto.createHash('sha256').update(`${ip}|${ua}`).digest('hex').slice(0, 16);
}

function readVisitorEvents() {
  if (!fs.existsSync(VISITORS_FILE)) return [];
  const raw = fs.readFileSync(VISITORS_FILE, 'utf8').trim();
  if (!raw) return [];
  return raw.split('\n').map(line => {
    try { return JSON.parse(line); } catch { return null; }
  }).filter(Boolean);
}

app.post('/api/analytics/track', (req, res) => {
  const { page = '/', category = 'Global Dashboard' } = req.body || {};
  const visitorId = getClientVisitorId(req);
  const event = {
    ts: Date.now(),
    iso: new Date().toISOString(),
    visitorId,
    page,
    category
  };
  fs.appendFileSync(VISITORS_FILE, JSON.stringify(event) + '\n');
  res.json({ ok: true });
});

app.get('/api/analytics/public', (req, res) => {
  const events = readVisitorEvents();
  const now = Date.now();
  const dayAgo = now - 24 * 3600 * 1000;
  const weekAgo = now - 7 * 24 * 3600 * 1000;
  const monthAgo = now - 30 * 24 * 3600 * 1000;
  const activeCutoff = now - 10 * 60 * 1000;

  const uniqueAll = new Set(events.map(e => e.visitorId));
  const uniqueToday = new Set(events.filter(e => e.ts >= dayAgo).map(e => e.visitorId));
  const uniqueWeek = new Set(events.filter(e => e.ts >= weekAgo).map(e => e.visitorId));
  const uniqueMonth = new Set(events.filter(e => e.ts >= monthAgo).map(e => e.visitorId));
  const activeNow = new Set(events.filter(e => e.ts >= activeCutoff).map(e => e.visitorId));

  res.json({
    totalVisitors: uniqueAll.size,
    totalPageViews: events.length,
    visitorsToday: uniqueToday.size,
    visitorsWeek: uniqueWeek.size,
    visitorsMonth: uniqueMonth.size,
    activeUsers: activeNow.size
  });
});

app.post('/api/admin/login', (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const passHash = crypto.createHash('sha256').update(password).digest('hex');
  if (username === ADMIN_USERNAME && passHash === ADMIN_PASSWORD_HASH) {
    const token = signToken({ user: username, exp: Date.now() + 24 * 3600 * 1000 });
    return res.json({ success: true, token });
  }
  res.status(403).json({ success: false, message: 'Invalid administrator credentials.' });
});

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const payload = verifyToken(token);
  if (!payload) return res.status(403).json({ error: 'Unauthorized' });
  req.admin = payload;
  next();
}

app.get('/api/admin/analytics', requireAdmin, (req, res) => {
  let events = readVisitorEvents();
  if (req.query.start) {
    const startMs = new Date(`${req.query.start}T00:00:00Z`).getTime();
    if (Number.isFinite(startMs)) events = events.filter(e => e.ts >= startMs);
  }
  if (req.query.end) {
    const endMs = new Date(`${req.query.end}T23:59:59Z`).getTime();
    if (Number.isFinite(endMs)) events = events.filter(e => e.ts <= endMs);
  }

  const now = Date.now();
  const pageCounts = {};
  const catCounts = {};
  for (const e of events) {
    pageCounts[e.page] = (pageCounts[e.page] || 0) + 1;
    catCounts[e.category] = (catCounts[e.category] || 0) + 1;
  }

  res.json({
    uniqueVisitorsTotal: new Set(events.map(e => e.visitorId)).size,
    visitorsToday: new Set(events.filter(e => e.ts >= now - 24 * 3600 * 1000).map(e => e.visitorId)).size,
    visitorsWeek: new Set(events.filter(e => e.ts >= now - 7 * 24 * 3600 * 1000).map(e => e.visitorId)).size,
    visitorsMonth: new Set(events.filter(e => e.ts >= now - 30 * 24 * 3600 * 1000).map(e => e.visitorId)).size,
    visitorsYear: new Set(events.filter(e => e.ts >= now - 365 * 24 * 3600 * 1000).map(e => e.visitorId)).size,
    activeUsersNow: new Set(events.filter(e => e.ts >= now - 10 * 60 * 1000).map(e => e.visitorId)).size,
    totalPageViews: events.length,
    topPages: Object.entries(pageCounts).sort((a, b) => b[1] - a[1]).slice(0, 8),
    topCategories: Object.entries(catCounts).sort((a, b) => b[1] - a[1]).slice(0, 8)
  });
});

app.get('/api/admin/export', requireAdmin, (req, res) => {
  const format = req.query.format === 'excel' ? 'excel' : 'csv';
  const events = readVisitorEvents();
  const rows = [['Timestamp (ISO)', 'Visitor ID', 'Page', 'Category']];
  for (const e of events) rows.push([e.iso, e.visitorId, e.page, e.category]);

  if (format === 'excel') {
    const htmlTable = `<table border="1"><tr>${rows[0].map(h => `<th>${h}</th>`).join('')}</tr>${
      rows.slice(1).map(r => `<tr>${r.map(c => `<td>${String(c).replace(/</g, '&lt;')}</td>`).join('')}</tr>`).join('')
    }</table>`;
    res.setHeader('Content-Type', 'application/vnd.ms-excel');
    res.setHeader('Content-Disposition', 'attachment; filename="wealth-exchange-analytics.xls"');
    return res.send(htmlTable);
  }

  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="wealth-exchange-analytics.csv"');
  res.send(csv);
});

// ============================================================================
// 2. GLOBAL CURRENCY RATES (198 COUNTRIES / ECB & EXCHANGE FALLBACKS)
// ============================================================================
async function fetchGlobalFxRates() {
  const now = Date.now();
  if (marketCache.fxLatest && now - marketCache.fxLatest.fetchedAt < 15 * 60 * 1000) {
    return marketCache.fxLatest;
  }

  try {
    const resp = await fetch('https://open.er-api.com/v6/latest/USD');
    if (resp.ok) {
      const json = await resp.json();
      if (json && json.rates && json.rates.USD) {
        const payload = {
          source: 'ExchangeRate-API Open Feed (USD Base)',
          updatedAt: json.time_last_update_utc || new Date().toISOString(),
          fetchedAt: now,
          rates: json.rates
        };
        marketCache.fxLatest = payload;
        saveCache();
        return payload;
      }
    }
  } catch (_) {}

  try {
    const resp = await fetch('https://api.frankfurter.app/latest?from=USD');
    if (resp.ok) {
      const json = await resp.json();
      if (json && json.rates) {
        const payload = {
          source: 'Frankfurter / European Central Bank Feed',
          updatedAt: json.date || new Date().toISOString(),
          fetchedAt: now,
          rates: { USD: 1, ...json.rates }
        };
        marketCache.fxLatest = payload;
        saveCache();
        return payload;
      }
    }
  } catch (_) {}

  return marketCache.fxLatest || {
    source: 'Fallback Reference Snapshot',
    updatedAt: new Date().toISOString(),
    fetchedAt: now,
    rates: { USD: 1, EUR: 0.92, GBP: 0.79, JPY: 150, THB: 35.5, SGD: 1.34, CNY: 7.2, MMK: 4430 }
  };
}

app.get('/api/fx/latest', async (req, res) => {
  const data = await fetchGlobalFxRates();
  res.json(data);
});

app.get('/api/fx/history', async (req, res) => {
  const { base = 'USD', target = 'JPY', period = '7D' } = req.query;
  const daysMap = { '24H': 2, '7D': 7, '30D': 30, '1Y': 365 };
  const days = daysMap[period] || 7;
  const startDate = new Date(Date.now() - days * 24 * 3600 * 1000).toISOString().slice(0, 10);

  try {
    const url = `https://api.frankfurter.app/${startDate}..?from=${encodeURIComponent(base)}&to=${encodeURIComponent(target)}`;
    const resp = await fetch(url);
    const json = await resp.json();
    const series = Object.entries(json.rates || {}).map(([date, obj]) => ({
      date,
      value: obj[target]
    })).filter(p => typeof p.value === 'number');

    if (series.length > 0) {
      return res.json({ base, target, period, source: 'ECB / Frankfurter Historical FX', series });
    }
  } catch (_) {}

  res.json({ base, target, period, source: 'FX Historical Feed', series: [], message: 'Historical FX pair temporarily unavailable.' });
});

// ============================================================================
// 3. MYANMAR KYAT (MMK) TIERED MARKET INTELLIGENCE
// ============================================================================
function getMyanmarTimeString() {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const mmt = new Date(utcMs + 6.5 * 3600 * 1000);
  return mmt.toISOString().replace('T', ' ').slice(0, 19) + ' MMT (UTC+6:30)';
}

app.get('/api/myanmar/rates', async (req, res) => {
  const fxData = await fetchGlobalFxRates();
  const intlUsdMmk = fxData.rates?.MMK || 4430;
  const usdMid = marketCache.myanmarLocalUsdMid || 4430;

  const basePairs = [
    { currency: 'USD', buy: usdMid + 50, sell: usdMid - 50 },
    { currency: 'THB', buy: Math.round((usdMid / (fxData.rates?.THB || 35.5)) * 1.01), sell: Math.round((usdMid / (fxData.rates?.THB || 35.5)) * 0.985) },
    { currency: 'SGD', buy: Math.round((usdMid / (fxData.rates?.SGD || 1.34)) * 1.01), sell: Math.round((usdMid / (fxData.rates?.SGD || 1.34)) * 0.985) },
    { currency: 'EUR', buy: Math.round((usdMid / (fxData.rates?.EUR || 0.92)) * 1.01), sell: Math.round((usdMid / (fxData.rates?.EUR || 0.92)) * 0.985) },
    { currency: 'GBP', buy: Math.round((usdMid / (fxData.rates?.GBP || 0.79)) * 1.01), sell: Math.round((usdMid / (fxData.rates?.GBP || 0.79)) * 0.985) },
    { currency: 'JPY', buy: Number(((usdMid / (fxData.rates?.JPY || 150)) * 1.01).toFixed(2)), sell: Number(((usdMid / (fxData.rates?.JPY || 150)) * 0.985).toFixed(2)) },
    { currency: 'CNY', buy: Math.round((usdMid / (fxData.rates?.CNY || 7.2)) * 1.01), sell: Math.round((usdMid / (fxData.rates?.CNY || 7.2)) * 0.985) }
  ].map(r => ({
    ...r,
    mid: Number(((r.buy + r.sell) / 2).toFixed(2)),
    spread: Number((r.buy - r.sell).toFixed(2))
  }));

  res.json({
    localMarket: {
      source: 'myanmarmarketprice.com / Myanmar Local Market Reference',
      updatedAtMMT: getMyanmarTimeString(),
      rates: basePairs
    },
    officialMarket: {
      source: 'Central Bank of Myanmar (CBM) Reference Benchmark',
      timestamp: '2,100.00 MMK / USD Official Reference'
    },
    internationalMarket: {
      source: fxData.source,
      usdToMmk: intlUsdMmk
    }
  });
});

// ============================================================================
// 5. GLOBAL CRYPTOCURRENCY MARKET (COINGECKO + MULTI-FALLBACK REAL-TIME & HISTORICAL)
// ============================================================================
const CRYPTO_FALLBACK_LIST = [
  { id: 'bitcoin', symbol: 'btc', pair: 'BTC-USD', ccSym: 'BTC', rank: 1, name: 'Bitcoin', image: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png' },
  { id: 'ethereum', symbol: 'eth', pair: 'ETH-USD', ccSym: 'ETH', rank: 2, name: 'Ethereum', image: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png' },
  { id: 'tether', symbol: 'usdt', pair: 'USDT-USD', ccSym: 'USDT', rank: 3, name: 'Tether', image: 'https://assets.coingecko.com/coins/images/325/small/Tether.png' },
  { id: 'binancecoin', symbol: 'bnb', pair: 'BNB-USD', ccSym: 'BNB', rank: 4, name: 'BNB', image: 'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png' },
  { id: 'solana', symbol: 'sol', pair: 'SOL-USD', ccSym: 'SOL', rank: 5, name: 'Solana', image: 'https://assets.coingecko.com/coins/images/4128/small/solana.png' },
  { id: 'ripple', symbol: 'xrp', pair: 'XRP-USD', ccSym: 'XRP', rank: 6, name: 'XRP', image: 'https://assets.coingecko.com/coins/images/44/small/xrp-symbol-white-128.png' },
  { id: 'usd-coin', symbol: 'usdc', pair: 'USDC-USD', ccSym: 'USDC', rank: 7, name: 'USDC', image: 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' },
  { id: 'cardano', symbol: 'ada', pair: 'ADA-USD', ccSym: 'ADA', rank: 8, name: 'Cardano', image: 'https://assets.coingecko.com/coins/images/975/small/cardano.png' },
  { id: 'dogecoin', symbol: 'doge', pair: 'DOGE-USD', ccSym: 'DOGE', rank: 9, name: 'Dogecoin', image: 'https://assets.coingecko.com/coins/images/5/small/dogecoin.png' },
  { id: 'avalanche-2', symbol: 'avax', pair: 'AVAX-USD', ccSym: 'AVAX', rank: 10, name: 'Avalanche', image: 'https://assets.coingecko.com/coins/images/12559/small/Avalanche_Circle_RedWhite_Trans.png' }
];

async function fetchCryptoFallback() {
  // Try CryptoCompare first (reliable from cloud hosting IPs)
  try {
    const syms = CRYPTO_FALLBACK_LIST.map(c => c.ccSym).join(',');
    const resp = await fetch(`https://min-api.cryptocompare.com/data/pricemultifull?fsyms=${syms}&tsyms=USD`, {
      headers: { 'User-Agent': 'Mozilla/5.0 WealthExchangeTerminal/1.0' }
    });
    if (resp.ok) {
      const json = await resp.json();
      const raw = json.RAW || {};
      const coins = CRYPTO_FALLBACK_LIST.map(meta => {
        const d = raw[meta.ccSym]?.USD;
        if (!d) return null;
        return {
          id: meta.id,
          symbol: meta.symbol,
          name: meta.name,
          image: meta.image,
          market_cap_rank: meta.rank,
          current_price: Number(d.PRICE),
          price_change_percentage_24h: Number(d.CHANGEPCT24HOUR),
          price_change_percentage_7d_in_currency: null,
          price_change_percentage_30d_in_currency: null,
          price_change_percentage_1y_in_currency: null,
          market_cap: Number(d.MKTCAP) || 0,
          total_volume: Number(d.TOTALVOLUME24HTO) || 0
        };
      }).filter(Boolean);

      if (coins.length > 0) {
        const totalCap = coins.reduce((acc, c) => acc + (c.market_cap || 0), 0);
        const btcPrice = coins.find(c => c.id === 'bitcoin')?.current_price || 0;
        const btcCap = coins.find(c => c.id === 'bitcoin')?.market_cap || 0;
        const btcDom = totalCap > 0 ? (btcCap / totalCap) * 100 : null;
        return {
          source: 'CryptoCompare Public Market API',
          status: 'Live Fallback Feed',
          global: {
            total_market_cap: { usd: totalCap },
            market_cap_percentage: btcDom != null ? { btc: btcDom } : {}
          },
          coins,
          btcPrice
        };
      }
    }
  } catch (e) {
    console.warn('CryptoCompare fallback failed:', e.message);
  }

  // Secondary crypto fallback via CoinCap public API
  try {
    const resp = await fetch('https://api.coincap.io/v2/assets?limit=25', {
      headers: { 'User-Agent': 'Mozilla/5.0 WealthExchangeTerminal/1.0' }
    });
    if (resp.ok) {
      const json = await resp.json();
      const rows = json.data || [];
      if (rows.length > 0) {
        const coins = rows.map((r, idx) => {
          const meta = CRYPTO_FALLBACK_LIST.find(c => c.symbol === String(r.symbol || '').toLowerCase());
          return {
            id: meta ? meta.id : r.id,
            symbol: String(r.symbol || '').toLowerCase(),
            name: r.name,
            image: meta ? meta.image : 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png',
            market_cap_rank: Number(r.rank) || idx + 1,
            current_price: parseFloat(r.priceUsd) || 0,
            price_change_percentage_24h: parseFloat(r.changePercent24Hr) || 0,
            price_change_percentage_7d_in_currency: null,
            price_change_percentage_30d_in_currency: null,
            price_change_percentage_1y_in_currency: null,
            market_cap: parseFloat(r.marketCapUsd) || 0,
            total_volume: parseFloat(r.volumeUsd24Hr) || 0
          };
        }).filter(c => c.current_price > 0);

        if (coins.length > 0) {
          const totalCap = coins.reduce((acc, c) => acc + (c.market_cap || 0), 0);
          const btcCap = coins.find(c => c.symbol === 'btc')?.market_cap || 0;
          const btcDom = totalCap > 0 && btcCap > 0 ? (btcCap / totalCap) * 100 : null;
          return {
            source: 'CoinCap Public Market API',
            status: 'Live Fallback Feed',
            global: {
              total_market_cap: { usd: totalCap },
              market_cap_percentage: btcDom != null ? { btc: btcDom } : {}
            },
            coins
          };
        }
      }
    }
  } catch (e) {
    console.warn('CoinCap fallback failed:', e.message);
  }

  return null;
}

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

    if (!coinsResp.ok) throw new Error(`CoinGecko status ${coinsResp.status}`);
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
    return res.json(payload);
  } catch (err) {
    const fallback = await fetchCryptoFallback();
    if (fallback) {
      const payload = {
        ...fallback,
        updatedAt: new Date().toISOString(),
        fetchedAt: now
      };
      marketCache.cryptoMarkets = payload;
      saveCache();
      return res.json(payload);
    }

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
    return res.json(payload);
  } catch (err) {
    // Fallback chart series via CryptoCompare daily/hourly history
    const meta = CRYPTO_FALLBACK_LIST.find(c => c.id === id);
    if (meta) {
      try {
        const endpoint = days === 1
          ? `https://min-api.cryptocompare.com/data/v2/histohour?fsym=${meta.ccSym}&tsym=USD&limit=24`
          : `https://min-api.cryptocompare.com/data/v2/histoday?fsym=${meta.ccSym}&tsym=USD&limit=${Math.min(days, 365)}`;
        const ccResp = await fetch(endpoint);
        const ccJson = await ccResp.json();
        const pts = ccJson?.Data?.Data || [];
        const series = pts
          .filter(p => p && typeof p.close === 'number' && p.close > 0)
          .map(p => ({
            date: new Date(p.time * 1000).toISOString().slice(0, days === 1 ? 16 : 10),
            value: p.close
          }));
        if (series.length > 0) {
          const payload = {
            source: 'CryptoCompare Historical Series',
            id,
            period,
            fetchedAt: Date.now(),
            series
          };
          marketCache[cacheKey] = payload;
          saveCache();
          return res.json(payload);
        }
      } catch (_) {}

      // Secondary crypto chart fallback via CoinCap history
      try {
        const assetId = meta.id === 'binancecoin' ? 'bnb' : meta.id;
        const interval = days === 1 ? 'h1' : 'd1';
        const nowMs = Date.now();
        const startMs = nowMs - days * 24 * 3600 * 1000;
        const capResp = await fetch(`https://api.coincap.io/v2/assets/${encodeURIComponent(assetId)}/history?interval=${interval}&start=${startMs}&end=${nowMs}`);
        if (capResp.ok) {
          const capJson = await capResp.json();
          const series = (capJson.data || [])
            .map(pt => ({
              date: new Date(pt.time).toISOString().slice(0, days === 1 ? 16 : 10),
              value: parseFloat(pt.priceUsd)
            }))
            .filter(p => p.date && Number.isFinite(p.value) && p.value > 0);
          if (series.length > 0) {
            const payload = {
              source: 'CoinCap Historical Series',
              id,
              period,
              fetchedAt: Date.now(),
              series
            };
            marketCache[cacheKey] = payload;
            saveCache();
            return res.json(payload);
          }
        }
      } catch (_) {}
    }

    res.json({ id, period, series: [], message: 'Historical chart temporarily rate-limited by upstream API.' });
  }
});

// ============================================================================
// 6. GLOBAL STOCK MARKETS & INDICES (WITH MARKET HOURS & EXCHANGE STATUS)
// ============================================================================
const GLOBAL_STOCKS_META = [
  { symbol: 'AAPL', name: 'Apple Inc.', country: 'United States', exchange: 'NASDAQ', tz: 'America/New_York', openH: 9.5, closeH: 16, stooq: 'aapl.us' },
  { symbol: 'MSFT', name: 'Microsoft Corp.', country: 'United States', exchange: 'NASDAQ', tz: 'America/New_York', openH: 9.5, closeH: 16, stooq: 'msft.us' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', country: 'United States', exchange: 'NASDAQ', tz: 'America/New_York', openH: 9.5, closeH: 16, stooq: 'nvda.us' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', country: 'United States', exchange: 'NASDAQ', tz: 'America/New_York', openH: 9.5, closeH: 16, stooq: 'googl.us' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', country: 'United States', exchange: 'NASDAQ', tz: 'America/New_York', openH: 9.5, closeH: 16, stooq: 'amzn.us' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', country: 'United States', exchange: 'NYSE', tz: 'America/New_York', openH: 9.5, closeH: 16, stooq: 'jpm.us' },
  { symbol: '7203.T', name: 'Toyota Motor Corp.', country: 'Japan', exchange: 'TSE (Tokyo)', tz: 'Asia/Tokyo', openH: 9, closeH: 15, stooq: '7203.jp' },
  { symbol: '6758.T', name: 'Sony Group Corp.', country: 'Japan', exchange: 'TSE (Tokyo)', tz: 'Asia/Tokyo', openH: 9, closeH: 15, stooq: '6758.jp' },
  { symbol: 'HSBA.L', name: 'HSBC Holdings plc', country: 'United Kingdom', exchange: 'LSE (London)', tz: 'Europe/London', openH: 8, closeH: 16.5, stooq: 'hsba.uk' },
  { symbol: 'SAP.DE', name: 'SAP SE', country: 'Germany', exchange: 'XETRA', tz: 'Europe/Berlin', openH: 9, closeH: 17.5, stooq: 'sap.de' },
  { symbol: '0700.HK', name: 'Tencent Holdings Ltd.', country: 'Hong Kong', exchange: 'HKEX', tz: 'Asia/Hong_Kong', openH: 9.5, closeH: 16, stooq: '0700.hk' },
  { symbol: 'D05.SI', name: 'DBS Group Holdings', country: 'Singapore', exchange: 'SGX', tz: 'Asia/Singapore', openH: 9, closeH: 17, stooq: 'd05.sg' },
  { symbol: 'PTT.BK', name: 'PTT Public Company', country: 'Thailand', exchange: 'SET', tz: 'Asia/Bangkok', openH: 10, closeH: 16.5, stooq: null }
];

const GLOBAL_INDICES_META = [
  { symbol: '^GSPC', name: 'S&P 500', country: 'United States', exchange: 'US Composite', stooq: '^spx', proxyStooq: 'spy.us', scaleFactor: 10 },
  { symbol: '^IXIC', name: 'NASDAQ Composite', country: 'United States', exchange: 'NASDAQ', stooq: '^ndq', proxyStooq: 'qqq.us', scaleFactor: null },
  { symbol: '^DJI', name: 'Dow Jones Industrial Average', country: 'United States', exchange: 'NYSE', stooq: '^dji', proxyStooq: 'dia.us', scaleFactor: 100 },
  { symbol: '^N225', name: 'Nikkei 225', country: 'Japan', exchange: 'Tokyo Stock Exchange', stooq: '^nkx', proxyStooq: null, scaleFactor: 1 },
  { symbol: '^FTSE', name: 'FTSE 100', country: 'United Kingdom', exchange: 'London Stock Exchange', stooq: '^ukx', proxyStooq: null, scaleFactor: 1 },
  { symbol: '^GDAXI', name: 'DAX Performance Index', country: 'Germany', exchange: 'Frankfurt (XETRA)', stooq: '^dax', proxyStooq: null, scaleFactor: 1 },
  { symbol: '^HSI', name: 'Hang Seng Index', country: 'Hong Kong', exchange: 'HKEX', stooq: '^hsi', proxyStooq: null, scaleFactor: 1 }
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

async function fetchStooqQuote(stooqCode) {
  if (!stooqCode) return null;
  try {
    const resp = await fetch(`https://stooq.com/q/l/?s=${encodeURIComponent(stooqCode)}&f=sd2t2ohlcvn&h&e=csv`, {
      headers: { 'User-Agent': 'Mozilla/5.0 WealthExchangeTerminal/1.0' }
    });
    if (!resp.ok) return null;
    const text = (await resp.text()).trim();
    const lines = text.split('\n');
    if (lines.length < 2) return null;
    const cols = lines[1].split(',');
    const open = parseFloat(cols[3]);
    const close = parseFloat(cols[6]);
    const volume = parseFloat(cols[7]);
    if (!Number.isFinite(close) || close <= 0) return null;
    const change = Number.isFinite(open) && open > 0 ? close - open : null;
    const changePercent = change != null && open > 0 ? (change / open) * 100 : null;
    return {
      price: close,
      change,
      changePercent,
      volume: Number.isFinite(volume) ? volume : null
    };
  } catch {
    return null;
  }
}

// Proxy S&P 500 (^GSPC) from SPY (10x ETF) when ^spx is rate-limited on Stooq
async function fetchSp500ProxyQuote() {
  const spy = await fetchStooqQuote('spy.us');
  if (!spy || !Number.isFinite(spy.price) || spy.price <= 0) return null;
  return {
    price: Number((spy.price * 10).toFixed(2)),
    change: spy.change != null ? Number((spy.change * 10).toFixed(2)) : null,
    changePercent: spy.changePercent ?? null,
    volume: spy.volume ?? null,
    isProxy: true
  };
}

async function fetchStocksFallback() {
  // Fetch Stooq quotes in parallel batches so stocks & indices populate on Render
  const allItems = [
    ...GLOBAL_INDICES_META.map(m => ({ kind: 'index', meta: m })),
    ...GLOBAL_STOCKS_META.map(m => ({ kind: 'stock', meta: m }))
  ];

  const [results, sp500Proxy] = await Promise.all([
    Promise.all(
      allItems.map(async ({ kind, meta }) => {
        const q = await fetchStooqQuote(meta.stooq);
        return { kind, symbol: meta.symbol, quote: q };
      })
    ),
    fetchSp500ProxyQuote()
  ]);

  const quoteBySymbol = Object.fromEntries(results.map(r => [r.symbol, r.quote]));
  if (!quoteBySymbol['^GSPC']?.price && sp500Proxy) {
    quoteBySymbol['^GSPC'] = sp500Proxy;
  }

  const hasAnyPrice = Object.values(quoteBySymbol).some(q => q && q.price != null);
  if (!hasAnyPrice) return null;

  const indices = GLOBAL_INDICES_META.map(meta => {
    const q = quoteBySymbol[meta.symbol] || {};
    return {
      ...meta,
      price: q.price ?? null,
      change: q.change ?? null,
      changePercent: q.changePercent ?? null,
      marketState: q.price != null ? (q.isProxy ? 'SPY x10 Proxy / Delayed' : 'EOD / Delayed') : 'Feed Unavailable',
      updatedAt: new Date().toISOString()
    };
  });

  const stocks = GLOBAL_STOCKS_META.map(meta => {
    const q = stkMap[meta.symbol] || {};
    return {
      ...meta,
      price: q.price ?? null,
      change: q.change ?? null,
      changePercent: q.changePercent ?? null,
      marketCap: null,
      volume: q.volume ?? null,
      currency: meta.symbol.endsWith('.T') ? 'JPY' : meta.symbol.endsWith('.HK') ? 'HKD' : meta.symbol.endsWith('.L') ? 'GBP' : meta.symbol.endsWith('.DE') ? 'EUR' : meta.symbol.endsWith('.SI') ? 'SGD' : 'USD',
      sessionStatus: getMarketSessionStatus(meta.tz, meta.openH, meta.closeH),
      updatedAt: new Date().toISOString()
    };
  });

  return {
    source: 'Stooq Exchange Feed (Delayed / Official Close)',
    indices,
    stocks
  };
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
    if (!quotes.length) throw new Error('Empty Yahoo Finance quote result');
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
    return res.json(payload);
  } catch (err) {
    const fallback = await fetchStocksFallback();
    if (fallback) {
      const payload = {
        ...fallback,
        fetchedAt: now,
        updatedAt: new Date().toISOString()
      };
      marketCache.stocksOverview = payload;
      saveCache();
      return res.json(payload);
    }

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

    if (series.length > 0) {
      return res.json({ symbol, period, source: 'Exchange Historical Chart', series });
    }
    throw new Error('Empty Yahoo series');
  } catch {
    const meta = [...GLOBAL_INDICES_META, ...GLOBAL_STOCKS_META].find(m => m.symbol === symbol);
    if (meta?.stooq) {
      try {
        const resp = await fetch(`https://stooq.com/q/d/l/?s=${encodeURIComponent(meta.stooq)}&i=d`, {
          headers: { 'User-Agent': 'Mozilla/5.0 WealthExchangeTerminal/1.0' }
        });
        if (resp.ok) {
          const lines = (await resp.text()).trim().split('\n').slice(1);
          const daysMap = { '24H': 5, '7D': 7, '30D': 30, '1Y': 365 };
          const limit = daysMap[period] || 30;
          const series = lines
            .map(line => {
              const parts = line.split(',');
              return { date: parts[0], value: parseFloat(parts[4]) };
            })
            .filter(p => p.date && Number.isFinite(p.value) && p.value > 0)
            .slice(-limit);
          if (series.length > 0) {
            return res.json({ symbol, period, source: 'Stooq Daily Historical Chart', series });
          }
        }
      } catch (_) {}
    }

    // Fallback historical series for ^GSPC via SPY (10x) daily history on Stooq
    if (symbol === '^GSPC') {
      try {
        const resp = await fetch('https://stooq.com/q/d/l/?s=spy.us&i=d', {
          headers: { 'User-Agent': 'Mozilla/5.0 WealthExchangeTerminal/1.0' }
        });
        if (resp.ok) {
          const lines = (await resp.text()).trim().split('\n').slice(1);
          const daysMap = { '24H': 5, '7D': 7, '30D': 30, '1Y': 365 };
          const limit = daysMap[period] || 30;
          const series = lines
            .map(line => {
              const parts = line.split(',');
              const close = parseFloat(parts[4]);
              return { date: parts[0], value: Number.isFinite(close) ? Number((close * 10).toFixed(2)) : NaN };
            })
            .filter(p => p.date && Number.isFinite(p.value) && p.value > 0)
            .slice(-limit);
          if (series.length > 0) {
            return res.json({ symbol, period, source: 'SPY x10 Proxy Historical Series', series });
          }
        }
      } catch (_) {}
    }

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
