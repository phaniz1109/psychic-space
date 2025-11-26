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
      <div className="min-h-screen flex flex-col bg-dark-bg-primary">
        <header className="px-8 py-6 bg-dark-bg-secondary border-b border-dark-border-primary">
          <h1 className="text-3xl font-semibold text-dark-text-primary mb-1">
            SimpleTrading-Pro
          </h1>
          <p className="text-sm text-dark-text-tertiary">
            Advanced Financial Visualization Platform
          </p>
        </header>

        <main className="flex-1 p-8">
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
            <div className="mb-5">
              <PaperTradingPanel
                symbol={`${symbol.toUpperCase()}/USD`}
                onTradeExecuted={handleTradeExecuted}
              />
            </div>
          )}

          {showStrategyEditor && (
            <div className="mb-5">
              <StrategyEditor symbol={symbol} />
            </div>
          )}

          {showPineScriptEditor && (
            <div className="mb-5">
              <PineScriptEditor />
            </div>
          )}

          <TradingChart
            symbol={symbol}
            enableAlerts={enableAlerts}
            enableML={enableML}
          />
        </main>

        <footer className="px-8 py-6 bg-dark-bg-secondary border-t border-dark-border-primary text-center text-sm text-dark-text-tertiary">
          <p>
            Powered by{" "}
            <a
              href="https://github.com/tradingview/lightweight-charts"
              target="_blank"
              rel="noopener noreferrer"
              className="text-dark-accent-blue hover:text-blue-400 transition-colors"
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
