import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const BrokerLinkButton = () => {
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Button asChild size="lg" className="shadow-2xl">
        <a href="https://traderoom.broker7k.com" target="_blank" rel="noopener noreferrer">
          <ExternalLink className="mr-2 h-5 w-5" />
          Abrir Corretora
        </a>
      </Button>
    </div>
  );
};
