'use client';

import { useState, useEffect } from 'react';
import type { UserProfile, TradingSignal } from '@/lib/types';
import { MOCK_SIGNALS } from '@/lib/mock-data';
import { AlphaHeader } from '@/components/alpha-header';
import { UserProfileForm } from '@/components/user-profile-form';
import { RealTimeSignals } from '@/components/real-time-signals';
import { SignalHistory } from '@/components/signal-history';
import { BrokerLinkButton } from '@/components/broker-link-button';
import { subMinutes } from 'date-fns';

export default function Home() {
  const [userProfile, setUserProfile] = useState<UserProfile>({
    riskProfile: 'moderate',
    tradingPreferences: 'Prefers technology stocks and short-term trades.',
  });
  const [realTimeSignals, setRealTimeSignals] = useState<TradingSignal[]>([]);
  const [historySignals, setHistorySignals] = useState<TradingSignal[]>([]);
  const [signalIndex, setSignalIndex] = useState(0);

  useEffect(() => {
    // Initialize with some history
    setHistorySignals(MOCK_SIGNALS.slice(5, 10).map(signal => ({...signal, signalTime: subMinutes(new Date(), 65).toISOString()})));

    const signalInterval = setInterval(() => {
      setSignalIndex(prevIndex => {
        const newIndex = (prevIndex + 1) % 5; // Cycle through first 5 mock signals
        const newSignal = {
          ...MOCK_SIGNALS[newIndex],
          id: `${MOCK_SIGNALS[newIndex].id}-${Date.now()}`, // Ensure unique id for each instance
          signalTime: new Date().toISOString(),
        };
        setRealTimeSignals(prevSignals => [newSignal, ...prevSignals]);
        return newIndex;
      });
    }, 15000); // New signal every 15 seconds

    const historyInterval = setInterval(() => {
      const now = new Date();
      const oneHourAgo = subMinutes(now, 60);
      
      setRealTimeSignals(prevSignals => {
        const recentSignals = prevSignals.filter(s => new Date(s.signalTime) > oneHourAgo);
        const oldSignals = prevSignals.filter(s => new Date(s.signalTime) <= oneHourAgo);

        if(oldSignals.length > 0) {
          setHistorySignals(prevHistory => [...oldSignals, ...prevHistory]);
        }
        
        return recentSignals;
      });
    }, 60000); // Check every minute

    return () => {
      clearInterval(signalInterval);
      clearInterval(historyInterval);
    };
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <AlphaHeader />
      <main className="flex-1 w-full max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          <div className="xl:col-span-2 flex flex-col gap-8">
            <RealTimeSignals
              signals={realTimeSignals}
              userProfile={userProfile}
            />
            <SignalHistory signals={historySignals} />
          </div>

          <div className="xl:col-span-1">
            <UserProfileForm
              userProfile={userProfile}
              onProfileChange={setUserProfile}
            />
          </div>
        </div>
      </main>
      <BrokerLinkButton />
    </div>
  );
}
