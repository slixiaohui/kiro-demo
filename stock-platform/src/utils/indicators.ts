// ========== 技术指标计算 ==========
import { KLineData } from '../types/market';

export interface MACDResult {
  dif: number[];
  dea: number[];
  macd: number[];  // 柱状图 = (DIF - DEA) * 2
}

export interface KDJResult {
  k: number[];
  d: number[];
  j: number[];
}

export interface BOLLResult {
  upper: number[];
  middle: number[];
  lower: number[];
}

/** 计算EMA */
function ema(data: number[], period: number): number[] {
  const result: number[] = [];
  const multiplier = 2 / (period + 1);
  result[0] = data[0];
  for (let i = 1; i < data.length; i++) {
    result[i] = (data[i] - result[i - 1]) * multiplier + result[i - 1];
  }
  return result;
}

/** 计算MA均线 */
export function calculateMA(data: KLineData[], period: number): (number | null)[] {
  const result: (number | null)[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(null);
    } else {
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) {
        sum += data[j].close;
      }
      result.push(sum / period);
    }
  }
  return result;
}

/** 计算MACD (12, 26, 9) */
export function calculateMACD(
  data: KLineData[],
  shortPeriod = 12,
  longPeriod = 26,
  signalPeriod = 9
): MACDResult {
  const closes = data.map(d => d.close);
  const emaShort = ema(closes, shortPeriod);
  const emaLong = ema(closes, longPeriod);

  const dif = emaShort.map((v, i) => v - emaLong[i]);
  const dea = ema(dif, signalPeriod);
  const macd = dif.map((v, i) => (v - dea[i]) * 2);

  return { dif, dea, macd };
}

/** 计算KDJ (9, 3, 3) */
export function calculateKDJ(data: KLineData[], period = 9): KDJResult {
  const k: number[] = [];
  const d: number[] = [];
  const j: number[] = [];

  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - period + 1);
    let highest = -Infinity;
    let lowest = Infinity;

    for (let n = start; n <= i; n++) {
      highest = Math.max(highest, data[n].high);
      lowest = Math.min(lowest, data[n].low);
    }

    const rsv = highest === lowest ? 50 : ((data[i].close - lowest) / (highest - lowest)) * 100;

    if (i === 0) {
      k.push(50);
      d.push(50);
    } else {
      k.push((2 / 3) * k[i - 1] + (1 / 3) * rsv);
      d.push((2 / 3) * d[i - 1] + (1 / 3) * k[i]);
    }
    j.push(3 * k[i] - 2 * d[i]);
  }

  return { k, d, j };
}

/** 计算RSI */
export function calculateRSI(data: KLineData[], period = 14): number[] {
  const result: number[] = [];
  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 0; i < data.length; i++) {
    if (i === 0) {
      result.push(50);
      continue;
    }
    const change = data[i].close - data[i - 1].close;
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;

    if (i <= period) {
      avgGain += gain / period;
      avgLoss += loss / period;
    } else {
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
    }

    if (avgLoss === 0) {
      result.push(100);
    } else {
      result.push(100 - 100 / (1 + avgGain / avgLoss));
    }
  }
  return result;
}

/** 计算BOLL (20, 2) */
export function calculateBOLL(data: KLineData[], period = 20, multiplier = 2): BOLLResult {
  const upper: number[] = [];
  const middle: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      middle.push(data[i].close);
      upper.push(data[i].close);
      lower.push(data[i].close);
    } else {
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) {
        sum += data[j].close;
      }
      const ma = sum / period;

      let variance = 0;
      for (let j = i - period + 1; j <= i; j++) {
        variance += (data[j].close - ma) ** 2;
      }
      const std = Math.sqrt(variance / period);

      middle.push(ma);
      upper.push(ma + multiplier * std);
      lower.push(ma - multiplier * std);
    }
  }

  return { upper, middle, lower };
}
