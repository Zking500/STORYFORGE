
import React, { useState, useEffect } from 'react';
import { GameRoom } from '../types';
import { gameService } from '../services/gameService';

interface ControllerPlayerProps {
  playerId: string;
  onExit: () => void;
}

const ControllerPlayer: React.FC<ControllerPlayerProps> = ({ playerId, onExit }) => {
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [joined, setJoined] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [currentLine, setCurrentLine] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const unsubscribe = gameService.subscribe((updatedRoom) => {
      setRoom({ ...updatedRoom });
    });
    return unsubscribe;
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) return;
    
    const success = gameService.joinRoom(code.toUpperCase(), name, playerId);
    if (success) {
      setJoined(true);
      setError('');
    } else {
      setError('Invalid Room Code!');
    }
  };

  const handleSubmitLine = () => {
    if (!currentLine.trim()) return;
    gameService.submitLine(playerId, currentLine.trim());
    setCurrentLine('');
  };

  if (!joined) {
    return (
      <div className="min-h-screen bg-pink-600 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white rounded-3xl p-8 manga-border space-y-6 shadow-2xl">
          <h2 className="text-4xl font-comic text-slate-900 text-center uppercase tracking-tighter">Enter the Arena</h2>
          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-1">Room Code</label>
              <input 
                type="text" 
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                placeholder="EX: DEMO"
                maxLength={4}
                className="w-full p-4 bg-slate-100 rounded-xl border-2 border-slate-200 focus:border-pink-500 outline-none font-comic text-3xl text-center uppercase tracking-widest text-pink-600"
              />
            </div>
            <div>
                <label className="block text-xs font-black text-slate-500 uppercase mb-1">Your Alias</label>
                <input 
                    type="text" 
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Wicked Bard"
                    className="w-full p-4 bg-slate-100 rounded-xl border-2 border-slate-200 focus:border-pink-500 outline-none font-bold text-xl text-slate-800"
                />
            </div>
            {error && <p className="text-red-500 font-bold text-center text-sm">{error}</p>}
            <button 
                type="submit"
                className="w-full py-5 bg-pink-600 hover:bg-pink-500 text-white font-comic text-2xl rounded-2xl transition-all shadow-[0_5px_0_rgba(157,23,77,1)] active:translate-y-1 active:shadow-none"
            >
                JOIN GAME
            </button>
          </form>
          <button onClick={onExit} className="w-full text-slate-400 text-xs font-bold uppercase hover:text-slate-600">Back to Selection</button>
        </div>
      </div>
    );
  }

  const isMyTurn = room?.phase === 'PLAYING' && room.players[room.currentTurnIndex]?.id === playerId;
  const myPlayer = room?.players.find(p => p.id === playerId);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col text-white">
      {/* Top Banner */}
      <div className="bg-slate-800 p-4 border-b-4 border-black flex justify-between items-center">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-white" style={{backgroundColor: myPlayer?.color}}></div>
            <span className="font-comic text-xl uppercase tracking-wider">{myPlayer?.name}</span>
        </div>
        <div className="text-xs font-bold opacity-50 uppercase">Room: {room?.code}</div>
      </div>

      <div className="flex-1 flex flex-col p-6 items-center justify-center gap-8">
        {room?.phase === 'LOBBY' && (
            <div className="text-center space-y-6">
                <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mx-auto border-4 border-dashed border-white/20 animate-spin-slow">
                    <span className="text-4xl">⏳</span>
                </div>
                <h3 className="text-3xl font-comic text-indigo-400">Waiting for Host...</h3>
                <p className="text-slate-400 font-medium px-8 italic">
                    Chill out! The host will start the game once everyone has arrived at the tavern.
                </p>
                <div className="text-xs text-slate-600 font-bold">Player ID: {playerId}</div>
            </div>
        )}

        {room?.phase === 'PLAYING' && (
            <div className="w-full max-w-lg space-y-6">
                {isMyTurn ? (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-yellow-400 text-slate-900 p-4 rounded-xl manga-border font-comic text-3xl text-center transform rotate-1">
                            IT'S YOUR TURN! 💥
                        </div>
                        <div className="space-y-2">
                             <label className="block text-sm font-black text-indigo-300 uppercase">Write the next line of the saga:</label>
                             <textarea 
                                value={currentLine}
                                onChange={e => setCurrentLine(e.target.value)}
                                className="w-full h-40 p-6 bg-white text-slate-900 rounded-3xl manga-border text-xl font-marker focus:ring-4 focus:ring-indigo-500/50 outline-none resize-none"
                                placeholder="And then, the dragon sneezed so hard that..."
                             />
                        </div>
                        <button 
                            onClick={handleSubmitLine}
                            disabled={!currentLine.trim()}
                            className="w-full py-6 bg-green-500 hover:bg-green-400 disabled:bg-slate-700 disabled:opacity-50 text-white font-comic text-4xl rounded-3xl manga-border transition-all shadow-[0_8px_0_rgba(21,128,61,1)] active:translate-y-1 active:shadow-none"
                        >
                            SEND LINE
                        </button>
                    </div>
                ) : (
                    <div className="text-center py-10 space-y-6">
                         <h3 className="text-3xl font-comic text-slate-500">Wait for your turn...</h3>
                         <div className="p-6 bg-slate-800/50 rounded-2xl border-2 border-slate-700">
                            <p className="text-indigo-400 font-bold mb-2">Currently writing:</p>
                            <span className="text-2xl font-comic text-white animate-pulse">
                                {room.players[room.currentTurnIndex]?.name}
                            </span>
                         </div>
                         <p className="text-xs text-slate-600 font-bold italic">Watch the big screen to see the story unfold!</p>
                    </div>
                )}
            </div>
        )}

        {room?.phase === 'ENDING' && (
            <div className="text-center space-y-8">
                 <h3 className="text-5xl font-comic text-pink-500 italic">EPIC TALE CONCLUDED!</h3>
                 <p className="text-slate-300 text-lg">Check the host screen to read the full masterpiece.</p>
                 <div className="flex justify-center gap-4">
                     <button onClick={() => setJoined(false)} className="px-6 py-3 bg-slate-800 rounded-xl text-sm font-bold border-2 border-slate-700">JOIN NEW ROOM</button>
                 </div>
            </div>
        )}
      </div>

      {/* Footer Nav */}
      <div className="p-4 flex justify-center opacity-30 hover:opacity-100 transition-opacity">
          <button onClick={() => setJoined(false)} className="text-[10px] font-black uppercase tracking-widest text-white/50 border border-white/20 px-4 py-1 rounded-full">Leave Game</button>
      </div>
    </div>
  );
};

export default ControllerPlayer;
