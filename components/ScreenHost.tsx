
import React, { useState, useEffect, useRef } from 'react';
import { GameRoom } from '../types';
import { gameService } from '../services/gameService';

interface ScreenHostProps {
  onExit: () => void;
}

const ScreenHost: React.FC<ScreenHostProps> = ({ onExit }) => {
  const [room, setRoom] = useState<GameRoom | null>(null);
  const storyEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gameService.createRoom();
    const unsubscribe = gameService.subscribe((updatedRoom) => {
      setRoom({ ...updatedRoom });
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    storyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [room?.story]);

  if (!room) return null;

  const handleStartGame = () => {
    gameService.startGame();
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col p-8 overflow-hidden">
      {/* Header Info */}
      <div className="flex justify-between items-start mb-8">
        <div>
            <h2 className="text-4xl font-comic text-white drop-shadow-md">STORYFORGE</h2>
            <div className="flex items-center gap-2 mt-2">
                <span className="px-3 py-1 bg-indigo-600 rounded-full text-xs font-bold uppercase">Room Code</span>
                <span className="text-5xl font-comic text-yellow-400 tracking-tighter">{room.code}</span>
            </div>
        </div>

        <div className="flex flex-col items-end gap-2">
             <button 
                onClick={onExit}
                className="text-slate-500 hover:text-white transition-colors text-sm underline"
             >
                Exit Game
             </button>
             <div className="flex gap-2">
                {room.players.map(p => (
                    <div 
                        key={p.id} 
                        className="w-12 h-12 rounded-full border-2 flex items-center justify-center font-comic text-xl text-white shadow-lg animate-bounce"
                        style={{ backgroundColor: p.color, borderColor: 'white' }}
                        title={p.name}
                    >
                        {p.name.charAt(0).toUpperCase()}
                    </div>
                ))}
             </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex gap-8 min-h-0">
        
        {/* Story Scroll / Pergamino */}
        <div className="flex-1 bg-white rounded-3xl manga-border p-12 overflow-y-auto relative shadow-2xl">
          <div className="max-w-2xl mx-auto space-y-6">
            {room.phase === 'LOBBY' && (
              <div className="h-full flex flex-col items-center justify-center text-center py-20">
                <h3 className="text-5xl font-marker text-slate-800 mb-6">WAITING FOR LEGENDS...</h3>
                <p className="text-2xl text-slate-500 font-medium italic">
                    Tell your friends to join using code <span className="text-pink-600 font-bold">{room.code}</span>
                </p>
                {room.players.length >= 2 ? (
                    <button 
                        onClick={handleStartGame}
                        className="mt-12 px-10 py-5 bg-green-500 hover:bg-green-400 text-white font-comic text-3xl rounded-2xl manga-border transition-all transform hover:scale-110 active:scale-95"
                    >
                        START TALE!
                    </button>
                ) : (
                    <div className="mt-12 p-4 bg-yellow-100 border-2 border-yellow-400 text-yellow-800 rounded-xl font-bold">
                        Need at least 2 players to begin
                    </div>
                )}
              </div>
            )}

            {room.phase === 'PLAYING' && (
                <div className="space-y-8">
                    {room.story.length === 0 && (
                        <div className="text-center py-20 italic text-3xl text-slate-400 font-marker">
                            The pages are empty. Who will write the first word?
                        </div>
                    )}
                    {room.story.map((line, idx) => (
                        <div key={idx} className="relative group">
                            <span 
                                className="absolute -left-6 -top-2 px-2 py-1 text-[10px] font-bold text-white rounded uppercase transform -rotate-12"
                                style={{ backgroundColor: line.playerColor }}
                            >
                                {line.playerName}
                            </span>
                            <p className="text-3xl font-marker text-slate-800 leading-relaxed border-b-2 border-slate-100 pb-4">
                                {line.text}
                            </p>
                        </div>
                    ))}
                    
                    {/* Turn Indicator for Host Screen */}
                    {room.players.length > 0 && (
                        <div className="pt-10 flex items-center justify-center">
                            <div className="flex items-center gap-4 px-6 py-3 bg-slate-900 text-white rounded-full font-comic text-xl">
                                <div 
                                    className="w-4 h-4 rounded-full animate-ping" 
                                    style={{backgroundColor: room.players[room.currentTurnIndex].color}}
                                ></div>
                                <span>{room.players[room.currentTurnIndex].name.toUpperCase()} IS WRITING...</span>
                            </div>
                        </div>
                    )}
                    <div ref={storyEndRef} />
                </div>
            )}

            {room.phase === 'ENDING' && (
                <div className="text-center py-10">
                    <h3 className="text-6xl font-comic text-pink-600 mb-8">THE END</h3>
                    <div className="space-y-4 text-left p-6 bg-slate-50 rounded-xl">
                        {room.story.map((line, idx) => (
                             <span key={idx} className="text-xl text-slate-800 leading-normal">
                                {line.text}{' '}
                             </span>
                        ))}
                    </div>
                    <button 
                        onClick={() => gameService.resetGame()}
                        className="mt-10 px-8 py-4 bg-indigo-600 text-white font-comic text-2xl rounded-xl"
                    >
                        PLAY AGAIN?
                    </button>
                </div>
            )}
          </div>
        </div>

        {/* Sidebar Player List */}
        <div className="w-64 flex flex-col gap-4">
            <div className="bg-slate-900 rounded-2xl p-4 manga-border border-indigo-500">
                <h4 className="font-comic text-indigo-400 mb-4 text-xl tracking-wider uppercase">Adventurers</h4>
                <div className="space-y-3">
                    {room.players.length === 0 && <p className="text-slate-600 italic">No one yet...</p>}
                    {room.players.map((p, idx) => (
                        <div 
                            key={p.id} 
                            className={`flex items-center gap-3 p-2 rounded-lg transition-all ${idx === room.currentTurnIndex && room.phase === 'PLAYING' ? 'bg-white/10 scale-105 ring-2 ring-white/20' : ''}`}
                        >
                            <div className="w-8 h-8 rounded-full flex-shrink-0" style={{backgroundColor: p.color}}></div>
                            <span className="font-bold text-slate-200 truncate">{p.name}</span>
                            {idx === room.currentTurnIndex && room.phase === 'PLAYING' && (
                                <span className="ml-auto text-yellow-400 font-bold text-xs animate-pulse">✎</span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
            
            <div className="mt-auto bg-slate-900 rounded-2xl p-4 border-2 border-slate-800 italic text-slate-500 text-sm">
                <p>"The best stories are the ones we fail at writing together."</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ScreenHost;
