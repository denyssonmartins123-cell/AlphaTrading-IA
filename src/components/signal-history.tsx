import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { TradingSignal } from '@/lib/types';
import { cn } from '@/lib/utils';

interface SignalHistoryProps {
  signals: TradingSignal[];
}

const getMockResult = (id: string) => {
    const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    if(hash % 3 === 0) return <Badge variant="outline" className="text-red-500 border-red-500/50">Prejuízo</Badge>;
    if(hash % 3 === 1) return <Badge variant="outline" className="text-green-500 border-green-500/50">Lucro</Badge>;
    return <Badge variant="secondary">Fechado</Badge>;
}

export function SignalHistory({ signals }: SignalHistoryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Histórico de Sinais</CardTitle>
        <CardDescription>
          Veja o desempenho dos sinais enviados anteriormente.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Ativo</TableHead>
                <TableHead className="hidden sm:table-cell">Horário</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Entrada</TableHead>
                <TableHead className="text-right hidden md:table-cell">Stop/Take</TableHead>
                <TableHead className="text-right">Resultado</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {signals.length > 0 ? signals.map(signal => (
                <TableRow key={signal.id}>
                    <TableCell className="font-medium">{signal.asset}</TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{format(parseISO(signal.signalTime), 'dd/MM HH:mm', { locale: ptBR })}</TableCell>
                    <TableCell>
                        <span className={cn('flex items-center gap-1', signal.type === 'buy' ? 'text-green-500' : 'text-red-500')}>
                            {signal.type === 'buy' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                            {signal.type === 'buy' ? 'Compra' : 'Venda'}
                        </span>
                    </TableCell>
                    <TableCell className="text-right">{signal.entryPrice.toFixed(4)}</TableCell>
                    <TableCell className="text-right hidden md:table-cell">
                        <div className="flex flex-col">
                            <span className="text-red-500">{signal.stopLoss.toFixed(4)}</span>
                            <span className="text-green-500">{signal.takeProfit.toFixed(4)}</span>
                        </div>
                    </TableCell>
                    <TableCell className="text-right">{getMockResult(signal.id)}</TableCell>
                </TableRow>
                )) : (
                    <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                            Nenhum sinal no histórico.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
            </Table>
        </div>
      </CardContent>
    </Card>
  );
}
