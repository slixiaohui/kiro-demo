// ========== 行情数据类型定义 ==========

export interface StockQuote {
  symbol: string;       // 股票代码
  name: string;         // 名称
  price: number;        // 当前价
  change: number;       // 涨跌额
  changePercent: number;// 涨跌幅(%)
  open: number;         // 开盘价
  high: number;         // 最高价
  low: number;          // 最低价
  preClose: number;     // 昨收
  volume: number;       // 成交量(手)
  amount: number;       // 成交额(万)
  turnoverRate: number; // 换手率(%)
  timestamp: number;    // 时间戳
}

export interface OrderBookLevel {
  price: number;
  volume: number;       // 手
  orderCount: number;   // 笔数
}

export interface OrderBook {
  symbol: string;
  asks: OrderBookLevel[];  // 卖一~卖五 (index 0 = 卖一)
  bids: OrderBookLevel[];  // 买一~买五 (index 0 = 买一)
  timestamp: number;
}

export interface MinuteData {
  time: string;         // "09:30"
  price: number;
  avgPrice: number;
  volume: number;       // 当分钟成交量
  amount: number;
}

export interface KLineData {
  date: string;         // "2026-05-18"
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  amount: number;
}

export interface MoneyFlowData {
  symbol: string;
  mainInflow: number;   // 主力流入(万)
  mainOutflow: number;  // 主力流出(万)
  mainNet: number;      // 主力净额
  superLargeNet: number;// 超大单净额
  largeNet: number;     // 大单净额
  mediumNet: number;    // 中单净额
  smallNet: number;     // 小单净额
}

export interface SectorData {
  name: string;
  changePercent: number;
  limitUpCount: number;
  leadStock: string;
}

export interface TradeRecord {
  time: string;
  price: number;
  volume: number;
  direction: 'buy' | 'sell' | 'neutral';
}

export type ChartPeriod = '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month';
