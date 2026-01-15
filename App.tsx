
import React, { useState, useEffect } from 'react';
import { AppState } from './types';
import ScreenHost from './components/ScreenHost';
import ControllerPlayer from './components/ControllerPlayer';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    view: 'SELECTION',
    roomCode: '',
    playerName: '',
    playerId: Math.random().toString(36).substring(7)
  });

  const goHost = () => {
    setAppState(prev => ({ ...prev, view: 'HOST' }));
  };

  const goJoin = () => {
    setAppState(prev => ({ ...prev, view: 'CONTROLLER' }));
  };

  if (appState.view === 'HOST') {
    return <ScreenHost onExit={() => setAppState(prev => ({...prev, view: 'SELECTION'}))} />;
  }

  if (appState.view === 'CONTROLLER') {
    return <ControllerPlayer playerId={appState.playerId} onExit={() => setAppState(prev => ({...prev, view: 'SELECTION'}))} />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-900">
      <div className="max-w-md w-full text-center space-y-8">
        <header className="space-y-2">
          <h1 className="text-6xl font-comic text-pink-500 italic drop-shadow-[0_5px_0_rgba(255,255,255,1)] tracking-widest animate-float">
            STORYFORGE
          </h1>
          <p className="text-slate-400 font-medium">Collaborative Storytelling Madness</p>
        </header>

        <div className="grid grid-cols-1 gap-4">
          <button 
            onClick={goHost}
            className="group relative px-8 py-6 bg-indigo-600 hover:bg-indigo-500 rounded-2xl manga-border transition-transform active:scale-95 overflow-hidden"
          >
            <span className="relative z-10 text-2xl font-comic text-white">CREATE SCREEN (HOST)</span>
            <div className="absolute inset-0 bg-white/10 transform -skew-x-12 translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
          </button>

          <button 
            onClick={goJoin}
            className="group relative px-8 py-6 bg-pink-600 hover:bg-pink-500 rounded-2xl manga-border transition-transform active:scale-95 overflow-hidden"
          >
            <span className="relative z-10 text-2xl font-comic text-white">JOIN AS PLAYER</span>
            <div className="absolute inset-0 bg-white/10 transform -skew-x-12 translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
          </button>
        </div>

        <footer className="pt-10 text-slate-600 text-sm">
          <p>Tip: Open this page in two separate windows to test as both Host and Player!</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
