import { useState } from "react";

interface HeaderProps {
  onMarketChange?: (market: "crypto" | "forex" | "stock") => void;
  activeMarket?: "crypto" | "forex" | "stock";
}

export function Header({
  onMarketChange,
  activeMarket = "crypto",
}: HeaderProps) {
  const [currentMarket, setCurrentMarket] = useState<
    "crypto" | "forex" | "stock"
  >(activeMarket);

  const handleMarketClick = (market: "crypto" | "forex" | "stock") => {
    setCurrentMarket(market);
    onMarketChange?.(market);
  };

  return (
    <header className="px-8 py-6 bg-dark-bg-secondary border-b border-dark-border-primary">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-dark-text-primary mb-1">
            SimpleTrading-Pro
          </h1>
          <p className="text-sm text-dark-text-tertiary">
            Advanced Financial Visualization Platform
          </p>
        </div>

        <nav className="flex gap-4">
          <button
            onClick={() => handleMarketClick("crypto")}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              currentMarket === "crypto"
                ? "bg-dark-accent-blue text-white"
                : "bg-dark-bg-primary text-dark-text-secondary hover:bg-dark-bg-tertiary hover:text-dark-text-primary"
            }`}
          >
            Crypto
          </button>
          <button
            onClick={() => handleMarketClick("forex")}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              currentMarket === "forex"
                ? "bg-dark-accent-blue text-white"
                : "bg-dark-bg-primary text-dark-text-secondary hover:bg-dark-bg-tertiary hover:text-dark-text-primary"
            }`}
          >
            Forex
          </button>
          <button
            onClick={() => handleMarketClick("stock")}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              currentMarket === "stock"
                ? "bg-dark-accent-blue text-white"
                : "bg-dark-bg-primary text-dark-text-secondary hover:bg-dark-bg-tertiary hover:text-dark-text-primary"
            }`}
          >
            Stock
          </button>
        </nav>
      </div>
    </header>
  );
}
