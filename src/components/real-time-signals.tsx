'use client';

import { useState, useEffect } from 'react';
import { ArrowDownLeft, ArrowUpRight, Bot, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { filterTradingSignals } from '@/ai/flows/filter-trading-signals';
import type { TradingSignal, UserProfile, DisplayableTradingSignal } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface RealTimeSignalsProps {
  signals: TradingSignal[];
  userProfile: UserProfile;
}

const SignalCard = ({ signal }: { signal: DisplayableTradingSignal }) => {
  const isBuy = signal.type === 'buy';
  const time = format(parseISO(signal.signalTime), "HH:mm:ss 'de' dd/MM", { locale: ptBR });

  return (
    <Card className="hover:border-primary/80 transition-colors duration-300">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xl font-bold">{signal.asset}</CardTitle>
        <Badge variant={isBuy ? 'default' : 'destructive'} className={cn(isBuy ? 'bg-green-600' : 'bg-red-600', 'text-white')}>
          {isBuy ? <ArrowUpRight className="mr-2 h-4 w-4" /> : <ArrowDownLeft className="mr-2 h-4 w-4" />}
          {isBuy ? 'Compra' : 'Venda'}
        </Badge>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-4 text-sm">
        <div className="flex flex-col">
          <span className="text-muted-foreground">Entrada</span>
          <span className="font-semibold">{signal.entryPrice.toFixed(4)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-muted-foreground">Stop Loss</span>
          <span className="font-semibold text-red-500">{signal.stopLoss.toFixed(4)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-muted-foreground">Take Profit</span>
          <span className="font-semibold text-green-500">{signal.takeProfit.toFixed(4)}</span>
        </div>
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground justify-between">
          <div className="flex items-center gap-1">
             <Clock className="h-3 w-3" /> 
             <span>{time}</span>
          </div>
          {signal.reason && (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger>
                        <div className="flex items-center gap-1 text-accent">
                            <Bot className="h-3 w-3" />
                            <span>Filtrado pela IA</span>
                        </div>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{signal.reason}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
          )}
      </CardFooter>
    </Card>
  );
};

const SignalSkeleton = () => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-20" />
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-5 w-20" />
        </div>
        <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-5 w-20" />
        </div>
        <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-5 w-20" />
        </div>
      </CardContent>
      <CardFooter>
        <Skeleton className="h-4 w-32" />
      </CardFooter>
    </Card>
);

export function RealTimeSignals({ signals, userProfile }: RealTimeSignalsProps) {
  const [displayableSignals, setDisplayableSignals] = useState<DisplayableTradingSignal[]>([]);
  const [processing, setProcessing] = useState(false);
  const [processedIds, setProcessedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const processSignals = async () => {
      const newSignals = signals.filter(s => !processedIds.has(s.id));
      if (newSignals.length === 0) return;

      setProcessing(true);
      
      const promises = newSignals.map(async signal => {
        const result = await filterTradingSignals({ ...signal, ...userProfile });
        return { ...signal, ...result };
      });
      
      const results = await Promise.all(promises);
      const relevantSignals = results.filter(r => !r.filtered);

      setDisplayableSignals(prev => [...relevantSignals, ...prev].slice(0, 10)); // Limit display
      setProcessedIds(prev => {
        newSignals.forEach(s => prev.add(s.id));
        return prev;
      });

      setProcessing(false);
    };

    processSignals();
  }, [signals, userProfile, processedIds]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sinais em Tempo Real</CardTitle>
        <CardDescription>
          Sinais de compra e venda filtrados pela IA com base no seu perfil.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {processing && displayableSignals.length === 0 && Array.from({length: 2}).map((_, i) => <SignalSkeleton key={i} />)}
        {displayableSignals.length > 0 ? (
          displayableSignals.map(signal => <SignalCard key={signal.id} signal={signal} />)
        ) : (
          !processing && (
            <div className="text-center py-10 text-muted-foreground">
              <p>Aguardando novos sinais...</p>
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
}
