import React, { useState, useEffect } from 'react';
import { Share, PlusSquare, ArrowUp, MoreVertical, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AddToHomeScreen() {
  const [device, setDevice] = useState('unknown');

  useEffect(() => {
    const userAgent = window.navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) {
      setDevice('ios');
    } else if (/android/.test(userAgent)) {
      setDevice('android');
    } else {
      setDevice('desktop');
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 p-8 text-center relative">
        
        <div className="w-20 h-20 bg-[#12ccf7]/10 rounded-2xl mx-auto flex items-center justify-center mb-6">
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/71164d9b0_BlackSquarebackgroundFisticonforbase55.png" alt="GAIN Power" className="w-12 h-12 rounded-lg" />
        </div>

        <h1 className="text-2xl font-black text-slate-900 mb-2">Install GAIN Power</h1>
        <p className="text-slate-500 mb-8 font-medium text-sm">
          Add our app to your home screen for quick access to jobs, network, and tools.
        </p>

        {device === 'ios' && (
          <div className="bg-slate-50 rounded-2xl p-6 text-left border border-slate-100">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="bg-black text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">iOS</span>
              Instructions
            </h3>
            <ol className="space-y-4 text-sm text-slate-600 font-medium">
              <li className="flex items-center gap-3">
                <span className="w-6 text-center font-bold text-slate-300">1</span>
                Tap the <Share className="w-5 h-5 text-blue-500 inline mx-1" /> Share button below
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 text-center font-bold text-slate-300">2</span>
                Scroll down and tap <br/> 
                <span className="bg-white px-2 py-1 rounded shadow-sm border border-slate-200 inline-flex items-center gap-1 mt-1">
                  <PlusSquare className="w-4 h-4 text-slate-700" /> Add to Home Screen
                </span>
              </li>
            </ol>
            <div className="mt-6 flex justify-center animate-bounce">
              <ArrowUp className="w-6 h-6 text-blue-500" />
            </div>
          </div>
        )}

        {device === 'android' && (
          <div className="bg-slate-50 rounded-2xl p-6 text-left border border-slate-100">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="bg-green-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">A</span>
              Android Instructions
            </h3>
            <ol className="space-y-4 text-sm text-slate-600 font-medium">
              <li className="flex items-center gap-3">
                <span className="w-6 text-center font-bold text-slate-300">1</span>
                Tap the <MoreVertical className="w-5 h-5 text-slate-700 inline mx-1" /> Menu button
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 text-center font-bold text-slate-300">2</span>
                Tap <strong>Install App</strong> or <strong>Add to Home screen</strong>
              </li>
            </ol>
          </div>
        )}

        {device === 'desktop' && (
          <div className="bg-slate-50 rounded-2xl p-6 text-center border border-slate-100">
            <Download className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <h3 className="font-bold text-slate-900 mb-2">Desktop Browser</h3>
            <p className="text-sm text-slate-600 font-medium">
              Look for the install icon <Download className="w-4 h-4 inline text-slate-500 mx-1" /> in your address bar, or open this page on your mobile device.
            </p>
          </div>
        )}

        <Button variant="outline" className="w-full mt-6 rounded-xl font-bold" onClick={() => window.history.back()}>
          Back
        </Button>
      </div>
    </div>
  );
}