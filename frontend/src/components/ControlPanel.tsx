/**
 * ControlPanel Component
 *
 * Main control panel for the application with:
 * - Symbol selector
 * - Feature toggles (Alerts, ML, Paper Trading, Strategy Editor, Pine Script Editor)
 */

import React from "react";

interface ControlPanelProps {
  symbol: string;
  onSymbolChange: (symbol: string) => void;
  enableAlerts: boolean;
  onEnableAlertsChange: (enabled: boolean) => void;
  enableML: boolean;
  onEnableMLChange: (enabled: boolean) => void;
  showPaperTrading: boolean;
  onShowPaperTradingChange: (show: boolean) => void;
  showStrategyEditor: boolean;
  onShowStrategyEditorChange: (show: boolean) => void;
  showPineScriptEditor: boolean;
  onShowPineScriptEditorChange: (show: boolean) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  symbol,
  onSymbolChange,
  enableAlerts,
  onEnableAlertsChange,
  enableML,
  onEnableMLChange,
  showPaperTrading,
  onShowPaperTradingChange,
  showStrategyEditor,
  onShowStrategyEditorChange,
  showPineScriptEditor,
  onShowPineScriptEditorChange,
}) => {
  return (
    <div className="flex gap-8 mb-6 p-4 bg-dark-bg-secondary rounded-lg items-center shadow-lg">
      <div className="flex items-center gap-2">
        <label className="font-medium text-dark-text-secondary">Symbol:</label>
        <select
          value={symbol}
          onChange={(e) => onSymbolChange(e.target.value)}
          className="px-4 py-2 bg-dark-bg-tertiary border border-dark-border-secondary rounded text-dark-text-secondary text-sm cursor-pointer hover:bg-dark-bg-hover transition-colors focus:outline-none focus:ring-2 focus:ring-dark-accent-blue"
        >
          <option value="bitcoin">Bitcoin (BTC)</option>
          <option value="ethereum">Ethereum (ETH)</option>
          <option value="binancecoin">Binance Coin (BNB)</option>
          <option value="cardano">Cardano (ADA)</option>
          <option value="solana">Solana (SOL)</option>
        </select>
      </div>

      <div className="flex gap-6">
        <label className="flex items-center gap-2 cursor-pointer text-dark-text-secondary hover:text-dark-text-primary transition-colors">
          <input
            type="checkbox"
            checked={enableAlerts}
            onChange={(e) => onEnableAlertsChange(e.target.checked)}
            className="w-4 h-4 cursor-pointer accent-dark-accent-blue"
          />
          <span className="text-sm">Resonance.ai Alerts</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer text-dark-text-secondary hover:text-dark-text-primary transition-colors">
          <input
            type="checkbox"
            checked={enableML}
            onChange={(e) => onEnableMLChange(e.target.checked)}
            className="w-4 h-4 cursor-pointer accent-dark-accent-blue"
          />
          <span className="text-sm">ML Predictions</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer text-dark-text-secondary hover:text-dark-text-primary transition-colors">
          <input
            type="checkbox"
            checked={showPaperTrading}
            onChange={(e) => onShowPaperTradingChange(e.target.checked)}
            className="w-4 h-4 cursor-pointer accent-dark-accent-blue"
          />
          <span className="text-sm">Paper Trading</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer text-dark-text-secondary hover:text-dark-text-primary transition-colors">
          <input
            type="checkbox"
            checked={showStrategyEditor}
            onChange={(e) => onShowStrategyEditorChange(e.target.checked)}
            className="w-4 h-4 cursor-pointer accent-dark-accent-blue"
          />
          <span className="text-sm">Strategy Editor</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer text-dark-text-secondary hover:text-dark-text-primary transition-colors">
          <input
            type="checkbox"
            checked={showPineScriptEditor}
            onChange={(e) => onShowPineScriptEditorChange(e.target.checked)}
            className="w-4 h-4 cursor-pointer accent-dark-accent-blue"
          />
          <span className="text-sm">Pine Script Editor</span>
        </label>
      </div>
    </div>
  );
};
