/**
 * Mock Chart Data Generator
 *
 * Generates realistic dummy OHLCV data for testing when backend is unavailable
 */

export interface OHLCVCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface ChartMarker {
  time: number;
  position: string;
  color: string;
  shape: string;
  text: string;
}

export interface ChartDataResponse {
  symbol: string;
  timeframe: string;
  candles: OHLCVCandle[];
  markers: ChartMarker[] | null;
  indicators: Record<string, unknown> | null;
  source: string;
  _isMock?: boolean; // Flag to indicate mock data
}

/**
 * Get timeframe duration in milliseconds
 */
function getTimeframeDuration(timeframe: string): number {
  const timeframeMap: Record<string, number> = {
    "1m": 60 * 1000,
    "5m": 5 * 60 * 1000,
    "15m": 15 * 60 * 1000,
    "1h": 60 * 60 * 1000,
    "4h": 4 * 60 * 60 * 1000,
    "1d": 24 * 60 * 60 * 1000,
  };
  return timeframeMap[timeframe] || 60 * 60 * 1000; // Default to 1h
}

/**
 * Get base price for symbol (realistic starting prices)
 */
function getBasePrice(symbol: string): number {
  const priceMap: Record<string, number> = {
    bitcoin: 45000,
    ethereum: 2500,
    binancecoin: 300,
    cardano: 0.5,
    solana: 100,
  };
  return priceMap[symbol.toLowerCase()] || 100;
}

/**
 * Generate realistic OHLCV candle data
 */
export function generateMockChartData(
  symbol: string,
  timeframe: string,
  source: string,
  includeAlerts: boolean = false,
  includeML: boolean = false,
  candleCount: number = 200
): ChartDataResponse {
  const basePrice = getBasePrice(symbol);
  const timeframeDuration = getTimeframeDuration(timeframe);
  const now = Date.now();
  const candles: OHLCVCandle[] = [];

  // Generate candles going back in time
  let currentPrice = basePrice;
  let trend = 1; // 1 for up, -1 for down
  let volatility = 0.02; // 2% volatility

  for (let i = candleCount - 1; i >= 0; i--) {
    const time = now - i * timeframeDuration;

    // Random walk with some trend
    const randomChange = (Math.random() - 0.5) * volatility;
    const trendComponent = trend * 0.001; // Small trend component

    // Occasionally reverse trend
    if (Math.random() < 0.1) {
      trend *= -1;
    }

    // Calculate OHLC
    const open = currentPrice;
    const change = open * (randomChange + trendComponent);
    const close = open + change;

    // High and low with wicks
    const bodyRange = Math.abs(close - open);
    const wickSize = bodyRange * (0.3 + Math.random() * 0.4); // 30-70% wick

    const high = Math.max(open, close) + Math.random() * wickSize;
    const low = Math.min(open, close) - Math.random() * wickSize;

    // Volume (higher volume on larger moves)
    const priceChangePercent = Math.abs(change / open);
    const baseVolume = 1000000 + Math.random() * 2000000;
    const volume = baseVolume * (1 + priceChangePercent * 2);

    candles.push({
      time: Math.floor(time / 1000), // Convert to seconds for TradingView
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Math.floor(volume),
    });

    // Update current price for next candle
    currentPrice = close;

    // Adjust volatility slightly
    volatility = Math.max(
      0.01,
      Math.min(0.05, volatility + (Math.random() - 0.5) * 0.001)
    );
  }

  // Generate markers if alerts are enabled
  let markers: ChartMarker[] | null = null;
  if (includeAlerts) {
    markers = [];
    // Add 3-5 random alert markers
    const markerCount = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < markerCount; i++) {
      const randomCandleIndex = Math.floor(Math.random() * candles.length);
      const candle = candles[randomCandleIndex];
      const isBuy = Math.random() > 0.5;

      markers.push({
        time: candle.time,
        position: isBuy ? "belowBar" : "aboveBar",
        color: isBuy ? "#26a69a" : "#ef5350",
        shape: isBuy ? "arrowUp" : "arrowDown",
        text: isBuy ? "Buy Signal" : "Sell Signal",
      });
    }
  }

  // Generate indicators data
  const indicators: Record<string, unknown> | null = includeML
    ? {
        sma20: calculateSMA(
          candles.map((c) => c.close),
          20
        ),
        sma50: calculateSMA(
          candles.map((c) => c.close),
          50
        ),
        ema20: calculateEMA(
          candles.map((c) => c.close),
          20
        ),
        rsi: calculateRSI(
          candles.map((c) => c.close),
          14
        ),
        macd: calculateMACD(candles.map((c) => c.close)),
        bollinger: calculateBollingerBands(
          candles.map((c) => c.close),
          20,
          2
        ),
      }
    : null;

  return {
    symbol: symbol.toUpperCase(),
    timeframe,
    candles,
    markers,
    indicators,
    source: source || "mock",
  };
}

/**
 * Calculate Simple Moving Average
 */
function calculateSMA(data: number[], period: number): number[] {
  const sma: number[] = [];
  for (let i = period - 1; i < data.length; i++) {
    const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    sma.push(Number((sum / period).toFixed(2)));
  }
  return sma;
}

/**
 * Calculate Exponential Moving Average
 */
function calculateEMA(data: number[], period: number): number[] {
  const ema: number[] = [];
  const multiplier = 2 / (period + 1);

  // First EMA is SMA
  const firstSMA = data.slice(0, period).reduce((a, b) => a + b, 0) / period;
  ema.push(Number(firstSMA.toFixed(2)));

  // Calculate rest using EMA formula
  for (let i = period; i < data.length; i++) {
    const currentEMA =
      (data[i] - ema[ema.length - 1]) * multiplier + ema[ema.length - 1];
    ema.push(Number(currentEMA.toFixed(2)));
  }

  return ema;
}

/**
 * Calculate Relative Strength Index
 */
function calculateRSI(data: number[], period: number = 14): number[] {
  const rsi: number[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  // Calculate price changes
  for (let i = 1; i < data.length; i++) {
    const change = data[i] - data[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }

  // Calculate initial average gain and loss
  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  // First RSI value
  if (avgLoss === 0) {
    rsi.push(100);
  } else {
    const rs = avgGain / avgLoss;
    rsi.push(Number((100 - 100 / (1 + rs)).toFixed(2)));
  }

  // Calculate subsequent RSI values
  for (let i = period; i < gains.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;

    if (avgLoss === 0) {
      rsi.push(100);
    } else {
      const rs = avgGain / avgLoss;
      rsi.push(Number((100 - 100 / (1 + rs)).toFixed(2)));
    }
  }

  return rsi;
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 */
function calculateMACD(data: number[]): {
  macd: number[];
  signal: number[];
  histogram: number[];
} {
  const ema12 = calculateEMA(data, 12);
  const ema26 = calculateEMA(data, 26);

  // MACD line = EMA12 - EMA26
  const macd: number[] = [];
  const minLength = Math.min(ema12.length, ema26.length);
  const offset12 = data.length - ema12.length;
  const offset26 = data.length - ema26.length;

  for (let i = 0; i < minLength; i++) {
    macd.push(Number((ema12[i] - ema26[i]).toFixed(2)));
  }

  // Signal line = EMA of MACD (9 period)
  const signal = calculateEMA(macd, 9);

  // Histogram = MACD - Signal
  const histogram: number[] = [];
  const signalOffset = macd.length - signal.length;
  for (let i = 0; i < signal.length; i++) {
    histogram.push(Number((macd[i + signalOffset] - signal[i]).toFixed(2)));
  }

  return { macd, signal, histogram };
}

/**
 * Calculate Bollinger Bands
 */
function calculateBollingerBands(
  data: number[],
  period: number = 20,
  stdDev: number = 2
): {
  upper: number[];
  middle: number[];
  lower: number[];
} {
  const sma = calculateSMA(data, period);
  const upper: number[] = [];
  const lower: number[] = [];

  for (let i = period - 1; i < data.length; i++) {
    const slice = data.slice(i - period + 1, i + 1);
    const avg = sma[i - period + 1];
    const variance =
      slice.reduce((sum, price) => sum + Math.pow(price - avg, 2), 0) / period;
    const sd = Math.sqrt(variance);

    upper.push(Number((avg + stdDev * sd).toFixed(2)));
    lower.push(Number((avg - stdDev * sd).toFixed(2)));
  }

  return {
    upper,
    middle: sma,
    lower,
  };
}
