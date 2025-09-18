'use server';

/**
 * @fileOverview Filters real-time trading signals based on user risk profile and preferences.
 *
 * - filterTradingSignals - A function that filters trading signals.
 * - TradingSignalInput - The input type for the filterTradingSignals function.
 * - TradingSignalOutput - The return type for the filterTradingSignals function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TradingSignalInputSchema = z.object({
  asset: z.string().describe('The asset for the trading signal (e.g., AAPL, EUR/USD).'),
  signalTime: z.string().describe('The time the signal was generated (e.g., 2024-01-01T12:00:00Z).'),
  entryPrice: z.number().describe('The entry price for the trade.'),
  stopLoss: z.number().describe('The stop loss price for the trade.'),
  takeProfit: z.number().describe('The take profit price for the trade.'),
  riskProfile: z
    .string()
    .describe(
      'The user risk profile, which could be conservative, moderate, or aggressive.'
    ),
  tradingPreferences: z
    .string()
    .describe(
      'The user trading preferences, such as preferred assets or trading strategies.'
    ),
});
export type TradingSignalInput = z.infer<typeof TradingSignalInputSchema>;

const TradingSignalOutputSchema = z.object({
  filtered: z
    .boolean()
    .describe(
      'Whether the trading signal is relevant to the user based on their risk profile and trading preferences.'
    ),
  reason: z
    .string()
    .optional()
    .describe('The reason why the signal was filtered, if applicable.'),
});
export type TradingSignalOutput = z.infer<typeof TradingSignalOutputSchema>;

export async function filterTradingSignals(
  input: TradingSignalInput
): Promise<TradingSignalOutput> {
  return filterTradingSignalsFlow(input);
}

const filterTradingSignalsPrompt = ai.definePrompt({
  name: 'filterTradingSignalsPrompt',
  input: {schema: TradingSignalInputSchema},
  output: {schema: TradingSignalOutputSchema},
  prompt: `You are an expert trading signal filter.

You are provided with a trading signal and user preferences.
Your job is to determine if the trading signal is relevant to the user, and if it should be presented to the user.

Consider the user's risk profile and trading preferences when making your determination.

Trading Signal:
Asset: {{{asset}}}
Signal Time: {{{signalTime}}}
Entry Price: {{{entryPrice}}}
Stop Loss: {{{stopLoss}}}
Take Profit: {{{takeProfit}}}

User Risk Profile: {{{riskProfile}}}
User Trading Preferences: {{{tradingPreferences}}}

Based on the above information, determine if this signal should be presented to the user.
If the signal is not relevant, explain why.
`,
});

const filterTradingSignalsFlow = ai.defineFlow(
  {
    name: 'filterTradingSignalsFlow',
    inputSchema: TradingSignalInputSchema,
    outputSchema: TradingSignalOutputSchema,
  },
  async input => {
    const {output} = await filterTradingSignalsPrompt(input);
    return output!;
  }
);
