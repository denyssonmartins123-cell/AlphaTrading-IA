import type { TradingSignalInput } from '@/ai/flows/filter-trading-signals';

export type UserProfile = {
  riskProfile: 'conservative' | 'moderate' | 'aggressive' | string;
  tradingPreferences: string;
};

export type TradingSignal = {
  id: string;
  asset: string;
  signalTime: string;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  type: 'buy' | 'sell';
};

export type DisplayableTradingSignal = TradingSignal & {
  reason?: string;
};
