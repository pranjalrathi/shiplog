import React, { useEffect, useState, useRef } from 'react';
import { Activity, CheckCircle2, XCircle, Loader2, GitCommit } from 'lucide-react';

export default function EventLog() {
  const [events, setEvents] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/history')
      .then(res => res.json())
      .then(data => {
        const historyEvents = data.map(d => ({
          id: d.id,
          message: `Saved push to ${d.repo} with ${d.commits?.length || 0} commits`,
          status: 'done'
        }));
        setEvents(historyEvents.reverse());
      })
      .catch(err => console.error("History fetch error:", err));
      
    const evSource = new EventSource('http://localhost:5000/api/stream');
    evSource.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if(data.message !== "Updates Ready") {
          setEvents(prev => [...prev.slice(-20), { id: Date.now() + Math.random(), ...data }]);
      }
    };
    return () => evSource.close();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  return (
    <div className="flex flex-col h-[500px] bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden text-left">
      <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3 bg-gray-50 dark:bg-gray-900/50">
        <Activity className="w-5 h-5 text-blue-500" />
        <h3 className="font-semibold text-gray-800 dark:text-gray-100">Live Agent Pipeline</h3>
        <span className="ml-auto flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {events.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 gap-3">
            <GitCommit className="w-8 h-8 opacity-20" />
            <p className="text-sm">Waiting for push events...</p>
          </div>
        )}
        {events.map((ev) => (
          <div key={ev.id} className="animate-fade-in flex items-start gap-3 text-sm">
            <div className="mt-0.5 shrink-0">
              {ev.status === 'processing' && <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />}
              {ev.status === 'done' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              {ev.status === 'error' && <XCircle className="w-4 h-4 text-red-500" />}
            </div>
            <div className="flex-1">
              <span className={`
                ${ev.status === 'error' ? 'text-red-600 dark:text-red-400 font-medium' : ''}
                ${ev.status === 'done' ? 'text-gray-600 dark:text-gray-300' : ''}
                ${ev.status === 'processing' ? 'text-gray-900 dark:text-white font-medium' : ''}
              `}>
                {ev.message}
              </span>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
