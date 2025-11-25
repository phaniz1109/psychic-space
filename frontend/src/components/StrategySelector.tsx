/**
 * StrategySelector Component
 *
 * Manages saved trading strategies: select, activate, delete
 * Executes selected strategy and displays signals on chart
 */

import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE_URL =
  window.location.protocol + "//" + window.location.hostname + ":8000";

interface Strategy {
  id: string;
  name: string;
  code: string;
  created_at: string;
}

interface StrategySelectorProps {
  symbol: string;
  timeframe: string;
  onStrategySignals: (signals: any[]) => void;
  onStrategyChange: (strategy: Strategy | null) => void;
  theme?: "light" | "dark";
}

export const StrategySelector: React.FC<StrategySelectorProps> = ({
  symbol,
  timeframe,
  onStrategySignals,
  onStrategyChange,
  theme = "dark",
}) => {
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [activeStrategy, setActiveStrategy] = useState<Strategy | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Theme is now handled by TailwindCSS classes

  // Load strategies from localStorage
  useEffect(() => {
    loadStrategies();
  }, []);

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

  const handleActivateStrategy = async (strategy: Strategy) => {
    if (activeStrategy?.id === strategy.id) {
      // Deactivate
      setActiveStrategy(null);
      onStrategyChange(null);
      onStrategySignals([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/strategy/execute`,
        {
          strategy_code: strategy.code,
          symbol,
          timeframe,
        },
        { timeout: 30000 }
      );

      setActiveStrategy(strategy);
      onStrategyChange(strategy);
      onStrategySignals(response.data.signals || []);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Execution failed");
      setActiveStrategy(null);
      onStrategyChange(null);
      onStrategySignals([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStrategy = (strategyId: string) => {
    if (!confirm("Are you sure you want to delete this strategy?")) {
      return;
    }

    const updatedStrategies = strategies.filter((s) => s.id !== strategyId);
    localStorage.setItem(
      "trading-strategies",
      JSON.stringify(updatedStrategies)
    );
    setStrategies(updatedStrategies);

    // If deleted strategy was active, deactivate it
    if (activeStrategy?.id === strategyId) {
      setActiveStrategy(null);
      onStrategyChange(null);
      onStrategySignals([]);
    }
  };

  // Re-execute active strategy when symbol or timeframe changes
  useEffect(() => {
    if (activeStrategy) {
      handleActivateStrategy(activeStrategy);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, timeframe]);

  if (strategies.length === 0) {
    return (
      <div className="p-3 bg-dark-bg-tertiary border border-dark-border-primary rounded text-sm text-dark-text-tertiary text-center">
        No saved strategies. Create one in the Strategy Editor.
      </div>
    );
  }

  return (
    <div className="bg-dark-bg-secondary border border-dark-border-primary rounded-lg overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-dark-bg-tertiary border-b border-dark-border-primary text-sm font-bold text-dark-text-secondary flex items-center justify-between">
        <span>📊 My Strategies</span>
        <button
          onClick={loadStrategies}
          className="px-2 py-1 bg-transparent border border-dark-border-primary rounded text-dark-text-secondary cursor-pointer text-[11px] hover:bg-dark-bg-hover transition-colors"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="px-4 py-3 bg-red-500/20 border-b border-red-500 text-red-400 text-xs">
          ⚠️ {error}
        </div>
      )}

      {/* Strategy list */}
      <div className="max-h-[300px] overflow-y-auto">
        {strategies.map((strategy) => {
          const isActive = activeStrategy?.id === strategy.id;

          return (
            <div
              key={strategy.id}
              className={`px-4 py-3 border-b border-dark-border-primary transition-colors flex items-center justify-between ${
                isActive
                  ? "bg-dark-bg-hover"
                  : "bg-transparent hover:bg-dark-bg-hover"
              } ${loading ? "cursor-wait" : "cursor-pointer"}`}
            >
              <div
                onClick={() => handleActivateStrategy(strategy)}
                className="flex-1"
              >
                <div className="text-sm font-bold text-dark-text-secondary mb-1 flex items-center gap-2">
                  {isActive && <span className="text-green-500">●</span>}
                  {strategy.name}
                </div>
                <div className="text-[11px] text-dark-text-tertiary">
                  Created: {new Date(strategy.created_at).toLocaleDateString()}
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteStrategy(strategy.id);
                }}
                disabled={loading}
                className={`px-3 py-1.5 bg-red-500/20 border border-red-500 rounded text-red-400 text-[11px] font-bold transition-colors ${
                  loading
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer hover:bg-red-500/30"
                }`}
              >
                🗑️ Delete
              </button>
            </div>
          );
        })}
      </div>

      {/* Active strategy indicator */}
      {activeStrategy && (
        <div className="px-4 py-3 bg-green-500/20 border-t border-green-500 text-xs text-green-400 flex items-center gap-2">
          <span className="text-base">✓</span>
          <span>
            <strong>{activeStrategy.name}</strong> is active
          </span>
        </div>
      )}

      {/* Loading indicator */}
      {loading && (
        <div className="px-4 py-3 bg-dark-bg-tertiary border-t border-dark-border-primary text-xs text-dark-text-tertiary text-center">
          ⏳ Executing strategy...
        </div>
      )}
    </div>
  );
};
