import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowLeft, ExternalLink } from 'lucide-react';

export const ZeusHeader = () => {
  return (
    <header className="py-4 px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
            <ArrowRight className="h-6 w-6 text-primary hidden sm:block" />
            <h1 className="text-3xl font-bold tracking-tight text-center sm:text-left" style={{ textShadow: '0 0 10px hsl(var(--primary))' }}>
                Zeus Trading IA 2.0
            </h1>
            <ArrowLeft className="h-6 w-6 text-primary hidden sm:block" />
        </div>
        <div className="text-center sm:text-left">
            <p className="text-lg text-muted-foreground">Análises com Inteligência Artificial</p>
        </div>
        <Button asChild className="shadow-[0_0_15px_hsl(var(--primary)/0.5)]">
            <a href="https://traderoom.broker7k.com" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                Abrir Corretora
            </a>
        </Button>
    </header>
  );
};
