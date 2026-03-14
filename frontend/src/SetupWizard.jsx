import React, { useState } from 'react';
import { Rocket, Mail, MessageSquare, Play } from 'lucide-react';

export default function SetupWizard({ onComplete, onRunDemo }) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({ webhook: '', email: '', telegram: '' });

  const steps = [
    { title: "GitHub Webhook", icon: <Rocket className="w-6 h-6" />, desc: "Link your repository to ShipLog via Webhooks." },
    { title: "Investor Email", icon: <Mail className="w-6 h-6" />, desc: "Who should receive the business updates?" },
    { title: "Telegram", icon: <MessageSquare className="w-6 h-6" />, desc: "Where should the team standup go?" },
    { title: "Run Demo", icon: <Play className="w-6 h-6" />, desc: "See it in action with fake commit data." }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-xl w-full p-8 border border-gray-100 dark:border-gray-700 animate-fade-in relative overflow-hidden">
        
        {/* Decorative background */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>

        <h2 className="text-3xl font-bold mb-2 tracking-tight text-gray-900 dark:text-white">Welcome to ShipLog.</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">Let's get your automated updates configured in 4 easy steps.</p>

        <div className="flex justify-between mb-8 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 dark:bg-gray-700 -z-10 -translate-y-1/2 rounded"></div>
          {steps.map((s, i) => (
            <div key={i} className={`flex flex-col items-center gap-2 ${step > i ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-gray-600'}`}>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-800 transition-colors duration-300 ${step > i ? 'bg-blue-100 dark:bg-blue-900/50' : 'bg-gray-100 dark:bg-gray-800'}`}>
                {s.icon}
              </div>
              <span className="text-xs font-medium font-mono">{i + 1}</span>
            </div>
          ))}
        </div>

        <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl border border-gray-100 dark:border-gray-700 mb-8 min-h-[160px] flex flex-col justify-center">
          <h3 className="text-xl font-semibold mb-1">{steps[step-1].title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{steps[step-1].desc}</p>
          
          {step === 1 && (
             <input type="text" placeholder="https://api.shiplog.app/webhook/github" className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" value={data.webhook} onChange={e => setData({...data, webhook: e.target.value})} />
          )}
          {step === 2 && (
             <input type="email" placeholder="investors@yourfund.com" className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" value={data.email} onChange={e => setData({...data, email: e.target.value})} />
          )}
          {step === 3 && (
             <input type="text" placeholder="@your_telegram_channel" className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" value={data.telegram} onChange={e => setData({...data, telegram: e.target.value})} />
          )}
          {step === 4 && (
             <div className="flex items-center gap-4 text-emerald-600 dark:text-emerald-400 font-medium p-4 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">
               <div className="w-3 h-3 rounded-full bg-emerald-500 animate-[ping_1.5s_ease-in-out_infinite]"></div>
               Ready to test! Click complete to run a simulated push event.
             </div>
          )}
        </div>

        <div className="flex justify-between items-center">
          <button onClick={() => setStep(s => Math.max(1, s - 1))} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${step === 1 ? 'opacity-0 pointer-events-none' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'}`}>Back</button>
          
          <button onClick={() => {
            if (step < 4) setStep(s => s + 1);
            else {
              onComplete();
              onRunDemo();
            }
          }} className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-lg shadow-blue-500/30 transition-all active:scale-95 flex items-center gap-2">
            {step === 4 ? "Complete & Demo" : "Continue"}
            {step < 4 && <span className="text-xl leading-none">→</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
