import { useState } from "react";

interface HeaderProps {
  onMarketChange?: (market: "crypto" | "forex" | "stock") => void;
  activeMarket?: "crypto" | "forex" | "stock";
  onSignIn?: () => void;
  onSignUp?: () => void;
}

export function Header({
  onMarketChange,
  activeMarket = "crypto",
  onSignIn,
  onSignUp,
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
        <div className="flex items-center gap-12">
          <div>
            <h1 className="text-3xl font-semibold text-dark-text-primary mb-1">
              SimpleTrading-Pro
            </h1>
            <p className="text-sm text-dark-text-tertiary">
              Advanced Financial Visualization Platform
            </p>
          </div>

          <nav className="flex items-center gap-1">
            <button
              onClick={() => handleMarketClick("crypto")}
              className={`relative px-4 py-2 font-medium text-sm transition-all duration-200 ${
                currentMarket === "crypto"
                  ? "text-dark-accent-blue"
                  : "text-dark-text-secondary hover:text-dark-text-primary"
              }`}
            >
              Crypto
              {currentMarket === "crypto" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-dark-accent-blue rounded-full" />
              )}
              {currentMarket !== "crypto" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-transparent hover:bg-dark-border-primary rounded-full transition-colors" />
              )}
            </button>
            <button
              onClick={() => handleMarketClick("forex")}
              className={`relative px-4 py-2 font-medium text-sm transition-all duration-200 ${
                currentMarket === "forex"
                  ? "text-dark-accent-blue"
                  : "text-dark-text-secondary hover:text-dark-text-primary"
              }`}
            >
              Forex
              {currentMarket === "forex" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-dark-accent-blue rounded-full" />
              )}
              {currentMarket !== "forex" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-transparent hover:bg-dark-border-primary rounded-full transition-colors" />
              )}
            </button>
            <button
              onClick={() => handleMarketClick("stock")}
              className={`relative px-4 py-2 font-medium text-sm transition-all duration-200 ${
                currentMarket === "stock"
                  ? "text-dark-accent-blue"
                  : "text-dark-text-secondary hover:text-dark-text-primary"
              }`}
            >
              Stock
              {currentMarket === "stock" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-dark-accent-blue rounded-full" />
              )}
              {currentMarket !== "stock" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-transparent hover:bg-dark-border-primary rounded-full transition-colors" />
              )}
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onSignIn}
            className="px-5 py-2 text-sm font-medium text-dark-text-primary hover:text-dark-accent-blue transition-colors duration-200"
          >
            Sign In
          </button>
          <button
            onClick={onSignUp}
            className="px-5 py-2 text-sm font-medium bg-dark-accent-blue text-white rounded-lg hover:bg-blue-600 transition-all duration-200 shadow-lg shadow-dark-accent-blue/20 hover:shadow-dark-accent-blue/30"
          >
            Sign Up
          </button>
        </div>
      </div>
    </header>
  );
}
