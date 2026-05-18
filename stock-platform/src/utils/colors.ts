// ========== A股暗色主题配色 ==========

export const COLORS = {
  // 背景色
  bgPrimary: '#1a1a2e',      // 主背景
  bgSecondary: '#16213e',    // 次级背景
  bgPanel: '#0f0f23',        // 面板背景
  bgHeader: '#1a1a3e',       // 头部背景
  bgHover: '#2a2a4e',        // 悬停背景
  bgSelected: '#3a3a5e',     // 选中背景

  // 涨跌色 (A股: 红涨绿跌)
  up: '#ff4757',             // 涨 - 红色
  upLight: '#ff6b7a',        // 涨 - 浅红
  upBg: 'rgba(255, 71, 87, 0.1)', // 涨背景
  down: '#2ed573',           // 跌 - 绿色
  downLight: '#7bed9f',      // 跌 - 浅绿
  downBg: 'rgba(46, 213, 115, 0.1)', // 跌背景
  flat: '#ffa502',           // 平 - 黄色

  // 文本色
  textPrimary: '#e8e8e8',    // 主文本
  textSecondary: '#a0a0b0',  // 次级文本
  textMuted: '#6c6c8a',      // 弱文本
  textHighlight: '#ffffff',  // 高亮文本

  // 图表色
  chartLine: '#ffffff',      // K线/分时主线
  chartAvg: '#ffa502',       // 均线
  chartGrid: '#2a2a4a',      // 网格线
  chartCrosshair: '#888',    // 十字线
  volumeUp: 'rgba(255, 71, 87, 0.6)',
  volumeDown: 'rgba(46, 213, 115, 0.6)',

  // MA均线颜色
  ma5: '#ffa502',
  ma10: '#1e90ff',
  ma20: '#ff6b9d',
  ma30: '#2ed573',

  // MACD颜色
  macdDIF: '#ffffff',
  macdDEA: '#ffa502',
  macdPositive: '#ff4757',
  macdNegative: '#2ed573',

  // 边框色
  border: '#2a2a4a',
  borderLight: '#3a3a5a',

  // 特殊色
  warning: '#ffa502',
  info: '#1e90ff',
  accent: '#e056fd',
} as const;
