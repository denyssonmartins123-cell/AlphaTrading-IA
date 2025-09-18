import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

export const AlphaHeader = () => {
  return (
    <header className="py-8 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center gap-4 text-center">
        <div className="flex flex-col items-center gap-2">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight" style={{ textShadow: '0 0 15px hsl(var(--primary))' }}>
                Alpha Trading IA 1.0
            </h1>
            <p className="text-lg text-muted-foreground">Análises com Inteligência Artificial</p>
        </div>
        <Button asChild className="shadow-[0_0_15px_hsl(var(--primary)/0.5)] mt-4">
            <a href="https://traderoom.broker7k.com" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                Abrir Corretora
            </a>
        </Button>
    </header>
  );
};
