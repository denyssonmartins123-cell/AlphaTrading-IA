'use server';

/**
 * @fileOverview Analisa uma imagem de gráfico de negociação e fornece uma sugestão de negociação.
 *
 * - analyzeChart - Uma função que lida com a análise do gráfico.
 * - AnalyzeChartInput - O tipo de entrada para a função analyzeChart.
 * - AnalyzeChartOutput - O tipo de retorno para a função analyzeChart.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeChartInputSchema = z.object({
  chartImage: z
    .string()
    .describe(
      "Uma captura de tela de um gráfico de negociação, como um URI de dados que deve incluir um tipo MIME e usar a codificação Base64. Formato esperado: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeChartInput = z.infer<typeof AnalyzeChartInputSchema>;

const AnalyzeChartOutputSchema = z.object({
  analysis: z.string().describe('Uma análise detalhada do gráfico de negociação fornecido, identificando padrões, tendências e indicadores-chave.'),
  suggestion: z.enum(['comprar', 'vender', 'manter']).describe("A sugestão de negociação com base na análise: 'comprar', 'vender' ou 'manter'."),
  confidence: z.number().min(0).max(1).describe('O nível de confiança da sugestão, de 0.0 a 1.0.'),
  validityMinutes: z.number().int().min(1).max(15).describe('O prazo de validade do sinal em minutos (quantas velas de M1 o sinal é válido).'),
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
  prompt: `Você é um especialista em negociação de classe mundial, especializado em análise técnica de gráficos financeiros para operações de 1 minuto (M1).

Sua tarefa é analisar a imagem do gráfico fornecida e gerar uma visão de negociação concisa e acionável para o time de 1 minuto (M1).

1.  **Analise o Gráfico para M1**: Examine a imagem em busca de padrões-chave (por exemplo, cabeça e ombros, triângulos, bandeiras), tendências (tendência de alta, tendência de baixa, lateral) e indicadores, se visíveis (por exemplo, RSI, MACD, médias móveis), focando em sua relevância para uma operação de 1 minuto.
2.  **Formule uma Sugestão**: Com base em sua análise, decida o próximo movimento de mercado mais provável. Sua sugestão deve ser uma de 'comprar' (esperando que o preço suba), 'vender' (esperando que o preço caia) ou 'manter' (nenhuma oportunidade clara ou alta incerteza).
3.  **Declare o Nível de Confiança**: Quantifique sua confiança nesta sugestão como um decimal entre 0.0 (sem confiança) e 1.0 (confiança máxima).
4.  **Defina o Prazo de Validade**: Especifique por quantos minutos (velas de M1) o sinal é considerado válido. Use um número inteiro entre 1 e 15.
5.  **Forneça o Texto da Análise**: Escreva uma análise breve, mas abrangente, explicando a lógica por trás de sua sugestão. Mencione os padrões ou indicadores específicos que você identificou.

Imagem do Gráfico:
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
    if(output){
        if(output.suggestion === 'buy') output.suggestion = 'comprar';
        if(output.suggestion === 'sell') output.suggestion = 'vender';
        if(output.suggestion === 'hold') output.suggestion = 'manter';
    }
    return output!;
  }
);
