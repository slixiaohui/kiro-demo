// ========== 数字/文本格式化工具 ==========

/** 格式化价格 (保留2位小数) */
export function formatPrice(price: number): string {
  return price.toFixed(2);
}

/** 格式化涨跌幅 (带+/-号和%) */
export function formatPercent(percent: number): string {
  const sign = percent > 0 ? '+' : '';
  return `${sign}${percent.toFixed(2)}%`;
}

/** 格式化涨跌额 (带+/-号) */
export function formatChange(change: number): string {
  const sign = change > 0 ? '+' : '';
  return `${sign}${change.toFixed(2)}`;
}

/** 格式化成交量 (万手/亿手) */
export function formatVolume(volume: number): string {
  if (volume >= 10000) {
    return (volume / 10000).toFixed(2) + '万';
  }
  return volume.toString();
}

/** 格式化金额 (万/亿) */
export function formatAmount(amount: number): string {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + '亿';
  }
  return amount.toFixed(0) + '万';
}

/** 格式化大数字 (K/M/B) */
export function formatLargeNumber(num: number): string {
  if (num >= 1e8) return (num / 1e8).toFixed(2) + '亿';
  if (num >= 1e4) return (num / 1e4).toFixed(2) + '万';
  return num.toFixed(0);
}

/** 获取涨跌颜色类名 */
export function getPriceColorClass(change: number): string {
  if (change > 0) return 'price-up';
  if (change < 0) return 'price-down';
  return 'price-flat';
}

/** 获取当前时间字符串 HH:MM:SS */
export function formatTime(date: Date = new Date()): string {
  return date.toTimeString().slice(0, 8);
}

/** 判断是否在交易时间内 */
export function isMarketOpen(): boolean {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const t = h * 60 + m;
  // 9:30-11:30, 13:00-15:00
  return (t >= 570 && t <= 690) || (t >= 780 && t <= 900);
}
