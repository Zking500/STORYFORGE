
export type GamePhase = 'LOBBY' | 'PLAYING' | 'ENDING';

export interface Player {
  id: string;
  name: string;
  color: string;
  isHost?: boolean;
}

export interface StoryLine {
  playerId: string;
  playerName: string;
  playerColor: string;
  text: string;
}

export interface GameRoom {
  code: string;
  phase: GamePhase;
  players: Player[];
  story: StoryLine[];
  currentTurnIndex: number;
}

export interface AppState {
  view: 'SELECTION' | 'HOST' | 'CONTROLLER';
  roomCode: string;
  playerName: string;
  playerId: string;
}
