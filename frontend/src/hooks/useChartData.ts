/**
 * useChartData Hook
 *
 * React Query hook for fetching chart data from backend
 * Handles:
 * - Data fetching with automatic retries
 * - Caching and revalidation
 * - Real-time WebSocket updates (TODO)
 * - Fallback to mock data when backend is unavailable
 */

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { generateMockChartData } from "../utils/mockChartData";

const API_BASE_URL =
  window.location.protocol + "//" + window.location.hostname + ":8000";

interface ChartDataParams {
  symbol: string;
  timeframe: string;
  source: string;
  includeAlerts: boolean;
  includeML: boolean;
}

interface OHLCVCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface ChartMarker {
  time: number;
  position: string;
  color: string;
  shape: string;
  text: string;
}

interface ChartDataResponse {
  symbol: string;
  timeframe: string;
  candles: OHLCVCandle[];
  markers: ChartMarker[] | null;
  indicators: Record<string, unknown> | null;
  source: string;
}

export const useChartData = ({
  symbol,
  timeframe,
  source,
  includeAlerts,
  includeML,
}: ChartDataParams) => {
  return useQuery<ChartDataResponse>({
    queryKey: [
      "chartData",
      symbol,
      timeframe,
      source,
      includeAlerts,
      includeML,
    ],
    queryFn: async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/chart/data/${symbol}`,
          {
            params: {
              timeframe,
              source,
              include_alerts: includeAlerts,
              include_ml: includeML,
            },
            timeout: 5000, // 5 second timeout
          }
        );

        return response.data;
      } catch (error) {
        // If backend fails, generate mock data
        console.warn("Backend unavailable, using mock data:", error);

        // Generate mock data with appropriate number of candles based on timeframe
        const candleCountMap: Record<string, number> = {
          "1m": 200, // ~3.3 hours
          "5m": 288, // ~24 hours
          "15m": 288, // ~3 days
          "1h": 720, // ~30 days
          "4h": 180, // ~30 days
          "1d": 365, // ~1 year
        };

        const candleCount = candleCountMap[timeframe] || 200;
        const mockData = generateMockChartData(
          symbol,
          timeframe,
          source,
          includeAlerts,
          includeML,
          candleCount
        );

        // Add a flag to indicate this is mock data (for UI indication)
        return {
          ...mockData,
          _isMock: true,
        } as ChartDataResponse & { _isMock?: boolean };
      }
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refetch every minute
    retry: 1, // Reduced retries since we have fallback
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
