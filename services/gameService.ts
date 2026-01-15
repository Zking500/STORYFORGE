
import { GameRoom, Player, StoryLine, GamePhase } from '../types';
import { generateRoomCode, getRandomColor } from '../constants';

/**
 * In a real application, this service would use Socket.io or WebSockets.
 * For this MVP, we use a global state + custom events to simulate 
 * communication between the Host component and the Player components.
 */

type Listener = (room: GameRoom) => void;
let listeners: Listener[] = [];

// Simulated "Server" State
let currentRoom: GameRoom = {
  code: 'DEMO',
  phase: 'LOBBY',
  players: [],
  story: [],
  currentTurnIndex: 0
};

export const gameService = {
  subscribe: (callback: Listener) => {
    listeners.push(callback);
    callback(currentRoom);
    return () => {
      listeners = listeners.filter(l => l !== callback);
    };
  },

  notify: () => {
    listeners.forEach(l => l(currentRoom));
  },

  createRoom: () => {
    currentRoom = {
      code: generateRoomCode(),
      phase: 'LOBBY',
      players: [],
      story: [],
      currentTurnIndex: 0
    };
    gameService.notify();
    return currentRoom.code;
  },

  joinRoom: (code: string, playerName: string, playerId: string) => {
    if (currentRoom.code !== code) return false;
    
    const existing = currentRoom.players.find(p => p.id === playerId);
    if (!existing) {
      const newPlayer: Player = {
        id: playerId,
        name: playerName,
        color: getRandomColor()
      };
      currentRoom.players.push(newPlayer);
    }
    gameService.notify();
    return true;
  },

  startGame: () => {
    if (currentRoom.players.length < 2) return false;
    currentRoom.phase = 'PLAYING';
    currentRoom.currentTurnIndex = 0;
    gameService.notify();
    return true;
  },

  submitLine: (playerId: string, text: string) => {
    const currentPlayer = currentRoom.players[currentRoom.currentTurnIndex];
    if (currentPlayer.id !== playerId) return false;

    const newLine: StoryLine = {
      playerId: currentPlayer.id,
      playerName: currentPlayer.name,
      playerColor: currentPlayer.color,
      text: text
    };

    currentRoom.story.push(newLine);
    
    // Move to next turn
    currentRoom.currentTurnIndex = (currentRoom.currentTurnIndex + 1) % currentRoom.players.length;
    
    // If story gets too long, maybe end? 
    if (currentRoom.story.length >= 10) {
        currentRoom.phase = 'ENDING';
    }

    gameService.notify();
    return true;
  },

  resetGame: () => {
    currentRoom.phase = 'LOBBY';
    currentRoom.story = [];
    currentRoom.currentTurnIndex = 0;
    gameService.notify();
  }
};
