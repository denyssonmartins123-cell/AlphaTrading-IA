'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ExternalLink, Users } from 'lucide-react';

interface AlphaHeaderProps {
  onButtonClick: () => void;
}

export const AlphaHeader = ({ onButtonClick }: AlphaHeaderProps) => {
  const [activeUsers, setActiveUsers] = useState(0);

  useEffect(() => {
    // Gera um número inicial aleatório de usuários entre 150 e 250
    const initialUsers = Math.floor(Math.random() * 101) + 150;
    setActiveUsers(initialUsers);

    // Atualiza o número de usuários a cada 3-5 segundos
    const interval = setInterval(() => {
      setActiveUsers(prevUsers => {
        const fluctuation = Math.floor(Math.random() * 5) - 2; // Flutuação entre -2 e +2
        const newUsers = prevUsers + fluctuation;
        return newUsers > 50 ? newUsers : 50; // Garante que o número não caia muito
      });
    }, Math.random() * 2000 + 3000); // Intervalo aleatório entre 3 e 5 segundos

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="py-8 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center gap-4 text-center">
        <div className="absolute top-4 right-4 bg-card/50 backdrop-blur-sm border border-primary/30 rounded-full px-4 py-2 flex items-center gap-2 text-sm shadow-md">
            <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/75 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
            </div>
            <span>{activeUsers} usuários online</span>
        </div>
        <div className="flex flex-col items-center gap-2">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight" style={{ textShadow: '0 0 15px hsl(var(--primary))' }}>
                Alpha Trading IA 1.0
            </h1>
            <p className="text-lg text-muted-foreground">Análises com Inteligência Artificial</p>
        </div>
        <Button asChild className="shadow-[0_0_15px_hsl(var(--primary)/0.5)] mt-4 animate-button-float hover:shadow-[0_0_25px_hsl(var(--primary)/0.8)] transition-shadow duration-300" onClick={onButtonClick}>
            <a href="https://traderoom.broker7k.com" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                Abrir Corretora
            </a>
        </Button>
    </header>
  );
};
