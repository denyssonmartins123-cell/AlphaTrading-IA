'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import Image from 'next/image';
import { analyzeChart } from '@/ai/flows/analyze-chart';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Loader2, BrainCircuit, Clock, Trophy, TrendingUp, TrendingDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AlphaHeader } from '@/components/alpha-header';

type AnalysisResult = {
  analysis: string;
  suggestion: 'comprar' | 'vender' | 'manter';
  confidence: number;
  validityMinutes: number;
};

type UserRank = {
  id: number;
  name: string;
  profit: number;
  change: 'up' | 'down' | 'same';
};

const generateRanking = (numUsers: number): UserRank[] => {
  // Use a separate function to avoid hydration mismatch
  const randomUsers = Array.from({ length: numUsers }, (_, i) => ({
    id: i + 1,
    name: `User #${Math.floor(Math.random() * 9000) + 1000}`,
    profit: Math.floor(Math.random() * 1500) + 200,
    change: 'same' as 'up' | 'down' | 'same',
  }));
  return randomUsers.sort((a, b) => b.profit - a.profit);
};


export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const [ranking, setRanking] = useState<UserRank[]>([]);

  useEffect(() => {
    // Moved the generation logic inside useEffect to run only on the client
    setRanking(generateRanking(10));

    const interval = setInterval(() => {
      setRanking(prevRanking => {
        const newRanking = prevRanking.map(user => {
          const profitChange = (Math.random() - 0.45) * 50;
          const newProfit = Math.max(0, user.profit + profitChange);
          return {
            ...user,
            profit: newProfit,
            change: profitChange > 1 ? 'up' : profitChange < -1 ? 'down' : 'same',
          };
        }).sort((a, b) => b.profit - a.profit);

        return newRanking.map((user, index) => ({ ...user, id: index + 1 }));
      });
    }, 4000); // Update every 4 seconds

    return () => clearInterval(interval);
  }, []);

  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize AudioContext on the client-side
    try {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.error("Web Audio API is not supported in this browser");
    }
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
    playSound('click');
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

  const getSuggestionClass = (suggestion: AnalysisResult['suggestion']) => {
    switch (suggestion) {
      case 'comprar':
        return 'text-green-400';
      case 'vender':
        return 'text-red-400';
      case 'manter':
        return 'text-yellow-400';
      default:
        return 'text-foreground';
    }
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
        <AlphaHeader onButtonClick={() => playSound('click')} />
        <main className="flex-1 flex flex-col items-center p-4 text-center">
          <Tabs defaultValue="analysis" className="w-full max-w-2xl mx-auto">
            <TabsList className="grid w-full grid-cols-2 bg-card/50 backdrop-blur-sm border-primary/50">
              <TabsTrigger value="analysis" onClick={() => playSound('click')}>Análise de IA</TabsTrigger>
              <TabsTrigger value="ranking" onClick={() => playSound('click')}>Ranking Diário</TabsTrigger>
            </TabsList>
            <TabsContent value="analysis" className="mt-6">
              <div className="w-full flex flex-col items-center gap-8">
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
                      onClick={() => playSound('click')}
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
                          <p className="text-xs text-muted-foreground">Arraste e solte ou clique para selecionar</p>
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
                          <p className="text-muted-foreground mt-2">{analysis.analysis}</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                        <div className="bg-card/70 p-3 rounded-lg">
                            <h4 className="font-semibold text-sm text-muted-foreground">Sugestão</h4>
                            <p className={`text-lg font-bold ${getSuggestionClass(analysis.suggestion)}`}>{analysis.suggestion.toUpperCase()}</p>
                        </div>
                        <div className="bg-card/70 p-3 rounded-lg">
                            <h4 className="font-semibold text-sm text-muted-foreground">Confiança</h4>
                            <p className="text-lg font-bold">{(analysis.confidence * 100).toFixed(0)}%</p>
                        </div>
                        <div className="bg-card/70 p-3 rounded-lg">
                          <h4 className="font-semibold text-sm text-muted-foreground flex items-center justify-center gap-1">
                            <Clock className="w-4 h-4" />
                            Validade
                          </h4>
                          <p className="text-lg font-bold">
                            {analysis.validityMinutes} min
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
            <TabsContent value="ranking" className="mt-6">
                <Card className="w-full bg-card/50 backdrop-blur-sm border-primary/50 shadow-[0_0_30px_hsl(var(--primary)/0.3)]">
                    <CardContent className="p-6">
                        <h3 className="text-xl font-bold text-primary flex items-center gap-2 mb-4">
                            <Trophy />
                            Ranking Diário de Lucros
                        </h3>
                        <Table>
                            <TableHeader>
                                <TableRow className="border-primary/30">
                                    <TableHead className="text-center w-[50px]">Pos.</TableHead>
                                    <TableHead>Usuário</TableHead>
                                    <TableHead className="text-right">Lucro (BRL)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {ranking.map((user, index) => (
                                    <TableRow key={user.name} className="border-primary/20">
                                        <TableCell className="text-center font-bold">{index + 1}</TableCell>
                                        <TableCell>{user.name}</TableCell>
                                        <TableCell className="text-right font-mono flex items-center justify-end gap-2">
                                            <span>R${user.profit.toFixed(2)}</span>
                                            {user.change === 'up' && <TrendingUp className="w-4 h-4 text-green-400" />}
                                            {user.change === 'down' && <TrendingDown className="w-4 h-4 text-red-400" />}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
