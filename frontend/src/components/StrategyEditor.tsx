/**
 * StrategyEditor Component
 *
 * Code editor for custom trading strategies with backtesting
 * Strategies are written in Python and executed on the backend
 */

import React, { useState } from "react";
import axios from "axios";

const API_BASE_URL =
  window.location.protocol + "//" + window.location.hostname + ":8000";

interface StrategyEditorProps {
  symbol: string;
  theme?: "light" | "dark";
}

interface BacktestResult {
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  win_rate: number;
  total_return: number;
  total_return_percent: number;
  sharpe_ratio: number;
  max_drawdown: number;
  avg_trade_return: number;
  trades: Array<{
    timestamp: number;
    side: string;
    price: number;
    quantity: number;
    pnl: number;
  }>;
}

const DEFAULT_STRATEGY = `# Custom Trading Strategy
# Available indicators: sma, ema, rsi, macd, bollinger_bands
# Available data: close, open, high, low, volume

def strategy(data):
    """
    Define your trading strategy

    Args:
        data: DataFrame with columns [time, open, high, low, close, volume]

    Returns:
        signals: List of {'time': timestamp, 'side': 'buy'|'sell', 'quantity': float}
    """
    signals = []

    # Example: Simple SMA crossover strategy
    data['sma_fast'] = data['close'].rolling(window=20).mean()
    data['sma_slow'] = data['close'].rolling(window=50).mean()

    for i in range(1, len(data)):
        # Buy signal: fast SMA crosses above slow SMA
        if (data['sma_fast'].iloc[i] > data['sma_slow'].iloc[i] and
            data['sma_fast'].iloc[i-1] <= data['sma_slow'].iloc[i-1]):
            signals.append({
                'time': data['time'].iloc[i],
                'side': 'buy',
                'quantity': 1.0
            })

        # Sell signal: fast SMA crosses below slow SMA
        elif (data['sma_fast'].iloc[i] < data['sma_slow'].iloc[i] and
              data['sma_fast'].iloc[i-1] >= data['sma_slow'].iloc[i-1]):
            signals.append({
                'time': data['time'].iloc[i],
                'side': 'sell',
                'quantity': 1.0
            })

    return signals
`;

export const StrategyEditor: React.FC<StrategyEditorProps> = ({
  symbol,
  theme = "dark",
}) => {
  const [code, setCode] = useState(DEFAULT_STRATEGY);
  const [strategyName, setStrategyName] = useState("My Strategy");
  const [backtesting, setBacktesting] = useState(false);
  const [backtestResult, setBacktestResult] = useState<BacktestResult | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  // Theme is now handled by TailwindCSS classes

  const handleBacktest = async () => {
    setBacktesting(true);
    setError(null);
    setBacktestResult(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/strategy/backtest`,
        {
          strategy_code: code,
          symbol,
          timeframe: "1h",
          start_date: new Date(
            Date.now() - 90 * 24 * 60 * 60 * 1000
          ).toISOString(), // 90 days ago
          end_date: new Date().toISOString(),
          initial_balance: 10000,
        },
        { timeout: 60000 } // 60 second timeout for backtest
      );

      setBacktestResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Backtest failed");
    } finally {
      setBacktesting(false);
    }
  };

  const handleSaveStrategy = () => {
    // Save strategy to localStorage
    const strategies = JSON.parse(
      localStorage.getItem("trading-strategies") || "[]"
    );
    strategies.push({
      id: Date.now().toString(),
      name: strategyName,
      code,
      created_at: new Date().toISOString(),
    });
    localStorage.setItem("trading-strategies", JSON.stringify(strategies));
    alert(`Strategy "${strategyName}" saved!`);
  };

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? "+" : "";
    return `${sign}${value.toFixed(2)}%`;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="bg-dark-bg-secondary border border-dark-border-primary rounded-lg overflow-hidden text-dark-text-secondary">
      {/* Header */}
      <div className="p-4 bg-dark-bg-tertiary border-b border-dark-border-primary flex items-center justify-between">
        <div className="flex-1 mr-4">
          <input
            type="text"
            value={strategyName}
            onChange={(e) => setStrategyName(e.target.value)}
            placeholder="Strategy Name"
            className="w-full px-3 py-2 bg-dark-bg-primary border border-dark-border-primary rounded text-dark-text-secondary text-sm font-bold focus:outline-none focus:ring-2 focus:ring-dark-accent-blue"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSaveStrategy}
            className="px-4 py-2 bg-green-500 border-none rounded text-white cursor-pointer text-sm font-bold hover:bg-green-600 transition-colors"
          >
            💾 Save
          </button>
          <button
            onClick={handleBacktest}
            disabled={backtesting}
            className={`px-4 py-2 border-none rounded text-white text-sm font-bold transition-colors ${
              backtesting
                ? "bg-gray-500 cursor-not-allowed"
                : "bg-blue-500 cursor-pointer hover:bg-blue-600"
            }`}
          >
            {backtesting ? "⏳ Running..." : "▶️ Backtest"}
          </button>
        </div>
      </div>

      {/* Code Editor */}
      <div className="flex flex-col h-[600px]">
        <div className="flex-1 flex flex-col border-b border-dark-border-primary">
          <div className="px-4 py-2 bg-dark-bg-tertiary border-b border-dark-border-primary text-xs font-bold text-dark-text-tertiary">
            Strategy Code (Python)
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="flex-1 p-4 bg-dark-bg-primary border-none text-dark-text-secondary text-sm font-mono leading-relaxed resize-none outline-none"
          />
        </div>

        {/* Results Panel */}
        <div className="flex-1 flex flex-col overflow-y-auto bg-dark-bg-tertiary">
          <div className="px-4 py-2 bg-dark-bg-tertiary border-b border-dark-border-primary text-xs font-bold text-dark-text-tertiary">
            Backtest Results
          </div>

          <div className="p-4">
            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500 rounded text-red-400 text-sm mb-4">
                <strong>Error:</strong> {error}
              </div>
            )}

            {backtestResult && (
              <div className="flex flex-col gap-4">
                {/* Performance Metrics */}
                <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
                  <div className="p-3 bg-dark-bg-secondary rounded">
                    <div className="text-[11px] text-dark-text-tertiary mb-1">
                      Total Return
                    </div>
                    <div
                      className={`text-lg font-bold ${
                        backtestResult.total_return >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {formatCurrency(backtestResult.total_return)}
                    </div>
                    <div
                      className={`text-xs ${
                        backtestResult.total_return_percent >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {formatPercent(backtestResult.total_return_percent)}
                    </div>
                  </div>

                  <div className="p-3 bg-dark-bg-secondary rounded">
                    <div className="text-[11px] text-dark-text-tertiary mb-1">
                      Win Rate
                    </div>
                    <div className="text-lg font-bold">
                      {backtestResult.win_rate.toFixed(1)}%
                    </div>
                    <div className="text-xs text-dark-text-tertiary">
                      {backtestResult.winning_trades}W /{" "}
                      {backtestResult.losing_trades}L
                    </div>
                  </div>

                  <div className="p-3 bg-dark-bg-secondary rounded">
                    <div className="text-[11px] text-dark-text-tertiary mb-1">
                      Sharpe Ratio
                    </div>
                    <div className="text-lg font-bold">
                      {backtestResult.sharpe_ratio.toFixed(2)}
                    </div>
                  </div>

                  <div className="p-3 bg-dark-bg-secondary rounded">
                    <div className="text-[11px] text-dark-text-tertiary mb-1">
                      Max Drawdown
                    </div>
                    <div className="text-lg font-bold text-red-400">
                      {formatPercent(backtestResult.max_drawdown)}
                    </div>
                  </div>

                  <div className="p-3 bg-dark-bg-secondary rounded">
                    <div className="text-[11px] text-dark-text-tertiary mb-1">
                      Total Trades
                    </div>
                    <div className="text-lg font-bold">
                      {backtestResult.total_trades}
                    </div>
                  </div>

                  <div className="p-3 bg-dark-bg-secondary rounded">
                    <div className="text-[11px] text-dark-text-tertiary mb-1">
                      Avg Trade Return
                    </div>
                    <div
                      className={`text-lg font-bold ${
                        backtestResult.avg_trade_return >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {formatCurrency(backtestResult.avg_trade_return)}
                    </div>
                  </div>
                </div>

                {/* Trade History */}
                {backtestResult.trades.length > 0 && (
                  <div>
                    <div className="text-sm font-bold mb-2 text-dark-text-secondary">
                      Trade History (Last 10)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-dark-border-primary">
                            <th className="p-2 text-left">Time</th>
                            <th className="p-2 text-left">Side</th>
                            <th className="p-2 text-right">Price</th>
                            <th className="p-2 text-right">Qty</th>
                            <th className="p-2 text-right">P&L</th>
                          </tr>
                        </thead>
                        <tbody>
                          {backtestResult.trades
                            .slice(-10)
                            .reverse()
                            .map((trade, idx) => (
                              <tr
                                key={idx}
                                className="border-b border-dark-border-primary"
                              >
                                <td className="p-2">
                                  {new Date(
                                    trade.timestamp * 1000
                                  ).toLocaleDateString()}
                                </td>
                                <td
                                  className={`p-2 uppercase ${
                                    trade.side === "buy"
                                      ? "text-green-400"
                                      : "text-red-400"
                                  }`}
                                >
                                  {trade.side}
                                </td>
                                <td className="p-2 text-right">
                                  {formatCurrency(trade.price)}
                                </td>
                                <td className="p-2 text-right">
                                  {trade.quantity}
                                </td>
                                <td
                                  className={`p-2 text-right font-bold ${
                                    trade.pnl >= 0
                                      ? "text-green-400"
                                      : "text-red-400"
                                  }`}
                                >
                                  {formatCurrency(trade.pnl)}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!backtestResult && !error && (
              <div className="text-center py-10 px-5 text-dark-text-tertiary text-sm">
                Click &quot;Backtest&quot; to test your strategy against
                historical data
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="px-4 py-3 bg-dark-bg-secondary border-t border-dark-border-primary text-[11px] text-dark-text-tertiary leading-relaxed">
        <strong>💡 Tips:</strong> Use pandas DataFrame methods for indicators.
        Available: close, open, high, low, volume columns. Return signals as
        list of dicts with time, side (&apos;buy&apos;/&apos;sell&apos;), and
        quantity.
      </div>
    </div>
  );
};
