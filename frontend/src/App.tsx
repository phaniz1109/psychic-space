/**
 * TradingView-Pro Main Application
 *
 * Integrates:
 * - TradingView lightweight-charts
 * - Multi-broker data sources
 * - Resonance.ai Scanner alerts
 * - ML strategy predictions
 */

import { useState, useCallback } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TradingChart } from "./components/TradingChart";
import { PaperTradingPanel } from "./components/PaperTradingPanel";
import { StrategyEditor } from "./components/StrategyEditor";
import { PineScriptEditor } from "./components/PineScriptEditor";
import { ControlPanel } from "./components/ControlPanel";
import "./App.css";

const queryClient = new QueryClient();

interface Trade {
  id: string;
  symbol: string;
  side: string;
  quantity: number;
  price: number;
  executed_at: string;
}

function App() {
  const [symbol, setSymbol] = useState("bitcoin");
  const [enableAlerts, setEnableAlerts] = useState(true);
  const [enableML, setEnableML] = useState(false);
  const [showPaperTrading, setShowPaperTrading] = useState(false);
  const [showStrategyEditor, setShowStrategyEditor] = useState(false);
  const [showPineScriptEditor, setShowPineScriptEditor] = useState(false);

  const handleTradeExecuted = useCallback((_trade: Trade) => {
    // Trade markers could be displayed on chart in future
    // For now, just acknowledge the trade was executed
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="app-container">
        <header className="app-header">
          <h1>TradingView-Pro</h1>
          <p className="subtitle">Advanced Financial Visualization Platform</p>
        </header>

        <main className="app-main">
          <ControlPanel
            symbol={symbol}
            onSymbolChange={setSymbol}
            enableAlerts={enableAlerts}
            onEnableAlertsChange={setEnableAlerts}
            enableML={enableML}
            onEnableMLChange={setEnableML}
            showPaperTrading={showPaperTrading}
            onShowPaperTradingChange={setShowPaperTrading}
            showStrategyEditor={showStrategyEditor}
            onShowStrategyEditorChange={setShowStrategyEditor}
            showPineScriptEditor={showPineScriptEditor}
            onShowPineScriptEditorChange={setShowPineScriptEditor}
          />

          {showPaperTrading && (
            <div style={{ marginBottom: "20px" }}>
              <PaperTradingPanel
                symbol={`${symbol.toUpperCase()}/USD`}
                onTradeExecuted={handleTradeExecuted}
              />
            </div>
          )}

          {showStrategyEditor && (
            <div style={{ marginBottom: "20px" }}>
              <StrategyEditor symbol={symbol} />
            </div>
          )}

          {showPineScriptEditor && (
            <div style={{ marginBottom: "20px" }}>
              <PineScriptEditor />
            </div>
          )}

          <TradingChart
            symbol={symbol}
            enableAlerts={enableAlerts}
            enableML={enableML}
          />
        </main>

        <footer className="app-footer">
          <p>
            Powered by{" "}
            <a
              href="https://github.com/tradingview/lightweight-charts"
              target="_blank"
              rel="noopener noreferrer"
            >
              TradingView Lightweight Charts
            </a>
          </p>
        </footer>
      </div>
    </QueryClientProvider>
  );
}

export default App;
