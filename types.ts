export interface GameTheme {
  name: string;
  description: string;
  skyColor: string;
  groundColor: string;
  playerColor: string;
  obstacleColor: string;
  accentColor: string; // Used for UI highlights
}

export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Player extends GameObject {
  vy: number; // Vertical velocity
  isJumping: boolean;
}

export interface Obstacle extends GameObject {
  passed: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}
