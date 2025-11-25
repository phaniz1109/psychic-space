/**
 * ChartControls Component
 *
 * Control panel for chart configuration:
 * - Timeframe selection
 * - Data source switching (broker vs fallback)
 * - Feature toggles (alerts, ML)
 * - Strategy selection
 */

import React, { useState, useEffect } from "react";

interface Strategy {
  id: string;
  name: string;
  code: string;
  created_at: string;
}

interface ChartControlsProps {
  symbol: string;
  timeframe: string;
  source: string;
  onTimeframeChange: (timeframe: string) => void;
  onSourceChange: (source: string) => void;
  enableAlerts: boolean;
  enableML: boolean;
  onStrategySelect?: (strategy: Strategy | null) => void;
  activeStrategyId?: string | null;
}

const TIMEFRAMES = [
  { value: "1m", label: "1m" },
  { value: "5m", label: "5m" },
  { value: "15m", label: "15m" },
  { value: "1h", label: "1h" },
  { value: "4h", label: "4h" },
  { value: "1d", label: "1d" },
];

const DATA_SOURCES = [
  { value: "coingecko", label: "CoinGecko" },
  { value: "kraken", label: "Kraken" },
  { value: "coinbase", label: "Coinbase" },
  { value: "binance", label: "Binance" },
  { value: "gemini", label: "Gemini" },
];

export const ChartControls: React.FC<ChartControlsProps> = ({
  symbol,
  timeframe,
  source,
  onTimeframeChange,
  onSourceChange,
  enableAlerts,
  enableML,
  onStrategySelect,
  activeStrategyId,
}) => {
  const [strategies, setStrategies] = useState<Strategy[]>([]);

  // Load strategies from localStorage
  useEffect(() => {
    const loadStrategies = () => {
      try {
        const savedStrategies = JSON.parse(
          localStorage.getItem("trading-strategies") || "[]"
        );
        setStrategies(savedStrategies);
      } catch (err) {
        console.error("Failed to load strategies:", err);
        setStrategies([]);
      }
    };

    loadStrategies();

    // Listen for storage changes to update when strategies are saved
    const handleStorageChange = () => loadStrategies();
    window.addEventListener("storage", handleStorageChange);

    // Also listen for custom event when strategies change in same window
    window.addEventListener("strategies-changed", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("strategies-changed", handleStorageChange);
    };
  }, []);

  const handleStrategyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const strategyId = e.target.value;
    if (!onStrategySelect) return;

    if (strategyId === "") {
      onStrategySelect(null);
    } else {
      const strategy = strategies.find((s) => s.id === strategyId);
      if (strategy) {
        onStrategySelect(strategy);
      }
    }
  };

  return (
    <div className="flex gap-6 mb-4 py-2 px-2 border-b border-dark-border-primary items-center flex-wrap rounded-lg min-w-fit">
      <div className="flex items-center gap-2">
        <label className="text-3xl font-semibold text-dark-text-primary">
          {symbol}
        </label>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-dark-text-tertiary">
          Timeframe:
        </label>
        <div className="flex gap-1">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.value}
              className={`px-3 py-1 text-xs font-medium rounded transition-all ${
                timeframe === tf.value
                  ? "bg-dark-accent-blue text-white border border-dark-accent-blue"
                  : "bg-dark-bg-tertiary text-dark-text-secondary border border-dark-border-secondary hover:bg-dark-bg-hover"
              }`}
              onClick={() => onTimeframeChange(tf.value)}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-dark-text-tertiary">
          Source:
        </label>
        <select
          value={source}
          onChange={(e) => onSourceChange(e.target.value)}
          className="px-3 py-1 bg-dark-bg-tertiary border border-dark-border-secondary rounded text-dark-text-secondary text-sm cursor-pointer hover:bg-dark-bg-hover transition-colors focus:outline-none focus:ring-2 focus:ring-dark-accent-blue"
        >
          {DATA_SOURCES.map((src) => (
            <option key={src.value} value={src.value}>
              {src.label}
            </option>
          ))}
        </select>
      </div>

      {/* Strategy Selector */}
      {onStrategySelect && (
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-dark-text-tertiary">
            Strategy:
          </label>
          <select
            value={activeStrategyId || ""}
            onChange={handleStrategyChange}
            className="px-3 py-1 bg-dark-bg-tertiary border border-dark-border-secondary rounded text-dark-text-secondary text-sm cursor-pointer hover:bg-dark-bg-hover transition-colors focus:outline-none focus:ring-2 focus:ring-dark-accent-blue"
          >
            <option value="">No Strategy</option>
            {strategies.map((strategy) => (
              <option key={strategy.id} value={strategy.id}>
                {strategy.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex items-center gap-2 ml-auto">
        {enableAlerts && (
          <span className="px-3 py-3 rounded text-xs font-medium bg-blue-500/20 text-blue-400">
            📍 Resonance Alerts
          </span>
        )}
        {enableML && (
          <span className="px-3 py-1 rounded text-xs font-medium bg-green-500/20 text-green-400">
            🤖 ML Predictions
          </span>
        )}
        {activeStrategyId && (
          <span className="px-3 py-1 rounded text-xs font-medium bg-purple-500/20 text-purple-400">
            ⚡ Strategy Active
          </span>
        )}
      </div>
    </div>
  );
};
