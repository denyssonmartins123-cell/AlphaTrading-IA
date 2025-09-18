'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import Image from 'next/image';
import { analyzeChart } from '@/ai/flows/analyze-chart';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, Loader2, BrainCircuit, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AlphaHeader } from '@/components/alpha-header';

type AnalysisResult = {
  analysis: string;
  suggestion: string;
  confidence: number;
  validityMinutes: number;
};

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Inicializa o AudioContext no lado do cliente
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
  }, []);

  const playSound = (type: 'click' | 'success' | 'error') => {
    const audioContext = audioContextRef.current;
    if (!audioContext) return;

    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    if (type === 'click') {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.2);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } else if (type === 'success') {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
      oscillator.frequency.linearRampToValueAtTime(1200, audioContext.currentTime + 0.1);
      
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.3);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    }
  };


  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setAnalysis(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = useCallback(async () => {
    if (!image) {
      toast({
        title: 'Nenhuma imagem selecionada',
        description: 'Por favor, envie uma imagem do gráfico para analisar.',
        variant: 'destructive',
      });
      return;
    }

    playSound('click');
    
    setLoading(true);
    setAnalysis(null);
    setError(null);
    try {
      const result = await analyzeChart({
        chartImage: image,
      });
      setAnalysis(result);
      playSound('success');
    } catch (err) {
      console.error(err);
      setError('Ocorreu um erro ao analisar o gráfico. Tente novamente.');
      toast({
        title: 'Erro na Análise',
        description: 'Não foi possível se conectar ao serviço de IA. Por favor, verifique sua conexão e tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [image, toast]);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setAnalysis(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground overflow-hidden">
      <div 
        className="grid-background"
      />
      <div className="sparkles">
        {Array.from({ length: 15 }).map((_, i) => (
          <div key={i} className="spark" />
        ))}
      </div>
      <div 
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 50% -20%, hsl(var(--primary) / 0.4), transparent),
            radial-gradient(ellipse 80% 50% at 50% 120%, hsl(var(--accent) / 0.4), transparent)
          `,
          backgroundSize: '200% 200%',
          animation: 'move-bg 10s ease-in-out infinite',
        }}
      />
      <div className="relative z-10 flex flex-col min-h-screen">
        <AlphaHeader />
        <main className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-8">
            <Card 
              className="w-full bg-card/50 backdrop-blur-sm border-primary/50 shadow-[0_0_30px_hsl(var(--primary)/0.3)] animate-pulse-slow"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              <CardContent className="p-6">
                <input
                  type="file"
                  id="imageUpload"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <label
                  htmlFor="imageUpload"
                  className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-primary/50 rounded-lg cursor-pointer hover:bg-primary/10 transition-colors"
                >
                  {image ? (
                    <Image
                      src={image}
                      alt="Gráfico enviado"
                      width={500}
                      height={250}
                      className="object-contain h-full w-full p-2"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-10 h-10 mb-4 text-primary animate-bounce" />
                      <p className="mb-2 text-lg font-bold">Enviar imagem do gráfico</p>
                      <p className="text-xs text-muted-foreground">Selecione uma imagem nítida do gráfico</p>
                    </div>
                  )}
                </label>
              </CardContent>
            </Card>

            <Button onClick={handleAnalyze} disabled={loading || !image} size="lg" className="w-full max-w-md text-lg font-bold shadow-[0_0_20px_hsl(var(--primary)/0.5)]">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analisando...
                </>
              ) : (
                'Analisar Gráfico'
              )}
            </Button>

            {error && <p className="text-red-500">{error}</p>}
            
            {analysis && (
              <Card className="w-full bg-card/50 backdrop-blur-sm border-primary/50 shadow-[0_0_30px_hsl(var(--primary)/0.3)]">
                <CardContent className="p-6 text-left space-y-4">
                  <div>
                      <h3 className="text-xl font-bold text-primary flex items-center gap-2">
                          <BrainCircuit />
                          Análise da IA
                      </h3>
                      <p className="text-muted-foreground">{analysis.analysis}</p>
                  </div>
                  <div>
                      <h4 className="font-semibold">Sugestão:</h4>
                      <p>{analysis.suggestion}</p>
                  </div>
                  <div>
                      <h4 className="font-semibold">Confiança:</h4>
                      <p>{(analysis.confidence * 100).toFixed(0)}%</p>
                  </div>
                  <div>
                    <h4 className="font-semibold flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Prazo de Validade:
                    </h4>
                    <p>
                      {analysis.validityMinutes} minuto{analysis.validityMinutes > 1 ? 's' : ''}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
