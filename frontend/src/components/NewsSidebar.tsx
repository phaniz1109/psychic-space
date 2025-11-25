/**
 * NewsSidebar Component
 *
 * Displays real-time crypto news and market sentiment
 * Features:
 * - Latest crypto news headlines
 * - Market sentiment indicators
 * - Collapsible sidebar
 */

import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE_URL =
  window.location.protocol + "//" + window.location.hostname + ":8000";

interface NewsItem {
  id: string;
  title: string;
  source: string;
  timestamp: string;
  sentiment: "bullish" | "bearish" | "neutral";
  url?: string;
}

interface NewsSidebarProps {
  theme?: "light" | "dark";
  onToggle?: (isOpen: boolean) => void;
}

export const NewsSidebar: React.FC<NewsSidebarProps> = ({
  theme = "dark",
  onToggle,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [marketSentiment, setMarketSentiment] = useState({
    overall: "neutral" as "bullish" | "bearish" | "neutral",
    fearGreedIndex: 50,
    trend: "sideways" as "up" | "down" | "sideways",
  });

  // Fetch real-time crypto news from API
  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/news/crypto-news`,
          {
            params: { limit: 10 },
          }
        );

        const fetchedNews: NewsItem[] = response.data.news.map((item: any) => ({
          id: item.id,
          title: item.title,
          source: item.source,
          timestamp: item.published_at,
          sentiment: item.sentiment as "bullish" | "bearish" | "neutral",
          url: item.url,
        }));

        setNewsItems(fetchedNews);

        // Calculate overall sentiment
        const bullishCount = fetchedNews.filter(
          (n) => n.sentiment === "bullish"
        ).length;
        const bearishCount = fetchedNews.filter(
          (n) => n.sentiment === "bearish"
        ).length;

        let overall: "bullish" | "bearish" | "neutral" = "neutral";
        if (bullishCount > bearishCount) overall = "bullish";
        else if (bearishCount > bullishCount) overall = "bearish";

        setMarketSentiment({
          overall,
          fearGreedIndex: 65, // Mock value - could be integrated with Fear & Greed API
          trend:
            bullishCount > bearishCount
              ? "up"
              : bearishCount > bullishCount
              ? "down"
              : "sideways",
        });
      } catch (error) {
        console.error("Failed to fetch news:", error);
        // Keep empty state on error
        setNewsItems([]);
      }
    };

    fetchNews();

    // Auto-refresh news every 5 minutes
    const interval = setInterval(fetchNews, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const handleToggle = () => {
    const newState = !isOpen;
    setIsOpen(newState);
    if (onToggle) onToggle(newState);
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  const getSentimentColor = (sentiment: "bullish" | "bearish" | "neutral") => {
    switch (sentiment) {
      case "bullish":
        return "text-green-400";
      case "bearish":
        return "text-red-400";
      case "neutral":
        return "text-dark-text-tertiary";
    }
  };

  const getSentimentIcon = (sentiment: "bullish" | "bearish" | "neutral") => {
    switch (sentiment) {
      case "bullish":
        return "📈";
      case "bearish":
        return "📉";
      case "neutral":
        return "➡️";
    }
  };

  if (!isOpen) {
    return (
      <div className="absolute left-0 top-1/2 -translate-y-1/2 z-[1000]">
        <button
          onClick={handleToggle}
          className="bg-dark-bg-tertiary border border-dark-border-primary border-l-0 rounded-r-lg p-4 cursor-pointer text-dark-text-secondary text-sm [writing-mode:vertical-rl]"
        >
          📰 News
        </button>
      </div>
    );
  }

  return (
    <div className="absolute left-0 top-0 bottom-0 w-80 bg-dark-bg-secondary border-r border-dark-border-primary flex flex-col z-[1000] shadow-lg rounded-lg">
      {/* Header */}
      <div className="p-4 bg-dark-bg-tertiary border-b border-dark-border-primary flex items-center justify-between rounded-t-lg">
        <div className="text-base font-bold text-dark-text-secondary">
          📰 Market News
        </div>
        <button
          onClick={handleToggle}
          className="bg-transparent border-none text-dark-text-secondary cursor-pointer text-lg p-1 hover:text-dark-text-primary transition-colors"
        >
          ✕
        </button>
      </div>

      {/* Market Sentiment Summary */}
      <div className="p-4 bg-dark-bg-tertiary border-b border-dark-border-primary rounded-t-lg">
        <div className="text-sm font-bold text-dark-text-secondary mb-3">
          Market Sentiment
        </div>

        <div className="flex items-center gap-3 mb-3">
          <div className="text-2xl">
            {getSentimentIcon(marketSentiment.overall)}
          </div>
          <div>
            <div
              className={`text-base font-bold capitalize ${getSentimentColor(
                marketSentiment.overall
              )}`}
            >
              {marketSentiment.overall}
            </div>
            <div className="text-[11px] text-dark-text-tertiary">
              Overall Market
            </div>
          </div>
        </div>

        <div className="flex justify-between p-3 bg-dark-bg-secondary rounded-lg">
          <div>
            <div className="text-[11px] text-dark-text-tertiary mb-1">
              Fear & Greed
            </div>
            <div
              className={`text-base font-bold ${
                marketSentiment.fearGreedIndex > 60
                  ? "text-green-400"
                  : marketSentiment.fearGreedIndex < 40
                  ? "text-red-400"
                  : "text-dark-text-tertiary"
              }`}
            >
              {marketSentiment.fearGreedIndex}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-dark-text-tertiary mb-1">
              Trend
            </div>
            <div
              className={`text-base font-bold ${
                marketSentiment.trend === "up"
                  ? "text-green-400"
                  : marketSentiment.trend === "down"
                  ? "text-red-400"
                  : "text-dark-text-tertiary"
              }`}
            >
              {marketSentiment.trend === "up"
                ? "↗"
                : marketSentiment.trend === "down"
                ? "↘"
                : "→"}
            </div>
          </div>
        </div>
      </div>

      {/* News Feed */}
      <div className="flex-1 overflow-y-auto p-0">
        <div className="px-4 py-3 text-sm font-bold text-dark-text-secondary border-b border-dark-border-primary">
          Latest Headlines
        </div>

        {newsItems.map((item) => (
          <div
            key={item.id}
            className="p-4 border-b border-dark-border-primary cursor-pointer transition-colors hover:bg-dark-bg-hover"
            onClick={() => {
              if (item.url) {
                window.open(item.url, "_blank", "noopener,noreferrer");
              }
            }}
          >
            <div className="flex items-start gap-2 mb-2">
              <span className="text-base">
                {getSentimentIcon(item.sentiment)}
              </span>
              <div className="flex-1">
                <div className="text-sm font-medium text-dark-text-secondary mb-1.5 leading-snug">
                  {item.title}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-dark-text-tertiary">
                  <span>{item.source}</span>
                  <span>•</span>
                  <span>{formatTimestamp(item.timestamp)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 bg-dark-bg-tertiary border-t border-dark-border-primary text-[11px] text-dark-text-tertiary text-center">
        Updates every 5 minutes
      </div>
    </div>
  );
};
