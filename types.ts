export enum GameState {
  READY = 'READY',
  PITCHING = 'PITCHING',
  BALL_IN_PLAY = 'BALL_IN_PLAY',
  RESULT_SHOWN = 'RESULT_SHOWN'
}

export enum PitchResult {
  NONE = 'NONE',
  STRIKE = 'STRIKE',
  BALL = 'BALL', // Not implemented in simple mode but good to have
  FOUL = 'FOUL',
  HIT = 'HIT',
  HOMERUN = 'HOMERUN'
}

export interface GameStats {
  score: number;
  strikes: number;
  balls: number;
  outs: number;
  inning: number;
  isTop: boolean;
}

export interface HitData {
  distance: number; // meters
  velocity: number; // m/s
  angle: number; // degrees
  result: PitchResult;
}