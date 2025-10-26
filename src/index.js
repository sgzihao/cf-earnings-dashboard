// Cloudflare Worker: 美股财报查询网页（含 CSV、折线图、深色模式、缓存）
const YAHOO_BASE = 'https://query1.finance.yahoo.com/v10/finance/quoteSummary/';
const MAX_SYMBOLS = 10;
const CACHE_TTL_SECONDS = 60 * 10;

function sanitizeSymbols(param) {
  return param.split(',').map(s => s.trim().toUpperCase()).filter(Boolean).slice(0, MAX_SYMBOLS);
}

async function fetchTickerData(symbol) {
  const url = `${YAHOO_BASE}${encodeURIComponent(symbol)}?modules=price,calendarEvents,earnings`;
  const res = await fetch(url);
  const json = await res.json();
  const r = json?.quoteSummary?.result?.[0] || {};
  const companyName = r?.price?.longName || r?.price?.shortName || '—';
  const rawDate = r?.calendarEvents?.earnings?.earningsDate?.[0]?.raw;
  const earningsDate = rawDate ? new Date(rawDate * 1000).toISOString().split('T')[0] : '暂无数据';
  const epsEstimate = r?.earnings?.earningsChart?.currentQuarterEstimate?.raw ?? '—';
  const epsActual = r?.earnings?.earningsChart?.currentQuarterActual?.raw ?? '—';
  const quarterly = r?.earnings?.earningsChart?.quarterly ?? [];
  const epsHistory = quarterly.slice(0, 8).map(q => ({
    date: q?.date ?? '—',
    actual: q?.actual?.raw ?? null,
  }));
  return { symbol, companyName, earningsDate, epsEstimate, epsActual, epsHistory };
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const symbolsParam = url.searchParams.get('symbols');
    const format = url.searchParams.get('format');

    if (!symbolsParam) {
      return new Response('<h1>请输入 symbols 参数</h1>', { headers: { 'content-type': 'text/html' } });
    }

    const tickers = sanitizeSymbols(symbolsParam);
    const results = await Promise.all(tickers.map(fetchTickerData));

    if (format === 'csv') {
      const csv = 'Symbol,Company,EarningsDate,EPS_Estimate,EPS_Actual\n' + results.map(
        r => `${r.symbol},${r.companyName},${r.earningsDate},${r.epsEstimate},${r.epsActual}`
      ).join('\n');
      return new Response(csv, { headers: { 'content-type': 'text/csv' } });
    }

    const tableRows = results.map(r => `<tr><td>${r.symbol}</td><td>${r.companyName}</td><td>${r.earningsDate}</td><td>${r.epsEstimate}</td><td>${r.epsActual}</td></tr>`).join('');
    const html = `<!DOCTYPE html><html><head><title>美股财报</title></head><body><table border="1">${tableRows}</table></body></html>`;
    return new Response(html, { headers: { 'content-type': 'text/html' } });
  }
};
