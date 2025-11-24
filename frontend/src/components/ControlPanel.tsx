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
    <div className="controls-panel">
      <div className="symbol-selector">
        <label>Symbol:</label>
        <select value={symbol} onChange={(e) => onSymbolChange(e.target.value)}>
          <option value="bitcoin">Bitcoin (BTC)</option>
          <option value="ethereum">Ethereum (ETH)</option>
          <option value="binancecoin">Binance Coin (BNB)</option>
          <option value="cardano">Cardano (ADA)</option>
          <option value="solana">Solana (SOL)</option>
        </select>
      </div>

      <div className="feature-toggles">
        <label>
          <input
            type="checkbox"
            checked={enableAlerts}
            onChange={(e) => onEnableAlertsChange(e.target.checked)}
          />
          Resonance.ai Alerts
        </label>

        <label>
          <input
            type="checkbox"
            checked={enableML}
            onChange={(e) => onEnableMLChange(e.target.checked)}
          />
          ML Predictions
        </label>

        <label>
          <input
            type="checkbox"
            checked={showPaperTrading}
            onChange={(e) => onShowPaperTradingChange(e.target.checked)}
          />
          Paper Trading
        </label>

        <label>
          <input
            type="checkbox"
            checked={showStrategyEditor}
            onChange={(e) => onShowStrategyEditorChange(e.target.checked)}
          />
          Strategy Editor
        </label>

        <label>
          <input
            type="checkbox"
            checked={showPineScriptEditor}
            onChange={(e) => onShowPineScriptEditorChange(e.target.checked)}
          />
          Pine Script Editor
        </label>
      </div>
    </div>
  );
};
