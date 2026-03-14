import React, { useState } from 'react';
import SetupWizard from './SetupWizard';
import EventLog from './EventLog';
import UpdateCards from './UpdateCards';
import { Ship, Play } from 'lucide-react';
import './index.css';

export default function App() {
  const [setupComplete, setSetupComplete] = useState(
    localStorage.getItem('shiplog_setup') === 'true'
  );

  const handleComplete = () => {
    localStorage.setItem('shiplog_setup', 'true');
    setSetupComplete(true);
  };

  const runDemo = () => {
    fetch('http://localhost:5000/demo', { method: 'POST' })
      .catch(console.error);
  };

  return (
    <div className="min-h-screen font-sans text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-950 p-4 md:p-8">
      {!setupComplete && (
        <SetupWizard onComplete={handleComplete} onRunDemo={runDemo} />
      )}
      
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-200 dark:border-gray-800 pb-6">
          <div className="flex items-center gap-5">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3.5 rounded-2xl shadow-xl shadow-blue-500/30">
              <Ship className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">Shiplog.</h1>
              <p className="text-gray-500 dark:text-gray-400 font-medium tracking-wide mt-1">One push. Three audiences. Zero writing.</p>
            </div>
          </div>
          
          <button 
            onClick={runDemo}
            className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 px-6 py-3 rounded-xl font-semibold shadow-xl transition-all active:scale-95 group"
          >
            <Play className="w-4 h-4 fill-current group-hover:text-blue-500 transition-colors" />
            Simulate Push
          </button>
        </header>

        <main className="grid lg:grid-cols-4 gap-8 pb-12">
          <div className="lg:col-span-1">
            <EventLog />
          </div>
          <div className="lg:col-span-3 flex flex-col">
             <div className="bg-white/40 dark:bg-gray-900/40 backdrop-blur-3xl p-8 rounded-3xl border border-white dark:border-gray-800 shadow-sm flex-1">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-800 dark:text-gray-200">
                  <span className="w-2 h-8 rounded-full bg-blue-500 inline-block mr-1"></span>
                  Generated Stakeholder Updates
                </h2>
                <UpdateCards />
             </div>
          </div>
        </main>
      </div>
    </div>
  );
}
