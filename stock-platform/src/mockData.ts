// ========== Mock数据生成器 ==========

import { StockQuote, OrderBook, MinuteData, KLineData, MoneyFlowData, SectorData, TradeRecord } from './types/market';

// 自选股列表 Mock
export const MOCK_WATCHLIST: StockQuote[] = [
  { symbol: '300083', name: '创世纪', price: 11.93, change: 1.40, changePercent: 13.30, open: 11.93, high: 13.36, low: 9.83, preClose: 10.53, volume: 202992, amount: 32000, turnoverRate: 15.5, timestamp: Date.now() },
  { symbol: '600578', name: '京能电力', price: 5.01, change: 0.46, changePercent: 10.11, open: 4.60, high: 5.01, low: 4.55, preClose: 4.55, volume: 185000, amount: 89000, turnoverRate: 3.2, timestamp: Date.now() },
  { symbol: '688697', name: '纽威数控', price: 24.18, change: 4.03, changePercent: 20.00, open: 20.80, high: 24.18, low: 20.15, preClose: 20.15, volume: 98500, amount: 22000, turnoverRate: 12.8, timestamp: Date.now() },
  { symbol: '300721', name: '怡达股份', price: 29.35, change: 4.89, changePercent: 19.98, open: 25.00, high: 29.35, low: 24.80, preClose: 24.46, volume: 76000, amount: 21000, turnoverRate: 18.2, timestamp: Date.now() },
  { symbol: '301538', name: '骏鼎达', price: 52.95, change: 6.06, changePercent: 12.92, open: 47.50, high: 52.95, low: 46.89, preClose: 46.89, volume: 45000, amount: 22000, turnoverRate: 8.5, timestamp: Date.now() },
  { symbol: '300274', name: '阳光电源', price: 52.95, change: 6.06, changePercent: 13.27, open: 47.50, high: 52.95, low: 46.89, preClose: 46.89, volume: 125000, amount: 58000, turnoverRate: 5.1, timestamp: Date.now() },
  { symbol: '001393', name: 'N维通利', price: 20.67, change: -5.97, changePercent: -22.41, open: 26.64, high: 26.64, low: 20.15, preClose: 26.64, volume: 310000, amount: 72000, turnoverRate: 35.2, timestamp: Date.now() },
  { symbol: '603316', name: '诚邦股份', price: 19.17, change: 0.30, changePercent: 1.59, open: 18.87, high: 19.47, low: 18.60, preClose: 18.87, volume: 220000, amount: 42000, turnoverRate: 8.3, timestamp: Date.now() },
  { symbol: '000625', name: '长安汽车', price: 14.52, change: -0.33, changePercent: -2.22, open: 14.85, high: 14.92, low: 14.38, preClose: 14.85, volume: 450000, amount: 65000, turnoverRate: 2.1, timestamp: Date.now() },
  { symbol: '002475', name: '立讯精密', price: 38.25, change: 1.12, changePercent: 3.02, open: 37.50, high: 38.80, low: 37.20, preClose: 37.13, volume: 380000, amount: 145000, turnoverRate: 1.8, timestamp: Date.now() },
  { symbol: '601012', name: '隆基绿能', price: 22.15, change: -0.65, changePercent: -2.85, open: 22.80, high: 23.10, low: 21.90, preClose: 22.80, volume: 520000, amount: 115000, turnoverRate: 2.5, timestamp: Date.now() },
  { symbol: '300750', name: '宁德时代', price: 215.50, change: 5.50, changePercent: 2.62, open: 212.00, high: 218.00, low: 210.00, preClose: 210.00, volume: 185000, amount: 398000, turnoverRate: 1.2, timestamp: Date.now() },
];

// 板块数据 Mock
export const MOCK_SECTORS: SectorData[] = [
  { name: '融资融券', changePercent: 0.74, limitUpCount: 19, leadStock: '创世纪' },
  { name: '沪股通', changePercent: -0.80, limitUpCount: 18, leadStock: '京能电力' },
  { name: 'ST板块', changePercent: -0.80, limitUpCount: 18, leadStock: '' },
  { name: '新能源汽车', changePercent: 0.20, limitUpCount: 15, leadStock: '比亚迪' },
  { name: '国企改革', changePercent: -1.08, limitUpCount: 15, leadStock: '' },
  { name: '机器人概念', changePercent: 0.31, limitUpCount: 15, leadStock: '绿的谐波' },
  { name: '专精特新', changePercent: 1.91, limitUpCount: 38, leadStock: '华中数控' },
  { name: '存储芯片', changePercent: 3.52, limitUpCount: 12, leadStock: '兆易创新' },
  { name: '算电协同', changePercent: 5.13, limitUpCount: 8, leadStock: '大唐发电' },
  { name: '人工智能', changePercent: 2.88, limitUpCount: 22, leadStock: '科大讯飞' },
];

// 生成分时数据
export function generateMinuteData(preClose: number): MinuteData[] {
  const data: MinuteData[] = [];
  let price = preClose;
  let totalVolume = 0;
  let totalAmount = 0;

  const minutes = generateTradingMinutes();

  for (let i = 0; i < minutes.length; i++) {
    const volatility = (Math.random() - 0.48) * preClose * 0.005;
    price = Math.max(preClose * 0.9, Math.min(preClose * 1.1, price + volatility));
    const vol = Math.floor(Math.random() * 500 + 100);
    totalVolume += vol;
    totalAmount += vol * price;

    data.push({
      time: minutes[i],
      price: Math.round(price * 100) / 100,
      avgPrice: Math.round((totalAmount / totalVolume) * 100) / 100,
      volume: vol,
      amount: Math.round(vol * price),
    });
  }
  return data;
}

function generateTradingMinutes(): string[] {
  const minutes: string[] = [];
  // 9:30 - 11:30
  for (let h = 9; h <= 11; h++) {
    const startM = h === 9 ? 30 : 0;
    const endM = h === 11 ? 30 : 59;
    for (let m = startM; m <= endM; m++) {
      minutes.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
    }
  }
  // 13:00 - 15:00
  for (let h = 13; h <= 14; h++) {
    for (let m = 0; m <= 59; m++) {
      minutes.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
    }
  }
  minutes.push('15:00');
  return minutes;
}

// 生成K线数据
export function generateKLineData(days: number = 120, basePrice: number = 10): KLineData[] {
  const data: KLineData[] = [];
  let price = basePrice;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    // 跳过周末
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    const change = (Math.random() - 0.48) * price * 0.04;
    const open = price + (Math.random() - 0.5) * price * 0.02;
    const close = price + change;
    const high = Math.max(open, close) + Math.random() * price * 0.015;
    const low = Math.min(open, close) - Math.random() * price * 0.015;
    const volume = Math.floor(Math.random() * 200000 + 50000);

    data.push({
      date: date.toISOString().slice(0, 10),
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume,
      amount: Math.round(volume * (open + close) / 2),
    });

    price = close;
  }
  return data;
}

// 生成五档盘口
export function generateOrderBook(currentPrice: number): OrderBook {
  const asks: { price: number; volume: number; orderCount: number }[] = [];
  const bids: { price: number; volume: number; orderCount: number }[] = [];

  for (let i = 0; i < 5; i++) {
    asks.push({
      price: Math.round((currentPrice + (i + 1) * 0.01) * 100) / 100,
      volume: Math.floor(Math.random() * 5000 + 500),
      orderCount: Math.floor(Math.random() * 100 + 10),
    });
    bids.push({
      price: Math.round((currentPrice - i * 0.01) * 100) / 100,
      volume: Math.floor(Math.random() * 5000 + 500),
      orderCount: Math.floor(Math.random() * 100 + 10),
    });
  }

  return { symbol: '300083', asks, bids, timestamp: Date.now() };
}

// 生成资金流向数据
export function generateMoneyFlow(): MoneyFlowData {
  const mainInflow = Math.floor(Math.random() * 20000 + 5000);
  const mainOutflow = Math.floor(Math.random() * 18000 + 4000);
  return {
    symbol: '300083',
    mainInflow,
    mainOutflow,
    mainNet: mainInflow - mainOutflow,
    superLargeNet: Math.floor(Math.random() * 5000 - 2000),
    largeNet: Math.floor(Math.random() * 3000 - 1000),
    mediumNet: Math.floor(Math.random() * 2000 - 1000),
    smallNet: Math.floor(Math.random() * 1000 - 500),
  };
}

// 生成成交明细
export function generateTradeRecords(count: number = 20): TradeRecord[] {
  const records: TradeRecord[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const time = new Date(now.getTime() - i * 3000);
    records.push({
      time: time.toTimeString().slice(0, 8),
      price: Math.round((11.93 + (Math.random() - 0.5) * 0.1) * 100) / 100,
      volume: Math.floor(Math.random() * 200 + 10),
      direction: Math.random() > 0.5 ? 'buy' : 'sell',
    });
  }
  return records;
}
