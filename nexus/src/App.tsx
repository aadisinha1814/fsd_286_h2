/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="flex flex-1 flex-col overflow-hidden">
          {activeTab === 'overview' ? (
            <Dashboard />
          ) : (
            <div className="flex flex-1 items-center justify-center p-8">
              <div className="text-center">
                <h2 className="text-2xl font-bold tracking-tight">Coming Soon</h2>
                <p className="text-muted-foreground">The {activeTab} section is currently under development.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </TooltipProvider>
  );
}

