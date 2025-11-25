/**
 * PaperTradingPanel Component
 *
 * Virtual trading interface with:
 * - Order entry (market/limit orders)
 * - Portfolio overview
 * - Position management
 * - Trade history
 * - Performance metrics
 */

import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE_URL =
  window.location.protocol + "//" + window.location.hostname + ":8000";

interface Portfolio {
  id: string;
  name: string;
  current_balance: number;
  initial_balance: number;
  stats: {
    total_value: number;
    cash_balance: number;
    positions_value: number;
    total_pnl: number;
    total_pnl_percent: number;
    total_trades: number;
    winning_trades: number;
    losing_trades: number;
    win_rate: number;
  };
}

interface Position {
  id: string;
  symbol: string;
  side: string;
  quantity: number;
  average_entry_price: number;
  current_price: number;
  unrealized_pnl: number;
  unrealized_pnl_percent: number;
}

interface Order {
  id: string;
  symbol: string;
  side: string;
  order_type: string;
  quantity: number;
  price?: number;
  status: string;
  created_at: string;
}

interface Trade {
  id: string;
  symbol: string;
  side: string;
  quantity: number;
  price: number;
  fee: number;
  total: number;
  executed_at: string;
}

interface PaperTradingPanelProps {
  symbol: string;
  currentPrice?: number;
  theme?: "light" | "dark";
  onTradeExecuted?: (trade: Trade) => void;
}

export const PaperTradingPanel: React.FC<PaperTradingPanelProps> = ({
  symbol,
  currentPrice = 0,
  theme = "dark",
  onTradeExecuted,
}) => {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "order" | "positions" | "orders" | "trades"
  >("order");

  // Order form state
  const [orderSide, setOrderSide] = useState<"buy" | "sell">("buy");
  const [orderType, setOrderType] = useState<"market" | "limit">("market");
  const [quantity, setQuantity] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Theme is now handled by TailwindCSS classes

  // Initialize portfolio
  useEffect(() => {
    initializePortfolio();
  }, []);

  // Refresh data periodically
  useEffect(() => {
    if (portfolio) {
      const interval = setInterval(() => {
        refreshData();
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [portfolio]);

  const initializePortfolio = async () => {
    try {
      // Check if user has existing portfolios
      const portfoliosRes = await axios.get(
        `${API_BASE_URL}/api/paper-trading/portfolios`
      );

      if (portfoliosRes.data.length > 0) {
        // Load first portfolio
        const portfolioId = portfoliosRes.data[0].id;
        await loadPortfolio(portfolioId);
      } else {
        // Create default portfolio
        const createRes = await axios.post(
          `${API_BASE_URL}/api/paper-trading/portfolios`,
          {
            name: "My Portfolio",
            initial_balance: 100000,
            description: "Default paper trading portfolio",
          }
        );

        await loadPortfolio(createRes.data.id);
      }
    } catch (error) {
      console.error("Failed to initialize portfolio:", error);
      setLoading(false);
    }
  };

  const loadPortfolio = async (portfolioId: string) => {
    try {
      const [portfolioRes, positionsRes, ordersRes, tradesRes] =
        await Promise.all([
          axios.get(
            `${API_BASE_URL}/api/paper-trading/portfolios/${portfolioId}`
          ),
          axios.get(
            `${API_BASE_URL}/api/paper-trading/portfolios/${portfolioId}/positions`
          ),
          axios.get(
            `${API_BASE_URL}/api/paper-trading/portfolios/${portfolioId}/orders`
          ),
          axios.get(
            `${API_BASE_URL}/api/paper-trading/portfolios/${portfolioId}/trades?limit=50`
          ),
        ]);

      setPortfolio(portfolioRes.data);
      setPositions(positionsRes.data);
      setOrders(ordersRes.data);
      setTrades(tradesRes.data);
      setLoading(false);
    } catch (error) {
      console.error("Failed to load portfolio:", error);
      setLoading(false);
    }
  };

  const refreshData = async () => {
    if (!portfolio) return;

    try {
      const [portfolioRes, positionsRes, ordersRes] = await Promise.all([
        axios.get(
          `${API_BASE_URL}/api/paper-trading/portfolios/${portfolio.id}`
        ),
        axios.get(
          `${API_BASE_URL}/api/paper-trading/portfolios/${portfolio.id}/positions`
        ),
        axios.get(
          `${API_BASE_URL}/api/paper-trading/portfolios/${portfolio.id}/orders?status=pending`
        ),
      ]);

      setPortfolio(portfolioRes.data);
      setPositions(positionsRes.data);
      setOrders((prev) => [
        ...ordersRes.data,
        ...prev.filter((o) => o.status !== "pending"),
      ]);
    } catch (error) {
      console.error("Failed to refresh data:", error);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!portfolio || !quantity) return;

    setSubmitting(true);

    try {
      const orderData = {
        symbol,
        side: orderSide,
        order_type: orderType,
        quantity: parseFloat(quantity),
        ...(orderType === "limit" && limitPrice
          ? { price: parseFloat(limitPrice) }
          : {}),
      };

      const response = await axios.post(
        `${API_BASE_URL}/api/paper-trading/portfolios/${portfolio.id}/orders`,
        orderData
      );

      // Refresh portfolio and positions
      await refreshData();

      // Check if order was filled
      if (response.data.status === "filled" && onTradeExecuted) {
        // Fetch the trade details
        const tradesRes = await axios.get(
          `${API_BASE_URL}/api/paper-trading/portfolios/${portfolio.id}/trades?limit=1`
        );

        if (tradesRes.data.length > 0) {
          onTradeExecuted(tradesRes.data[0]);
          setTrades((prev) => [tradesRes.data[0], ...prev]);
        }
      }

      // Reset form
      setQuantity("");
      setLimitPrice("");

      // Show success message (in production, use a toast notification)
      alert(
        `Order ${
          response.data.status
        }: ${orderSide.toUpperCase()} ${quantity} ${symbol}`
      );
    } catch (error: any) {
      console.error("Failed to submit order:", error);
      alert(`Order failed: ${error.response?.data?.detail || error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const cancelOrder = async (orderId: string) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/paper-trading/orders/${orderId}`);
      await refreshData();
    } catch (error) {
      console.error("Failed to cancel order:", error);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? "+" : "";
    return `${sign}${value.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <div className="p-5 bg-dark-bg-secondary text-dark-text-secondary rounded-lg">
        Loading paper trading...
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="p-5 bg-dark-bg-secondary text-dark-text-secondary rounded-lg">
        Failed to load portfolio
      </div>
    );
  }

  return (
    <div className="bg-dark-bg-secondary border border-dark-border-primary rounded-lg overflow-hidden text-dark-text-secondary">
      {/* Portfolio Summary Header */}
      <div className="p-4 bg-dark-bg-tertiary border-b border-dark-border-primary grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">
        <div>
          <div className="text-[11px] text-dark-text-tertiary mb-1">
            Total Value
          </div>
          <div className="text-lg font-bold">
            {formatCurrency(portfolio.stats.total_value)}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-dark-text-tertiary mb-1">Cash</div>
          <div className="text-lg font-bold">
            {formatCurrency(portfolio.stats.cash_balance)}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-dark-text-tertiary mb-1">
            Total P&L
          </div>
          <div
            className={`text-lg font-bold ${
              portfolio.stats.total_pnl >= 0 ? "text-green-400" : "text-red-400"
            }`}
          >
            {formatCurrency(portfolio.stats.total_pnl)} (
            {formatPercent(portfolio.stats.total_pnl_percent)})
          </div>
        </div>
        <div>
          <div className="text-[11px] text-dark-text-tertiary mb-1">
            Win Rate
          </div>
          <div className="text-lg font-bold">
            {portfolio.stats.win_rate.toFixed(1)}% (
            {portfolio.stats.winning_trades}W / {portfolio.stats.losing_trades}
            L)
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-dark-border-primary bg-dark-bg-tertiary">
        {(["order", "positions", "orders", "trades"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 px-3 py-3 border-none capitalize cursor-pointer text-sm font-bold transition-colors ${
              activeTab === tab
                ? "bg-dark-bg-secondary text-dark-text-secondary border-b-2 border-dark-accent-blue"
                : "bg-transparent text-dark-text-tertiary hover:text-dark-text-secondary"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-4 max-h-[400px] overflow-y-auto">
        {/* Order Entry Tab */}
        {activeTab === "order" && (
          <form onSubmit={handleSubmitOrder} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm mb-2 font-bold text-dark-text-secondary">
                Side
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOrderSide("buy")}
                  className={`flex-1 px-3 py-3 border-none rounded cursor-pointer text-sm font-bold transition-colors ${
                    orderSide === "buy"
                      ? "bg-green-500 text-white"
                      : "bg-dark-bg-tertiary text-dark-text-secondary hover:bg-dark-bg-hover"
                  }`}
                >
                  BUY
                </button>
                <button
                  type="button"
                  onClick={() => setOrderSide("sell")}
                  className={`flex-1 px-3 py-3 border-none rounded cursor-pointer text-sm font-bold transition-colors ${
                    orderSide === "sell"
                      ? "bg-red-500 text-white"
                      : "bg-dark-bg-tertiary text-dark-text-secondary hover:bg-dark-bg-hover"
                  }`}
                >
                  SELL
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2 font-bold text-dark-text-secondary">
                Order Type
              </label>
              <select
                value={orderType}
                onChange={(e) =>
                  setOrderType(e.target.value as "market" | "limit")
                }
                className="w-full px-3 py-3 bg-dark-bg-tertiary border border-dark-border-primary rounded text-dark-text-secondary text-sm focus:outline-none focus:ring-2 focus:ring-dark-accent-blue"
              >
                <option value="market">Market</option>
                <option value="limit">Limit</option>
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2 font-bold text-dark-text-secondary">
                Quantity
              </label>
              <input
                type="number"
                step="0.00000001"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="0.0"
                required
                className="w-full px-3 py-3 bg-dark-bg-tertiary border border-dark-border-primary rounded text-dark-text-secondary text-sm focus:outline-none focus:ring-2 focus:ring-dark-accent-blue"
              />
            </div>

            {orderType === "limit" && (
              <div>
                <label className="block text-sm mb-2 font-bold text-dark-text-secondary">
                  Limit Price
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  placeholder={currentPrice.toFixed(2)}
                  required={orderType === "limit"}
                  className="w-full px-3 py-3 bg-dark-bg-tertiary border border-dark-border-primary rounded text-dark-text-secondary text-sm focus:outline-none focus:ring-2 focus:ring-dark-accent-blue"
                />
              </div>
            )}

            <div className="p-3 bg-dark-bg-hover rounded text-xs">
              <div className="flex justify-between mb-1">
                <span>Current Price:</span>
                <span className="font-bold">
                  {formatCurrency(currentPrice)}
                </span>
              </div>
              {quantity && (
                <div className="flex justify-between">
                  <span>Est. Total:</span>
                  <span className="font-bold">
                    {formatCurrency(
                      parseFloat(quantity) *
                        (orderType === "limit" && limitPrice
                          ? parseFloat(limitPrice)
                          : currentPrice)
                    )}
                  </span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || !quantity}
              className={`px-4 py-3.5 border-none rounded text-base font-bold text-white transition-opacity ${
                orderSide === "buy" ? "bg-green-500" : "bg-red-500"
              } ${
                submitting || !quantity
                  ? "opacity-60 cursor-not-allowed"
                  : "cursor-pointer hover:opacity-90"
              }`}
            >
              {submitting
                ? "Submitting..."
                : `${orderSide.toUpperCase()} ${symbol}`}
            </button>
          </form>
        )}

        {/* Positions Tab */}
        {activeTab === "positions" && (
          <div>
            {positions.length === 0 ? (
              <div className="text-center py-10 text-dark-text-tertiary">
                No open positions
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-dark-border-primary">
                      <th className="p-2 text-left">Symbol</th>
                      <th className="p-2 text-right">Qty</th>
                      <th className="p-2 text-right">Avg Entry</th>
                      <th className="p-2 text-right">Current</th>
                      <th className="p-2 text-right">P&L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {positions.map((pos) => (
                      <tr
                        key={pos.id}
                        className="border-b border-dark-border-primary"
                      >
                        <td className="p-2">{pos.symbol}</td>
                        <td className="p-2 text-right">{pos.quantity}</td>
                        <td className="p-2 text-right">
                          {formatCurrency(pos.average_entry_price)}
                        </td>
                        <td className="p-2 text-right">
                          {formatCurrency(pos.current_price)}
                        </td>
                        <td
                          className={`p-2 text-right font-bold ${
                            pos.unrealized_pnl >= 0
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {formatCurrency(pos.unrealized_pnl)} (
                          {formatPercent(pos.unrealized_pnl_percent)})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div>
            {orders.length === 0 ? (
              <div className="text-center py-10 text-dark-text-tertiary">
                No orders
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-dark-border-primary">
                      <th className="p-2 text-left">Symbol</th>
                      <th className="p-2 text-left">Side</th>
                      <th className="p-2 text-left">Type</th>
                      <th className="p-2 text-right">Qty</th>
                      <th className="p-2 text-right">Price</th>
                      <th className="p-2 text-left">Status</th>
                      <th className="p-2 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 10).map((order) => (
                      <tr
                        key={order.id}
                        className="border-b border-dark-border-primary"
                      >
                        <td className="p-2">{order.symbol}</td>
                        <td
                          className={`p-2 uppercase ${
                            order.side === "buy"
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {order.side}
                        </td>
                        <td className="p-2 capitalize">{order.order_type}</td>
                        <td className="p-2 text-right">{order.quantity}</td>
                        <td className="p-2 text-right">
                          {order.price ? formatCurrency(order.price) : "Market"}
                        </td>
                        <td className="p-2 capitalize">{order.status}</td>
                        <td className="p-2 text-center">
                          {order.status === "pending" && (
                            <button
                              onClick={() => cancelOrder(order.id)}
                              className="px-2 py-1 bg-red-500 border-none rounded text-white cursor-pointer text-[11px] hover:bg-red-600 transition-colors"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Trades Tab */}
        {activeTab === "trades" && (
          <div>
            {trades.length === 0 ? (
              <div className="text-center py-10 text-dark-text-tertiary">
                No trade history
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-dark-border-primary">
                      <th className="p-2 text-left">Time</th>
                      <th className="p-2 text-left">Symbol</th>
                      <th className="p-2 text-left">Side</th>
                      <th className="p-2 text-right">Qty</th>
                      <th className="p-2 text-right">Price</th>
                      <th className="p-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trades.slice(0, 20).map((trade) => (
                      <tr
                        key={trade.id}
                        className="border-b border-dark-border-primary"
                      >
                        <td className="p-2">
                          {new Date(trade.executed_at).toLocaleTimeString()}
                        </td>
                        <td className="p-2">{trade.symbol}</td>
                        <td
                          className={`p-2 uppercase ${
                            trade.side === "buy"
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {trade.side}
                        </td>
                        <td className="p-2 text-right">{trade.quantity}</td>
                        <td className="p-2 text-right">
                          {formatCurrency(trade.price)}
                        </td>
                        <td className="p-2 text-right">
                          {formatCurrency(trade.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
