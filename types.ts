export interface Vector {
  x: number;
  y: number;
}

export interface Player {
  position: Vector;
  velocity: Vector;
  radius: number;
  color: string;
}

export interface Web {
  anchor: Vector | null;
  maxLength: number;
}

export interface Particle {
    position: Vector;
    velocity: Vector;
    radius: number;
    alpha: number;
    color: string;
    isDebris?: boolean;
}

export enum GameStatus {
  Ready,
  Playing,
  GameOver,
}