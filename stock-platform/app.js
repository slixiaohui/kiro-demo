// ========== A股交易平台 - 主应用逻辑 ==========

// ===== 配色常量 =====
const C = {
  up: '#ff4757', upLight: '#ff6b7a',
  down: '#2ed573', downLight: '#7bed9f',
  flat: '#ffa502',
  bg: '#0f0f23', bgSecondary: '#16213e',
  grid: '#2a2a4a', text: '#a0a0b0', textMuted: '#6c6c8a',
  white: '#e8e8e8',
  ma5: '#ffa502', ma10: '#1e90ff', ma20: '#ff6b9d', ma30: '#2ed573',
  macdDIF: '#ffffff', macdDEA: '#ffa502',
};

// ===== 全局状态 =====
let state = {
  selectedSymbol: '300083',
  chartMode: 'minute',    // minute | day | week | month | 5m | 15m | 30m | 60m
  indicator: 'macd',      // macd | kdj | rsi | boll
  watchlist: [],
  minuteData: [],
  klineData: [],
  orderBook: null,
  moneyFlow: null,
};

// ===== Mock 数据生成 =====
function generateWatchlist() {
  return [
    { symbol: '300083', name: '创世纪', price: 11.93, change: 1.40, pct: 13.30, vol: 202992 },
    { symbol: '600578', name: '京能电力', price: 5.01, change: 0.46, pct: 10.11, vol: 185000 },
    { symbol: '688697', name: '纽威数控', price: 24.18, change: 4.03, pct: 20.00, vol: 98500 },
    { symbol: '300721', name: '怡达股份', price: 29.35, change: 4.89, pct: 19.98, vol: 76000 },
    { symbol: '301538', name: '骏鼎达', price: 52.95, change: 6.06, pct: 12.92, vol: 45000 },
    { symbol: '300274', name: '阳光电源', price: 52.95, change: 6.06, pct: 13.27, vol: 125000 },
    { symbol: '001393', name: 'N维通利', price: 20.67, change: -5.97, pct: -22.41, vol: 310000 },
    { symbol: '603316', name: '诚邦股份', price: 19.17, change: 0.30, pct: 1.59, vol: 220000 },
    { symbol: '000625', name: '长安汽车', price: 14.52, change: -0.33, pct: -2.22, vol: 450000 },
    { symbol: '002475', name: '立讯精密', price: 38.25, change: 1.12, pct: 3.02, vol: 380000 },
    { symbol: '601012', name: '隆基绿能', price: 22.15, change: -0.65, pct: -2.85, vol: 520000 },
    { symbol: '300750', name: '宁德时代', price: 215.50, change: 5.50, pct: 2.62, vol: 185000 },
    { symbol: '600519', name: '贵州茅台', price: 1680.00, change: 15.00, pct: 0.90, vol: 32000 },
    { symbol: '000858', name: '五粮液', price: 145.30, change: -2.10, pct: -1.42, vol: 95000 },
    { symbol: '601318', name: '中国平安', price: 52.80, change: 0.80, pct: 1.54, vol: 280000 },
  ];
}

function generateMinuteData(preClose) {
  const data = [];
  let price = preClose;
  let totalVol = 0, totalAmt = 0;
  const minutes = getTradingMinutes();

  for (let i = 0; i < minutes.length; i++) {
    const v = (Math.random() - 0.48) * preClose * 0.005;
    price = Math.max(preClose * 0.9, Math.min(preClose * 1.1, price + v));
    const vol = Math.floor(Math.random() * 500 + 100);
    totalVol += vol;
    totalAmt += vol * price;
    data.push({
      time: minutes[i],
      price: +price.toFixed(2),
      avg: +(totalAmt / totalVol).toFixed(2),
      vol: vol
    });
  }
  return data;
}

function getTradingMinutes() {
  const m = [];
  for (let h = 9; h <= 11; h++) {
    const s = h === 9 ? 30 : 0, e = h === 11 ? 30 : 59;
    for (let min = s; min <= e; min++) m.push(`${String(h).padStart(2,'0')}:${String(min).padStart(2,'0')}`);
  }
  for (let h = 13; h <= 14; h++) {
    for (let min = 0; min <= 59; min++) m.push(`${String(h).padStart(2,'0')}:${String(min).padStart(2,'0')}`);
  }
  m.push('15:00');
  return m;
}

function generateKLine(days, basePrice) {
  const data = [];
  let p = basePrice;
  const start = new Date(); start.setDate(start.getDate() - days);
  for (let i = 0; i < days; i++) {
    const d = new Date(start); d.setDate(d.getDate() + i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const chg = (Math.random() - 0.48) * p * 0.04;
    const o = p + (Math.random() - 0.5) * p * 0.02;
    const c = p + chg;
    const h = Math.max(o, c) + Math.random() * p * 0.015;
    const l = Math.min(o, c) - Math.random() * p * 0.015;
    const v = Math.floor(Math.random() * 200000 + 50000);
    data.push({ date: d.toISOString().slice(0,10), o: +o.toFixed(2), h: +h.toFixed(2), l: +l.toFixed(2), c: +c.toFixed(2), v });
    p = c;
  }
  return data;
}

function generateOrderBook(price) {
  const asks = [], bids = [];
  for (let i = 0; i < 5; i++) {
    asks.push({ price: +(price + (i+1)*0.01).toFixed(2), vol: Math.floor(Math.random()*5000+500), cnt: Math.floor(Math.random()*100+10) });
    bids.push({ price: +(price - i*0.01).toFixed(2), vol: Math.floor(Math.random()*5000+500), cnt: Math.floor(Math.random()*100+10) });
  }
  return { asks, bids };
}

function generateMoneyFlow() {
  const inflow = Math.floor(Math.random() * 15000 + 5000);
  const outflow = Math.floor(Math.random() * 14000 + 4000);
  return { inflow, outflow, net: inflow - outflow };
}

// ===== 技术指标计算 =====
function calcMA(data, period) {
  return data.map((_, i) => {
    if (i < period - 1) return null;
    let s = 0;
    for (let j = i - period + 1; j <= i; j++) s += data[j].c;
    return +(s / period).toFixed(2);
  });
}

function calcEMA(arr, period) {
  const r = [arr[0]];
  const m = 2 / (period + 1);
  for (let i = 1; i < arr.length; i++) r.push((arr[i] - r[i-1]) * m + r[i-1]);
  return r;
}

function calcMACD(data) {
  const closes = data.map(d => d.c);
  const ema12 = calcEMA(closes, 12);
  const ema26 = calcEMA(closes, 26);
  const dif = ema12.map((v, i) => v - ema26[i]);
  const dea = calcEMA(dif, 9);
  const macd = dif.map((v, i) => (v - dea[i]) * 2);
  return { dif, dea, macd };
}

function calcKDJ(data, period = 9) {
  const k = [], d = [], j = [];
  for (let i = 0; i < data.length; i++) {
    const s = Math.max(0, i - period + 1);
    let hi = -Infinity, lo = Infinity;
    for (let n = s; n <= i; n++) { hi = Math.max(hi, data[n].h); lo = Math.min(lo, data[n].l); }
    const rsv = hi === lo ? 50 : ((data[i].c - lo) / (hi - lo)) * 100;
    k.push(i === 0 ? 50 : (2/3)*k[i-1] + (1/3)*rsv);
    d.push(i === 0 ? 50 : (2/3)*d[i-1] + (1/3)*k[i]);
    j.push(3*k[i] - 2*d[i]);
  }
  return { k, d, j };
}

function calcRSI(data, period = 14) {
  const r = [50]; let ag = 0, al = 0;
  for (let i = 1; i < data.length; i++) {
    const ch = data[i].c - data[i-1].c;
    const g = ch > 0 ? ch : 0, l = ch < 0 ? -ch : 0;
    if (i <= period) { ag += g/period; al += l/period; }
    else { ag = (ag*(period-1)+g)/period; al = (al*(period-1)+l)/period; }
    r.push(al === 0 ? 100 : 100 - 100/(1 + ag/al));
  }
  return r;
}


// ===== 渲染引擎 =====

// --- 自选股列表渲染 ---
function renderWatchlist() {
  const tbody = document.getElementById('watchlist-body');
  let html = '';
  state.watchlist.forEach((s, i) => {
    const cls = s.pct > 0 ? 'price-up' : s.pct < 0 ? 'price-down' : 'price-flat';
    const selected = s.symbol === state.selectedSymbol ? 'selected' : '';
    html += `<tr class="${selected}" data-symbol="${s.symbol}" onclick="selectStock('${s.symbol}')">
      <td>${s.name}</td>
      <td class="${cls}">${s.price.toFixed(2)}</td>
      <td class="${cls}">${s.pct > 0 ? '+' : ''}${s.pct.toFixed(2)}%</td>
      <td>${(s.vol/10000).toFixed(1)}万</td>
    </tr>`;
  });
  tbody.innerHTML = html;
}

// --- 五档盘口渲染 ---
function renderOrderBook() {
  if (!state.orderBook) return;
  const { asks, bids } = state.orderBook;
  const maxVol = Math.max(...asks.map(a=>a.vol), ...bids.map(b=>b.vol));
  const stock = state.watchlist.find(s => s.symbol === state.selectedSymbol);
  const preClose = stock ? stock.price - stock.change : 10;

  let asksHtml = '';
  for (let i = asks.length - 1; i >= 0; i--) {
    const a = asks[i];
    const pctWidth = (a.vol / maxVol * 100).toFixed(0);
    const cls = a.price > preClose ? 'price-up' : a.price < preClose ? 'price-down' : 'price-flat';
    asksHtml += `<tr>
      <td class="ob-label" style="color:${C.text}">卖${i+1}</td>
      <td class="ob-price ${cls}">${a.price.toFixed(2)}</td>
      <td class="ob-volume" style="position:relative">
        <div style="position:absolute;top:0;right:0;height:100%;width:${pctWidth}%;background:rgba(255,71,87,0.12)"></div>
        <span style="position:relative">${a.vol}</span>
      </td>
      <td style="color:${C.textMuted};font-size:10px">${a.cnt}笔</td>
    </tr>`;
  }
  document.getElementById('asks-body').innerHTML = asksHtml;

  let bidsHtml = '';
  bids.forEach((b, i) => {
    const pctWidth = (b.vol / maxVol * 100).toFixed(0);
    const cls = b.price > preClose ? 'price-up' : b.price < preClose ? 'price-down' : 'price-flat';
    bidsHtml += `<tr>
      <td class="ob-label" style="color:${C.text}">买${i+1}</td>
      <td class="ob-price ${cls}">${b.price.toFixed(2)}</td>
      <td class="ob-volume" style="position:relative">
        <div style="position:absolute;top:0;right:0;height:100%;width:${pctWidth}%;background:rgba(46,213,115,0.12)"></div>
        <span style="position:relative">${b.vol}</span>
      </td>
      <td style="color:${C.textMuted};font-size:10px">${b.cnt}笔</td>
    </tr>`;
  });
  document.getElementById('bids-body').innerHTML = bidsHtml;
}

// --- 资金流向渲染 ---
function renderMoneyFlow() {
  if (!state.moneyFlow) return;
  const { inflow, outflow, net } = state.moneyFlow;
  document.getElementById('flow-in').textContent = (inflow/10000).toFixed(1) + '万';
  document.getElementById('flow-out').textContent = (outflow/10000).toFixed(1) + '万';
  const netEl = document.getElementById('flow-net');
  netEl.textContent = (net > 0 ? '+' : '') + (net/10000).toFixed(1) + '万';
  netEl.className = 'flow-value ' + (net > 0 ? 'price-up' : 'price-down');

  // 绘制饼图
  const canvas = document.getElementById('flow-chart');
  const ctx = canvas.getContext('2d');
  const w = canvas.width = canvas.offsetWidth * 2;
  const h = canvas.height = canvas.offsetHeight * 2;
  ctx.scale(2, 2);
  const cw = canvas.offsetWidth, ch = canvas.offsetHeight;
  ctx.clearRect(0, 0, cw, ch);

  const total = inflow + outflow;
  const inflowAngle = (inflow / total) * Math.PI * 2;

  const cx = cw / 2, cy = ch / 2, r = Math.min(cw, ch) * 0.35;

  // 流入扇形
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r, -Math.PI/2, -Math.PI/2 + inflowAngle);
  ctx.fillStyle = C.up;
  ctx.fill();

  // 流出扇形
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r, -Math.PI/2 + inflowAngle, -Math.PI/2 + Math.PI*2);
  ctx.fillStyle = C.down;
  ctx.fill();

  // 中心圆
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = C.bg;
  ctx.fill();

  // 文字
  ctx.fillStyle = C.white;
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('主力净额', cx, cy - 5);
  ctx.fillStyle = net > 0 ? C.up : C.down;
  ctx.font = 'bold 12px monospace';
  ctx.fillText((net > 0 ? '+' : '') + (net).toFixed(0), cx, cy + 10);
}

// --- 分时图渲染 ---
function renderMinuteChart() {
  const canvas = document.getElementById('main-chart');
  const ctx = canvas.getContext('2d');
  const rect = canvas.parentElement.getBoundingClientRect();
  const h = rect.height * 0.55;
  canvas.style.height = h + 'px';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  const w = rect.width, ch = h;

  const data = state.minuteData;
  if (!data.length) return;

  const stock = state.watchlist.find(s => s.symbol === state.selectedSymbol);
  const preClose = stock ? stock.price - stock.change : data[0].price;

  // 计算价格范围
  let maxP = -Infinity, minP = Infinity;
  data.forEach(d => { maxP = Math.max(maxP, d.price, d.avg); minP = Math.min(minP, d.price, d.avg); });
  const range = Math.max(maxP - preClose, preClose - minP) * 1.05;
  const top = preClose + range;
  const bottom = preClose - range;

  const padding = { top: 15, bottom: 20, left: 50, right: 10 };
  const plotW = w - padding.left - padding.right;
  const plotH = ch - padding.top - padding.bottom;

  ctx.clearRect(0, 0, w, ch);

  // 背景
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, w, ch);

  // 网格线
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 0.5;
  ctx.setLineDash([2, 2]);
  // 横线 (5条)
  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (plotH / 4) * i;
    ctx.beginPath(); ctx.moveTo(padding.left, y); ctx.lineTo(w - padding.right, y); ctx.stroke();
  }
  // 中线 (昨收线)
  ctx.strokeStyle = '#4a4a6a';
  ctx.setLineDash([4, 4]);
  const midY = padding.top + plotH / 2;
  ctx.beginPath(); ctx.moveTo(padding.left, midY); ctx.lineTo(w - padding.right, midY); ctx.stroke();
  ctx.setLineDash([]);

  // Y轴标签
  ctx.fillStyle = C.text;
  ctx.font = '10px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(top.toFixed(2), padding.left - 4, padding.top + 4);
  ctx.fillText(preClose.toFixed(2), padding.left - 4, midY + 4);
  ctx.fillText(bottom.toFixed(2), padding.left - 4, ch - padding.bottom + 4);
  // 涨跌幅标签
  ctx.textAlign = 'left';
  const topPct = ((top - preClose) / preClose * 100).toFixed(2) + '%';
  const botPct = ((bottom - preClose) / preClose * 100).toFixed(2) + '%';
  ctx.fillStyle = C.up;
  ctx.fillText('+' + topPct, w - padding.right + 2, padding.top + 4);
  ctx.fillStyle = C.down;
  ctx.fillText(botPct, w - padding.right + 2, ch - padding.bottom + 4);

  // X轴时间标签
  ctx.fillStyle = C.textMuted;
  ctx.textAlign = 'center';
  ctx.font = '9px monospace';
  const timeLabels = ['09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00'];
  timeLabels.forEach((t, idx) => {
    const x = padding.left + (plotW / (timeLabels.length - 1)) * idx;
    ctx.fillText(t, x, ch - 5);
  });

  // 绘制价格线
  const xStep = plotW / (data.length - 1);
  const priceToY = (p) => padding.top + ((top - p) / (top - bottom)) * plotH;

  // 填充区域
  ctx.beginPath();
  ctx.moveTo(padding.left, priceToY(data[0].price));
  data.forEach((d, i) => ctx.lineTo(padding.left + i * xStep, priceToY(d.price)));
  ctx.lineTo(padding.left + (data.length - 1) * xStep, midY);
  ctx.lineTo(padding.left, midY);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, padding.top, 0, ch - padding.bottom);
  grad.addColorStop(0, 'rgba(255, 71, 87, 0.08)');
  grad.addColorStop(0.5, 'rgba(255, 71, 87, 0.02)');
  grad.addColorStop(1, 'rgba(46, 213, 115, 0.05)');
  ctx.fillStyle = grad;
  ctx.fill();

  // 价格线
  ctx.beginPath();
  ctx.strokeStyle = C.white;
  ctx.lineWidth = 1.2;
  data.forEach((d, i) => {
    const x = padding.left + i * xStep;
    const y = priceToY(d.price);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();

  // 均价线
  ctx.beginPath();
  ctx.strokeStyle = C.ma5;
  ctx.lineWidth = 1;
  data.forEach((d, i) => {
    const x = padding.left + i * xStep;
    const y = priceToY(d.avg);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();

  // 左上角信息
  ctx.fillStyle = C.white;
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'left';
  const lastD = data[data.length - 1];
  ctx.fillText(`分时 ${state.selectedSymbol}  最新:${lastD.price}  均价:${lastD.avg}`, padding.left + 5, 12);
}

// --- 成交量图渲染 ---
function renderVolumeChart() {
  const canvas = document.getElementById('volume-chart');
  const ctx = canvas.getContext('2d');
  const rect = canvas.parentElement.getBoundingClientRect();
  const h = rect.height * 0.15;
  canvas.style.height = h + 'px';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  const w = rect.width, ch = h;

  ctx.clearRect(0, 0, w, ch);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, w, ch);

  const data = state.chartMode === 'minute' ? state.minuteData : state.klineData;
  if (!data.length) return;

  const padding = { left: 50, right: 10, top: 5, bottom: 5 };
  const plotW = w - padding.left - padding.right;
  const plotH = ch - padding.top - padding.bottom;

  const vols = data.map(d => d.vol || d.v || 0);
  const maxVol = Math.max(...vols);

  const barW = Math.max(1, plotW / data.length - 0.5);

  vols.forEach((v, i) => {
    const x = padding.left + (plotW / data.length) * i;
    const barH = (v / maxVol) * plotH;

    if (state.chartMode === 'minute') {
      const d = data[i];
      ctx.fillStyle = i > 0 && d.price >= data[i-1].price ? C.up : C.down;
    } else {
      const d = data[i];
      ctx.fillStyle = d.c >= d.o ? C.up : C.down;
    }

    ctx.fillRect(x, ch - padding.bottom - barH, barW, barH);
  });
}


// --- K线图渲染 ---
function renderKLineChart() {
  const canvas = document.getElementById('main-chart');
  const ctx = canvas.getContext('2d');
  const rect = canvas.parentElement.getBoundingClientRect();
  const h = rect.height * 0.55;
  canvas.style.height = h + 'px';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  const w = rect.width, ch = h;

  const data = state.klineData;
  if (!data.length) return;

  ctx.clearRect(0, 0, w, ch);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, w, ch);

  const padding = { top: 20, bottom: 20, left: 50, right: 10 };
  const plotW = w - padding.left - padding.right;
  const plotH = ch - padding.top - padding.bottom;

  // 显示最后60根K线
  const visibleCount = Math.min(60, data.length);
  const visibleData = data.slice(-visibleCount);

  let maxP = -Infinity, minP = Infinity;
  visibleData.forEach(d => { maxP = Math.max(maxP, d.h); minP = Math.min(minP, d.l); });
  const priceRange = maxP - minP;
  maxP += priceRange * 0.05;
  minP -= priceRange * 0.05;

  const priceToY = (p) => padding.top + ((maxP - p) / (maxP - minP)) * plotH;
  const barW = plotW / visibleCount;
  const candleW = Math.max(2, barW * 0.65);

  // 网格线
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 0.5;
  ctx.setLineDash([2, 2]);
  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (plotH / 4) * i;
    ctx.beginPath(); ctx.moveTo(padding.left, y); ctx.lineTo(w - padding.right, y); ctx.stroke();
    // 价格标签
    const priceLabel = maxP - ((maxP - minP) / 4) * i;
    ctx.fillStyle = C.text;
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(priceLabel.toFixed(2), padding.left - 4, y + 4);
  }
  ctx.setLineDash([]);

  // 计算MA
  const ma5 = calcMA(data, 5).slice(-visibleCount);
  const ma10 = calcMA(data, 10).slice(-visibleCount);
  const ma20 = calcMA(data, 20).slice(-visibleCount);

  // 画K线蜡烛
  visibleData.forEach((d, i) => {
    const x = padding.left + i * barW + barW / 2;
    const isUp = d.c >= d.o;
    const color = isUp ? C.up : C.down;

    const yOpen = priceToY(d.o);
    const yClose = priceToY(d.c);
    const yHigh = priceToY(d.h);
    const yLow = priceToY(d.l);

    // 影线
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, yHigh);
    ctx.lineTo(x, yLow);
    ctx.stroke();

    // 实体
    const bodyTop = Math.min(yOpen, yClose);
    const bodyH = Math.max(1, Math.abs(yOpen - yClose));

    if (isUp) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(x - candleW/2, bodyTop, candleW, bodyH);
    } else {
      ctx.fillStyle = color;
      ctx.fillRect(x - candleW/2, bodyTop, candleW, bodyH);
    }
  });

  // 画MA线
  function drawMA(maData, color) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    let started = false;
    maData.forEach((v, i) => {
      if (v === null) return;
      const x = padding.left + i * barW + barW / 2;
      const y = priceToY(v);
      if (!started) { ctx.moveTo(x, y); started = true; }
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  drawMA(ma5, C.ma5);
  drawMA(ma10, C.ma10);
  drawMA(ma20, C.ma20);

  // 左上信息
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'left';
  const last = visibleData[visibleData.length - 1];
  ctx.fillStyle = C.ma5; ctx.fillText(`MA5:${ma5[ma5.length-1]?.toFixed(2)||'--'}`, padding.left + 5, 14);
  ctx.fillStyle = C.ma10; ctx.fillText(`MA10:${ma10[ma10.length-1]?.toFixed(2)||'--'}`, padding.left + 100, 14);
  ctx.fillStyle = C.ma20; ctx.fillText(`MA20:${ma20[ma20.length-1]?.toFixed(2)||'--'}`, padding.left + 200, 14);
}

// --- 技术指标渲染 ---
function renderIndicator() {
  const canvas = document.getElementById('indicator-chart');
  const ctx = canvas.getContext('2d');
  const rect = canvas.parentElement.getBoundingClientRect();
  const h = rect.height * 0.20;
  canvas.style.height = h + 'px';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  const w = rect.width, ch = h;

  ctx.clearRect(0, 0, w, ch);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, w, ch);

  const data = state.klineData;
  if (data.length < 30) return;

  const visibleCount = Math.min(60, data.length);
  const padding = { top: 10, bottom: 10, left: 50, right: 10 };
  const plotW = w - padding.left - padding.right;
  const plotH = ch - padding.top - padding.bottom;
  const barW = plotW / visibleCount;

  if (state.indicator === 'macd') {
    const { dif, dea, macd } = calcMACD(data);
    const vDIF = dif.slice(-visibleCount);
    const vDEA = dea.slice(-visibleCount);
    const vMACD = macd.slice(-visibleCount);

    const allVals = [...vDIF, ...vDEA, ...vMACD];
    const maxV = Math.max(...allVals);
    const minV = Math.min(...allVals);
    const range = Math.max(Math.abs(maxV), Math.abs(minV));

    const valToY = (v) => padding.top + ((range - v) / (range * 2)) * plotH;
    const zeroY = valToY(0);

    // 零轴
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 2]);
    ctx.beginPath(); ctx.moveTo(padding.left, zeroY); ctx.lineTo(w - padding.right, zeroY); ctx.stroke();
    ctx.setLineDash([]);

    // MACD柱
    vMACD.forEach((v, i) => {
      const x = padding.left + i * barW + barW / 2;
      const y = valToY(v);
      ctx.fillStyle = v >= 0 ? C.up : C.down;
      ctx.fillRect(x - barW * 0.3, Math.min(y, zeroY), barW * 0.6, Math.abs(y - zeroY));
    });

    // DIF线
    ctx.beginPath();
    ctx.strokeStyle = C.macdDIF;
    ctx.lineWidth = 1;
    vDIF.forEach((v, i) => {
      const x = padding.left + i * barW + barW / 2;
      i === 0 ? ctx.moveTo(x, valToY(v)) : ctx.lineTo(x, valToY(v));
    });
    ctx.stroke();

    // DEA线
    ctx.beginPath();
    ctx.strokeStyle = C.macdDEA;
    ctx.lineWidth = 1;
    vDEA.forEach((v, i) => {
      const x = padding.left + i * barW + barW / 2;
      i === 0 ? ctx.moveTo(x, valToY(v)) : ctx.lineTo(x, valToY(v));
    });
    ctx.stroke();

    // 标签
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = C.macdDIF; ctx.fillText(`DIF:${vDIF[vDIF.length-1]?.toFixed(3)||''}`, padding.left + 5, 10);
    ctx.fillStyle = C.macdDEA; ctx.fillText(`DEA:${vDEA[vDEA.length-1]?.toFixed(3)||''}`, padding.left + 80, 10);
    ctx.fillStyle = vMACD[vMACD.length-1] >= 0 ? C.up : C.down;
    ctx.fillText(`MACD:${vMACD[vMACD.length-1]?.toFixed(3)||''}`, padding.left + 155, 10);

  } else if (state.indicator === 'kdj') {
    const { k, d, j } = calcKDJ(data);
    const vK = k.slice(-visibleCount);
    const vD = d.slice(-visibleCount);
    const vJ = j.slice(-visibleCount);

    const valToY = (v) => padding.top + ((100 - v) / 100) * plotH;

    // K线
    ctx.beginPath(); ctx.strokeStyle = C.ma5; ctx.lineWidth = 1;
    vK.forEach((v, i) => { const x = padding.left + i*barW + barW/2; i===0 ? ctx.moveTo(x, valToY(v)) : ctx.lineTo(x, valToY(v)); });
    ctx.stroke();
    // D线
    ctx.beginPath(); ctx.strokeStyle = C.ma10; ctx.lineWidth = 1;
    vD.forEach((v, i) => { const x = padding.left + i*barW + barW/2; i===0 ? ctx.moveTo(x, valToY(v)) : ctx.lineTo(x, valToY(v)); });
    ctx.stroke();
    // J线
    ctx.beginPath(); ctx.strokeStyle = C.ma20; ctx.lineWidth = 1;
    vJ.forEach((v, i) => { const x = padding.left + i*barW + barW/2; i===0 ? ctx.moveTo(x, valToY(v)) : ctx.lineTo(x, valToY(v)); });
    ctx.stroke();

    ctx.font = '10px sans-serif'; ctx.textAlign = 'left';
    ctx.fillStyle = C.ma5; ctx.fillText(`K:${vK[vK.length-1]?.toFixed(1)}`, padding.left+5, 10);
    ctx.fillStyle = C.ma10; ctx.fillText(`D:${vD[vD.length-1]?.toFixed(1)}`, padding.left+60, 10);
    ctx.fillStyle = C.ma20; ctx.fillText(`J:${vJ[vJ.length-1]?.toFixed(1)}`, padding.left+115, 10);

  } else if (state.indicator === 'rsi') {
    const rsi = calcRSI(data).slice(-visibleCount);
    const valToY = (v) => padding.top + ((100 - v) / 100) * plotH;

    // 超买超卖线
    ctx.strokeStyle = C.grid; ctx.lineWidth = 0.5; ctx.setLineDash([2,2]);
    [80, 50, 20].forEach(v => { ctx.beginPath(); ctx.moveTo(padding.left, valToY(v)); ctx.lineTo(w-padding.right, valToY(v)); ctx.stroke(); });
    ctx.setLineDash([]);

    ctx.beginPath(); ctx.strokeStyle = C.ma5; ctx.lineWidth = 1.2;
    rsi.forEach((v, i) => { const x = padding.left + i*barW + barW/2; i===0 ? ctx.moveTo(x, valToY(v)) : ctx.lineTo(x, valToY(v)); });
    ctx.stroke();

    ctx.font = '10px sans-serif'; ctx.textAlign = 'left';
    ctx.fillStyle = C.ma5; ctx.fillText(`RSI(14):${rsi[rsi.length-1]?.toFixed(1)}`, padding.left+5, 10);
  }
}


// ===== 交互逻辑 =====

function selectStock(symbol) {
  state.selectedSymbol = symbol;
  const stock = state.watchlist.find(s => s.symbol === symbol);
  if (!stock) return;

  // 更新头部
  document.getElementById('hdr-symbol').textContent = stock.symbol;
  document.getElementById('hdr-name').textContent = stock.name;
  const priceEl = document.getElementById('hdr-price');
  priceEl.textContent = stock.price.toFixed(2);
  priceEl.className = 'stock-price ' + (stock.pct > 0 ? 'price-up' : stock.pct < 0 ? 'price-down' : 'price-flat');
  const chgEl = document.getElementById('hdr-change');
  chgEl.textContent = `${stock.change > 0 ? '+' : ''}${stock.change.toFixed(2)} ${stock.pct > 0 ? '+' : ''}${stock.pct.toFixed(2)}%`;
  chgEl.className = 'stock-change ' + (stock.pct > 0 ? 'price-up' : stock.pct < 0 ? 'price-down' : 'price-flat');

  // 更新详情
  const preClose = stock.price - stock.change;
  document.getElementById('d-open').textContent = stock.price.toFixed(2);
  document.getElementById('d-high').textContent = (stock.price * 1.05).toFixed(2);
  document.getElementById('d-low').textContent = (stock.price * 0.95).toFixed(2);
  document.getElementById('d-preclose').textContent = preClose.toFixed(2);
  document.getElementById('d-volume').textContent = (stock.vol / 10000).toFixed(1) + '万';
  document.getElementById('d-amount').textContent = (stock.vol * stock.price / 100000000).toFixed(2) + '亿';

  // 重新生成数据
  state.minuteData = generateMinuteData(preClose);
  state.klineData = generateKLine(180, preClose * 0.7);
  state.orderBook = generateOrderBook(stock.price);
  state.moneyFlow = generateMoneyFlow();

  // 重新渲染
  renderWatchlist();
  renderOrderBook();
  renderMoneyFlow();
  renderChart();
}

function renderChart() {
  if (state.chartMode === 'minute') {
    renderMinuteChart();
  } else {
    renderKLineChart();
  }
  renderVolumeChart();
  if (state.chartMode !== 'minute') {
    renderIndicator();
  } else {
    // 分时模式下隐藏指标区域或显示简单MACD
    const canvas = document.getElementById('indicator-chart');
    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    const h = rect.height * 0.20;
    canvas.style.height = h + 'px';
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, rect.width, h);
    ctx.fillStyle = C.textMuted;
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MACDFS(12,26,9)', rect.width / 2, h / 2);
  }
}

// ===== 事件绑定 =====
function bindEvents() {
  // 图表周期切换
  document.querySelectorAll('.chart-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chart-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.chartMode = btn.dataset.chart;
      renderChart();
    });
  });

  // 指标切换
  document.querySelectorAll('.ind-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.ind-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.indicator = btn.dataset.ind;
      if (state.chartMode !== 'minute') renderIndicator();
    });
  });

  // Tab切换 (自选/板块/涨幅)
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      // 简单切换逻辑
      renderWatchlist();
    });
  });

  // 窗口大小变化
  window.addEventListener('resize', () => {
    renderChart();
    renderMoneyFlow();
  });
}

// ===== 实时模拟更新 =====
function startSimulation() {
  // 每2秒更新一次价格
  setInterval(() => {
    state.watchlist.forEach(s => {
      const delta = (Math.random() - 0.5) * s.price * 0.002;
      s.price = +(s.price + delta).toFixed(2);
      s.change = +(s.change + delta).toFixed(2);
      s.pct = +((s.change / (s.price - s.change)) * 100).toFixed(2);
    });
    renderWatchlist();

    // 更新选中股票的盘口
    const stock = state.watchlist.find(s => s.symbol === state.selectedSymbol);
    if (stock) {
      state.orderBook = generateOrderBook(stock.price);
      renderOrderBook();

      // 更新当前价显示
      document.getElementById('ob-price').textContent = stock.price.toFixed(2);
      document.getElementById('ob-price').className = 'current-price ' + (stock.pct > 0 ? 'price-up' : 'price-down');
    }
  }, 2000);

  // 每5秒更新资金流向
  setInterval(() => {
    state.moneyFlow = generateMoneyFlow();
    renderMoneyFlow();
  }, 5000);

  // 时间更新
  setInterval(() => {
    const now = new Date();
    document.getElementById('nav-time').textContent = now.toTimeString().slice(0, 8);
    document.getElementById('status-time').textContent = now.toISOString().slice(0, 19).replace('T', ' ');
  }, 1000);

  // 模拟指数变动
  setInterval(() => {
    const shVal = 3929.06 + (Math.random() - 0.5) * 10;
    const shChg = shVal - 3951.14;
    document.getElementById('idx-sh').textContent = shVal.toFixed(2);
    document.getElementById('idx-sh-chg').textContent = `${shChg > 0 ? '+' : ''}${shChg.toFixed(2)} ${((shChg/3951.14)*100).toFixed(2)}%`;
    document.getElementById('idx-sh').className = 'index-value ' + (shChg > 0 ? 'price-up' : 'price-down');
    document.getElementById('idx-sh-chg').className = 'index-change ' + (shChg > 0 ? 'price-up' : 'price-down');
  }, 3000);
}

// ===== 初始化 =====
function init() {
  state.watchlist = generateWatchlist();
  const stock = state.watchlist[0];
  const preClose = stock.price - stock.change;
  state.minuteData = generateMinuteData(preClose);
  state.klineData = generateKLine(180, preClose * 0.7);
  state.orderBook = generateOrderBook(stock.price);
  state.moneyFlow = generateMoneyFlow();

  renderWatchlist();
  renderOrderBook();
  renderMoneyFlow();
  renderChart();
  bindEvents();
  startSimulation();

  console.log('A股交易平台已启动');
}

// DOM Ready
document.addEventListener('DOMContentLoaded', init);


// ===== 成交明细渲染 =====
function renderTrades() {
  const container = document.getElementById('trades-list');
  if (!container) return;
  const stock = state.watchlist.find(s => s.symbol === state.selectedSymbol);
  if (!stock) return;

  let html = '';
  const now = new Date();
  for (let i = 0; i < 25; i++) {
    const t = new Date(now.getTime() - i * 3000);
    const timeStr = t.toTimeString().slice(0, 8);
    const price = +(stock.price + (Math.random() - 0.5) * stock.price * 0.005).toFixed(2);
    const vol = Math.floor(Math.random() * 200 + 5);
    const isBuy = Math.random() > 0.45;
    const cls = isBuy ? 'price-up' : 'price-down';
    html += `<div class="trade-row">
      <span style="color:${C.textMuted}">${timeStr}</span>
      <span class="${cls}">${price.toFixed(2)}</span>
      <span class="${cls}">${vol}</span>
    </div>`;
  }
  container.innerHTML = html;
}

// ===== 板块列表渲染 =====
function renderSectors() {
  const tbody = document.getElementById('watchlist-body');
  const sectors = [
    { name: '存储芯片', pct: 3.52, count: 12 },
    { name: '算电协同', pct: 5.13, count: 8 },
    { name: '人工智能', pct: 2.88, count: 22 },
    { name: '机器人概念', pct: 0.31, count: 15 },
    { name: '新能源汽车', pct: 0.20, count: 15 },
    { name: '专精特新', pct: 1.91, count: 38 },
    { name: '融资融券', pct: 0.74, count: 19 },
    { name: '半导体', pct: 2.15, count: 18 },
    { name: '消费电子', pct: -1.20, count: 5 },
    { name: '白酒', pct: -0.85, count: 3 },
    { name: '医药生物', pct: -1.55, count: 2 },
    { name: '房地产', pct: -2.30, count: 1 },
  ];

  let html = '';
  sectors.sort((a, b) => b.pct - a.pct);
  sectors.forEach((s, i) => {
    const cls = s.pct > 0 ? 'price-up' : s.pct < 0 ? 'price-down' : 'price-flat';
    html += `<tr>
      <td>${i + 1}. ${s.name}</td>
      <td class="${cls}">${s.pct > 0 ? '+' : ''}${s.pct.toFixed(2)}%</td>
      <td class="${cls}">${s.count}</td>
      <td></td>
    </tr>`;
  });
  tbody.innerHTML = html;
}

// ===== 涨幅排行渲染 =====
function renderRanking() {
  const tbody = document.getElementById('watchlist-body');
  const stocks = [...state.watchlist].sort((a, b) => b.pct - a.pct);
  let html = '';
  stocks.forEach((s) => {
    const cls = s.pct > 0 ? 'price-up' : s.pct < 0 ? 'price-down' : 'price-flat';
    html += `<tr data-symbol="${s.symbol}" onclick="selectStock('${s.symbol}')">
      <td>${s.name}</td>
      <td class="${cls}">${s.price.toFixed(2)}</td>
      <td class="${cls}">${s.pct > 0 ? '+' : ''}${s.pct.toFixed(2)}%</td>
      <td>${(s.vol/10000).toFixed(1)}万</td>
    </tr>`;
  });
  tbody.innerHTML = html;
}

// ===== 交易弹窗 =====
let tradeDir = 'buy';

function openTradeModal(dir) {
  tradeDir = dir || 'buy';
  const modal = document.getElementById('trade-modal');
  modal.classList.remove('hidden');

  const stock = state.watchlist.find(s => s.symbol === state.selectedSymbol);
  if (stock) {
    document.getElementById('trade-symbol').textContent = stock.symbol;
    document.getElementById('trade-name').textContent = stock.name;
    const priceEl = document.getElementById('trade-price');
    priceEl.textContent = stock.price.toFixed(2);
    priceEl.className = stock.pct > 0 ? 'price-up' : 'price-down';
    document.getElementById('trade-price-input').value = stock.price.toFixed(2);
  }

  setTradeDir(tradeDir);
  updateTradeAmount();
}

function closeTradeModal() {
  document.getElementById('trade-modal').classList.add('hidden');
}

function setTradeDir(dir) {
  tradeDir = dir;
  const buyBtn = document.getElementById('btn-buy');
  const sellBtn = document.getElementById('btn-sell');
  const submitBtn = document.getElementById('trade-submit');

  buyBtn.classList.toggle('active', dir === 'buy');
  sellBtn.classList.toggle('active', dir === 'sell');

  submitBtn.className = 'trade-submit-btn ' + dir;
  submitBtn.textContent = dir === 'buy' ? '确认买入' : '确认卖出';
}

function adjPrice(delta) {
  const input = document.getElementById('trade-price-input');
  let val = parseFloat(input.value) || 0;
  val = Math.max(0.01, val + delta);
  input.value = val.toFixed(2);
  updateTradeAmount();
}

function setQtyPct(pct) {
  // 模拟可用资金100万
  const availableFund = 1000000;
  const price = parseFloat(document.getElementById('trade-price-input').value) || 1;
  const maxQty = Math.floor(availableFund / (price * 100));
  const qty = Math.max(1, Math.floor(maxQty * pct / 100));
  document.getElementById('trade-qty-input').value = qty * 100;
  updateTradeAmount();
}

function updateTradeAmount() {
  const price = parseFloat(document.getElementById('trade-price-input').value) || 0;
  const qty = parseInt(document.getElementById('trade-qty-input').value) || 0;
  const amount = price * qty;
  document.getElementById('trade-amount').textContent = '¥' + amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 });
}

function submitOrder() {
  const stock = state.watchlist.find(s => s.symbol === state.selectedSymbol);
  const price = parseFloat(document.getElementById('trade-price-input').value);
  const qty = parseInt(document.getElementById('trade-qty-input').value);

  // 模拟提交
  const msg = `${tradeDir === 'buy' ? '买入' : '卖出'} ${stock?.name || ''} ${qty}股 @ ¥${price.toFixed(2)}`;
  showToast(`委托已提交: ${msg}`, 3000);
  closeTradeModal();
}

// ===== 搜索功能 =====
function openSearch() {
  const modal = document.getElementById('search-modal');
  modal.classList.remove('hidden');
  const input = document.getElementById('search-input');
  input.value = '';
  input.focus();
  renderSearchResults('');
}

function closeSearch() {
  document.getElementById('search-modal').classList.add('hidden');
}

function renderSearchResults(query) {
  const container = document.getElementById('search-results');
  const results = state.watchlist.filter(s =>
    s.name.includes(query) || s.symbol.includes(query)
  );

  let html = '';
  results.forEach(s => {
    const cls = s.pct > 0 ? 'price-up' : s.pct < 0 ? 'price-down' : 'price-flat';
    html += `<div class="search-result-item" onclick="selectFromSearch('${s.symbol}')">
      <div class="sr-left">
        <span class="sr-name">${s.name}</span>
        <span class="sr-code">${s.symbol}</span>
      </div>
      <span class="sr-price ${cls}">${s.price.toFixed(2)} (${s.pct > 0 ? '+' : ''}${s.pct.toFixed(2)}%)</span>
    </div>`;
  });

  if (results.length === 0) {
    html = '<div style="padding: 20px; text-align: center; color: var(--text-muted);">未找到匹配的股票</div>';
  }

  container.innerHTML = html;
}

function selectFromSearch(symbol) {
  closeSearch();
  selectStock(symbol);
}

// ===== Toast通知 =====
function showToast(msg, duration = 2000) {
  const toast = document.getElementById('shortcuts-toast');
  toast.querySelector('.toast-content').innerHTML = `<div>${msg}</div>`;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), duration);
}

// ===== 键盘快捷键 =====
function bindKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // 如果在输入框中，忽略大部分快捷键
    if (e.target.tagName === 'INPUT' && e.key !== 'Escape') return;

    switch (e.key) {
      case 'F1':
        e.preventDefault();
        openTradeModal('buy');
        break;
      case 'F2':
        e.preventDefault();
        openTradeModal('sell');
        break;
      case 'F3':
        e.preventDefault();
        openSearch();
        break;
      case 'F5':
        e.preventDefault();
        selectStock(state.selectedSymbol); // 刷新当前
        showToast('已刷新', 1000);
        break;
      case 'Escape':
        closeTradeModal();
        closeSearch();
        break;
      case 'ArrowUp':
        e.preventDefault();
        navigateStock(-1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        navigateStock(1);
        break;
      case '1': case '2': case '3': case '4': case '5':
      case '6': case '7': case '8':
        if (e.altKey) {
          e.preventDefault();
          const tabs = ['minute', 'day', 'week', 'month', '5m', '15m', '30m', '60m'];
          const idx = parseInt(e.key) - 1;
          if (tabs[idx]) {
            state.chartMode = tabs[idx];
            document.querySelectorAll('.chart-tab').forEach((btn, i) => {
              btn.classList.toggle('active', i === idx);
            });
            renderChart();
          }
        }
        break;
    }
  });

  // 搜索框输入
  document.getElementById('search-input').addEventListener('input', (e) => {
    renderSearchResults(e.target.value);
  });

  // 交易价格/数量输入变化
  document.getElementById('trade-price-input')?.addEventListener('input', updateTradeAmount);
  document.getElementById('trade-qty-input')?.addEventListener('input', updateTradeAmount);

  // 点击模态框背景关闭
  document.getElementById('trade-modal').addEventListener('click', (e) => {
    if (e.target.id === 'trade-modal') closeTradeModal();
  });
  document.getElementById('search-modal').addEventListener('click', (e) => {
    if (e.target.id === 'search-modal') closeSearch();
  });
}

function navigateStock(direction) {
  const idx = state.watchlist.findIndex(s => s.symbol === state.selectedSymbol);
  const newIdx = Math.max(0, Math.min(state.watchlist.length - 1, idx + direction));
  if (newIdx !== idx) {
    selectStock(state.watchlist[newIdx].symbol);
  }
}

// ===== 增强Tab切换 =====
function bindTabSwitching() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const tab = btn.dataset.tab;
      // 更新表头
      const thead = document.querySelector('#watchlist-table thead tr');
      if (tab === 'sectors') {
        thead.innerHTML = '<th>板块名称</th><th>涨跌幅</th><th>涨停数</th><th></th>';
        renderSectors();
      } else if (tab === 'ranking') {
        thead.innerHTML = '<th>名称</th><th>现价</th><th>涨幅</th><th>成交量</th>';
        renderRanking();
      } else {
        thead.innerHTML = '<th>名称</th><th>现价</th><th>涨幅</th><th>成交量</th>';
        renderWatchlist();
      }
    });
  });
}

// ===== 十字光标 (Crosshair) =====
function bindCrosshair() {
  const mainChart = document.getElementById('main-chart');

  mainChart.addEventListener('mousemove', (e) => {
    if (state.chartMode === 'minute') return; // 分时图暂不加十字线
    // 保存鼠标位置用于下次渲染带十字线
    state.crosshairX = e.offsetX;
    state.crosshairY = e.offsetY;
    renderKLineChart(); // 带十字线重绘
  });

  mainChart.addEventListener('mouseleave', () => {
    state.crosshairX = null;
    state.crosshairY = null;
    if (state.chartMode !== 'minute') renderKLineChart();
  });
}

// ===== 更新后的初始化 =====
const originalInit = init;
init = function() {
  state.watchlist = generateWatchlist();
  const stock = state.watchlist[0];
  const preClose = stock.price - stock.change;
  state.minuteData = generateMinuteData(preClose);
  state.klineData = generateKLine(180, preClose * 0.7);
  state.orderBook = generateOrderBook(stock.price);
  state.moneyFlow = generateMoneyFlow();

  renderWatchlist();
  renderOrderBook();
  renderMoneyFlow();
  renderTrades();
  renderChart();
  bindEvents();
  bindKeyboardShortcuts();
  bindTabSwitching();
  bindCrosshair();
  startSimulation();

  // 定时更新成交明细
  setInterval(renderTrades, 3000);

  console.log('A股交易平台已启动 - 增强版');
  console.log('快捷键: F1=买入, F2=卖出, F3=搜索, ↑↓=切换股票, Alt+1~8=切换周期');
};
