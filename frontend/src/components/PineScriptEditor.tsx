import React, { useState, useEffect } from "react";
import axios from "axios";
import { PineScriptChartOverlay } from "./PineScriptChartOverlay";

interface Example {
  name: string;
  type: string;
  code: string;
}

interface TranslationResult {
  success: boolean;
  python_code?: string;
  error?: string;
}

interface ExecutionResult {
  success: boolean;
  orders?: any[];
  positions?: any[];
  indicators?: Record<string, number[]>;
  error?: string;
}

export const PineScriptEditor: React.FC = () => {
  const [pineCode, setPineCode] = useState<string>("");
  const [pythonCode, setPythonCode] = useState<string>("");
  const [executionResult, setExecutionResult] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [examples, setExamples] = useState<Example[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState("BTC/USD");
  const [selectedTimeframe, setSelectedTimeframe] = useState("1h");

  const API_BASE_URL =
    window.location.protocol + "//" + window.location.hostname + ":8000";
  const API_BASE = `${API_BASE_URL}/api/pinescript`;

  // Load examples on mount
  useEffect(() => {
    loadExamples();
  }, []);

  const loadExamples = async () => {
    try {
      const response = await axios.get(`${API_BASE}/examples`);
      setExamples(response.data.examples);
    } catch (err) {
      console.error("Failed to load examples:", err);
    }
  };

  const handleTranslate = async () => {
    if (!pineCode.trim()) {
      setError("Please enter Pine Script code");
      return;
    }

    setLoading(true);
    setError("");
    setPythonCode("");

    try {
      const response = await axios.post<TranslationResult>(
        `${API_BASE}/translate`,
        {
          code: pineCode,
        }
      );

      if (response.data.success) {
        setPythonCode(response.data.python_code || "");
      } else {
        setError(response.data.error || "Translation failed");
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || "Translation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleExecute = async () => {
    if (!pineCode.trim()) {
      setError("Please enter Pine Script code");
      return;
    }

    setLoading(true);
    setError("");
    setExecutionResult(null);

    try {
      const response = await axios.post<ExecutionResult>(
        `${API_BASE}/execute`,
        {
          code: pineCode,
          symbol: selectedSymbol,
          timeframe: selectedTimeframe,
          limit: 500,
        }
      );

      if (response.data.success) {
        setExecutionResult(response.data);

        // Fetch chart data for visualization
        const chartResponse = await axios.get(
          `${API_BASE_URL}/api/chart/data/${selectedSymbol}`,
          {
            params: {
              timeframe: selectedTimeframe,
              source: "coingecko",
              include_alerts: false,
              include_ml: false,
            },
          }
        );

        if (chartResponse.data?.candles) {
          setChartData(chartResponse.data.candles);
        }
      } else {
        setError(response.data.error || "Execution failed");
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || "Execution failed");
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (example: Example) => {
    setPineCode(example.code);
    setPythonCode("");
    setExecutionResult(null);
    setError("");
  };

  return (
    <div className="p-5 bg-dark-bg-secondary rounded-lg border border-dark-border-primary">
      <h2 className="text-2xl font-bold text-dark-text-primary mb-5">
        Pine Script Editor
      </h2>

      {/* Examples Selector */}
      <div className="mb-5">
        <label className="block mb-2 font-bold text-dark-text-secondary">
          Load Example:
        </label>
        <select
          onChange={(e) => {
            const example = examples.find((ex) => ex.name === e.target.value);
            if (example) loadExample(example);
          }}
          className="px-2 py-2 rounded border border-dark-border-secondary w-[300px] bg-dark-bg-tertiary text-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-dark-accent-blue"
        >
          <option value="">Select an example...</option>
          {examples.map((ex) => (
            <option key={ex.name} value={ex.name}>
              {ex.name} ({ex.type})
            </option>
          ))}
        </select>
      </div>

      {/* Configuration */}
      <div className="mb-5 flex gap-5">
        <div>
          <label className="block mb-1 font-bold text-dark-text-secondary">
            Symbol:
          </label>
          <input
            type="text"
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="px-2 py-1.5 rounded border border-dark-border-secondary bg-dark-bg-tertiary text-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-dark-accent-blue"
            placeholder="BTC/USD"
          />
        </div>
        <div>
          <label className="block mb-1 font-bold text-dark-text-secondary">
            Timeframe:
          </label>
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-2 py-1.5 rounded border border-dark-border-secondary bg-dark-bg-tertiary text-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-dark-accent-blue"
          >
            <option value="1m">1 minute</option>
            <option value="5m">5 minutes</option>
            <option value="15m">15 minutes</option>
            <option value="1h">1 hour</option>
            <option value="4h">4 hours</option>
            <option value="1d">1 day</option>
          </select>
        </div>
      </div>

      {/* Pine Script Input */}
      <div className="mb-5">
        <label className="block mb-2 font-bold text-dark-text-secondary">
          Pine Script Code:
        </label>
        <textarea
          value={pineCode}
          onChange={(e) => setPineCode(e.target.value)}
          placeholder="Enter Pine Script v5/v6 code here..."
          className="w-full min-h-[200px] p-2.5 font-mono text-sm border border-dark-border-secondary rounded bg-dark-bg-primary text-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-dark-accent-blue resize-y"
        />
      </div>

      {/* Action Buttons */}
      <div className="mb-5 flex gap-2.5">
        <button
          onClick={handleTranslate}
          disabled={loading}
          className={`px-5 py-2.5 border-none rounded text-sm transition-colors ${
            loading
              ? "bg-gray-500 text-white cursor-not-allowed"
              : "bg-blue-500 text-white cursor-pointer hover:bg-blue-600"
          }`}
        >
          {loading ? "Translating..." : "Translate to Python"}
        </button>
        <button
          onClick={handleExecute}
          disabled={loading}
          className={`px-5 py-2.5 border-none rounded text-sm transition-colors ${
            loading
              ? "bg-gray-500 text-white cursor-not-allowed"
              : "bg-green-500 text-white cursor-pointer hover:bg-green-600"
          }`}
        >
          {loading ? "Executing..." : "Execute Strategy"}
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-3 bg-red-500/20 border border-red-500 rounded mb-5 text-red-400">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Python Code Output */}
      {pythonCode && (
        <div className="mb-5">
          <h3 className="text-lg font-bold text-dark-text-primary mb-2">
            Translated Python Code:
          </h3>
          <pre className="bg-dark-bg-primary p-4 rounded overflow-auto text-xs border border-dark-border-primary text-dark-text-secondary font-mono">
            {pythonCode}
          </pre>
        </div>
      )}

      {/* Execution Results */}
      {executionResult && (
        <div>
          <h3 className="text-lg font-bold text-dark-text-primary mb-4">
            Execution Results:
          </h3>

          {/* Chart Visualization */}
          {chartData.length > 0 && (
            <div className="mb-8">
              <PineScriptChartOverlay
                chartData={chartData}
                executionResult={executionResult}
                width={1000}
                height={500}
              />
            </div>
          )}

          {/* Orders */}
          {executionResult.orders && executionResult.orders.length > 0 && (
            <div className="mb-5">
              <h4 className="text-base font-bold text-dark-text-secondary mb-2">
                Orders ({executionResult.orders.length}):
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse bg-dark-bg-tertiary border border-dark-border-primary">
                  <thead>
                    <tr className="bg-dark-bg-hover">
                      <th className="p-2 text-left border border-dark-border-primary">
                        Time
                      </th>
                      <th className="p-2 text-left border border-dark-border-primary">
                        Type
                      </th>
                      <th className="p-2 text-left border border-dark-border-primary">
                        Direction
                      </th>
                      <th className="p-2 text-left border border-dark-border-primary">
                        Price
                      </th>
                      <th className="p-2 text-left border border-dark-border-primary">
                        Quantity
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {executionResult.orders.map((order: any, idx: number) => (
                      <tr
                        key={idx}
                        className="border-b border-dark-border-primary"
                      >
                        <td className="p-2 border border-dark-border-primary">
                          {order.time || idx}
                        </td>
                        <td className="p-2 border border-dark-border-primary">
                          {order.type}
                        </td>
                        <td className="p-2 border border-dark-border-primary">
                          {order.direction}
                        </td>
                        <td className="p-2 border border-dark-border-primary">
                          {order.price?.toFixed(2)}
                        </td>
                        <td className="p-2 border border-dark-border-primary">
                          {order.qty}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Positions */}
          {executionResult.positions &&
            executionResult.positions.length > 0 && (
              <div className="mb-5">
                <h4 className="text-base font-bold text-dark-text-secondary mb-2">
                  Current Positions:
                </h4>
                <pre className="bg-dark-bg-primary p-2.5 rounded text-xs text-dark-text-secondary font-mono border border-dark-border-primary overflow-auto">
                  {JSON.stringify(executionResult.positions, null, 2)}
                </pre>
              </div>
            )}

          {/* Indicators */}
          {executionResult.indicators &&
            Object.keys(executionResult.indicators).length > 0 && (
              <div className="mb-5">
                <h4 className="text-base font-bold text-dark-text-secondary mb-2">
                  Indicators:
                </h4>
                <ul className="list-disc list-inside text-dark-text-secondary">
                  {Object.entries(executionResult.indicators).map(
                    ([key, values]: [string, any]) => (
                      <li key={key}>
                        <strong>{key}:</strong>{" "}
                        {Array.isArray(values)
                          ? `${values.length} values`
                          : "N/A"}
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}

          {/* Raw JSON */}
          <details className="cursor-pointer">
            <summary className="font-bold mb-2.5 text-dark-text-secondary">
              View Raw JSON
            </summary>
            <pre className="bg-dark-bg-primary p-2.5 rounded text-xs overflow-auto text-dark-text-secondary font-mono border border-dark-border-primary">
              {JSON.stringify(executionResult, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
};
