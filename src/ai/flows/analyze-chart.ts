'use server';

/**
 * @fileOverview Analyzes a trading chart image and provides a trading suggestion.
 *
 * - analyzeChart - A function that handles the chart analysis.
 * - AnalyzeChartInput - The input type for the analyzeChart function.
 * - AnalyzeChartOutput - The return type for the analyzeChart function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeChartInputSchema = z.object({
  chartImage: z
    .string()
    .describe(
      "A screenshot of a trading chart, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeChartInput = z.infer<typeof AnalyzeChartInputSchema>;

const AnalyzeChartOutputSchema = z.object({
  analysis: z.string().describe('A detailed analysis of the provided trading chart, identifying patterns, trends, and key indicators.'),
  suggestion: z.enum(['buy', 'sell', 'hold']).describe("The trading suggestion based on the analysis: 'buy', 'sell', or 'hold'."),
  confidence: z.number().min(0).max(1).describe('The confidence level of the suggestion, from 0.0 to 1.0.'),
});
export type AnalyzeChartOutput = z.infer<typeof AnalyzeChartOutputSchema>;

export async function analyzeChart(
  input: AnalyzeChartInput
): Promise<AnalyzeChartOutput> {
  return analyzeChartFlow(input);
}

const analyzeChartPrompt = ai.definePrompt({
  name: 'analyzeChartPrompt',
  input: { schema: AnalyzeChartInputSchema },
  output: { schema: AnalyzeChartOutputSchema },
  prompt: `You are a world-class trading expert specializing in technical analysis of financial charts.

Your task is to analyze the provided chart image and generate a concise, actionable trading insight.

1.  **Analyze the Chart**: Examine the image for key patterns (e.g., head and shoulders, triangles, flags), trends (uptrend, downtrend, sideways), and indicators if visible (e.g., RSI, MACD, moving averages).
2.  **Formulate a Suggestion**: Based on your analysis, decide on the most probable next market move. Your suggestion must be one of 'buy' (expecting the price to rise), 'sell' (expecting the price to fall), or 'hold' (no clear opportunity or high uncertainty).
3.  **State Confidence Level**: Quantify your confidence in this suggestion as a decimal between 0.0 (no confidence) and 1.0 (highest confidence).
4.  **Provide Analysis Text**: Write a brief but comprehensive analysis explaining the rationale behind your suggestion. Mention the specific patterns or indicators you identified.

Chart Image:
{{media url=chartImage}}
`,
});

const analyzeChartFlow = ai.defineFlow(
  {
    name: 'analyzeChartFlow',
    inputSchema: AnalyzeChartInputSchema,
    outputSchema: AnalyzeChartOutputSchema,
  },
  async (input) => {
    const { output } = await analyzeChartPrompt(input);
    return output!;
  }
);