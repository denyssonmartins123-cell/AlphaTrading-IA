import { Bell } from 'lucide-react';
import { Broker7KLogo } from '@/components/broker7k-logo';
import { Button } from '@/components/ui/button';

export const AlphaHeader = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Broker7KLogo />
        <div className="mx-4 h-6 w-px bg-border" />
        <h1 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
          Alpha Trading IA 1.0
        </h1>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
            <span className="sr-only">Notificações</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
