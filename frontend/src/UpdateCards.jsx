import React, { useState, useEffect } from 'react';
import { Copy, Check, Sparkles, Code2 } from 'lucide-react';

export default function UpdateCards() {
  const [updates, setUpdates] = useState(null);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    // Optionally fetch history to populate initially
    fetch('http://localhost:5000/api/history')
      .then(res => res.json())
      .then(data => {
        if (data.length > 0 && data[0].updates) {
           setUpdates(data[0].updates);
        }
      })
      .catch(console.error);

    const evSource = new EventSource('http://localhost:5000/api/stream');
    evSource.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.status === 'done' && data.updates) {
        setUpdates(data.updates);
      }
    };
    return () => evSource.close();
  }, []);

  const handleCopy = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const Card = ({ title, icon, colorClass, textKey, desc, bgClass }) => (
    <div className={`rounded-xl border shadow-sm p-6 relative overflow-hidden transition-all duration-500 bg-white dark:bg-gray-800 text-left ${colorClass}`}>
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-bl-full opacity-10 pointer-events-none ${bgClass}`}></div>
      
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg ${bgClass} bg-opacity-20`}>{icon}</div>
            <h3 className="font-bold text-gray-900 dark:text-white">{title}</h3>
          </div>
          <p className="text-xs text-gray-500 tracking-wide font-medium ml-1 uppercase">{desc}</p>
        </div>
        
        {updates && updates[textKey] && (
          <button 
            onClick={() => handleCopy(textKey, updates[textKey])}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors text-gray-500"
            title="Copy to clipboard"
          >
            {copied === textKey ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
          </button>
        )}
      </div>

      <div className="relative z-10 min-h-[160px] max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
        {!updates || !updates[textKey] ? (
          <div className="space-y-3 animate-pulse opacity-40 mt-4">
            <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700"></div>
            <div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-700"></div>
            <div className="h-4 w-5/6 rounded bg-gray-200 dark:bg-gray-700"></div>
            <div className="h-4 w-1/2 rounded bg-gray-200 dark:bg-gray-700"></div>
          </div>
        ) : (
          <div className="text-[15px] text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
            {updates[textKey]}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="grid md:grid-cols-3 gap-6 animate-fade-in opacity-0" style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}>
      <Card 
        title="Investor Update" 
        icon={<TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />} 
        colorClass="border-blue-200 dark:border-blue-900/50 hover:border-blue-400" 
        bgClass="bg-blue-500"
        textKey="investor"
        desc="Impact & Progress"
      />
      <Card 
        title="User Changelog" 
        icon={<Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />} 
        colorClass="border-emerald-200 dark:border-emerald-900/50 hover:border-emerald-400" 
        bgClass="bg-emerald-500"
        textKey="changelog"
        desc="Features & Fixes"
      />
      <Card 
        title="Team Standup" 
        icon={<Code2 className="w-5 h-5 text-amber-600 dark:text-amber-400" />} 
        colorClass="border-amber-200 dark:border-amber-900/50 hover:border-amber-400" 
        bgClass="bg-amber-500"
        textKey="standup"
        desc="Technical Details"
      />
    </div>
  );
}

const TrendingUp = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>
);
