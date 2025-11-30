import React, { useState } from 'react';
import { GameScene } from './components/GameScene';
import { GameState, PitchResult, GameStats } from './types';
import { getCommentary } from './services/geminiService';
import { Mic } from 'lucide-react';

const INITIAL_STATS: GameStats = {
  score: 0,
  strikes: 0,
  balls: 0,
  outs: 0,
  inning: 1,
  isTop: true,
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.READY);
  const [stats, setStats] = useState<GameStats>(INITIAL_STATS);
  const [lastResult, setLastResult] = useState<PitchResult>(PitchResult.NONE);
  const [commentary, setCommentary] = useState<string>("");
  const [pitchSpeed, setPitchSpeed] = useState<number | null>(null);
  
  const handleScreenClick = () => {
    if (gameState === GameState.READY) {
      startPitch();
    } else if (gameState === GameState.RESULT_SHOWN) {
      resetPitch();
    }
  };

  const startPitch = () => {
    setGameState(GameState.PITCHING);
    setLastResult(PitchResult.NONE);
    setPitchSpeed(null);
    setCommentary("");
    
    // Simulate speed appearance after pitch
    setTimeout(() => {
        setPitchSpeed(Math.floor(130 + Math.random() * 30));
    }, 1000);
  };

  const resetPitch = () => {
    setGameState(GameState.READY);
  };

  const handleGameResult = async (result: PitchResult, distance: number) => {
    if (gameState === GameState.RESULT_SHOWN) return;
    
    setGameState(GameState.RESULT_SHOWN);
    setLastResult(result);

    setStats((prev) => {
      let newStats = { ...prev };
      
      if (result === PitchResult.STRIKE) {
        newStats.strikes++;
        if (newStats.strikes >= 3) {
          newStats.outs++;
          newStats.strikes = 0;
          newStats.balls = 0;
        }
      } else if (result === PitchResult.HIT) {
        newStats.score += 1;
        newStats.strikes = 0;
        newStats.balls = 0;
      } else if (result === PitchResult.HOMERUN) {
        newStats.score += 4;
        newStats.strikes = 0;
        newStats.balls = 0;
      } else if (result === PitchResult.FOUL) {
        if (newStats.strikes < 2) newStats.strikes++;
      }

      if (newStats.outs >= 3) {
        newStats.outs = 0;
        newStats.inning++;
      }
      return newStats;
    });

    try {
      const text = await getCommentary(result, distance);
      setCommentary(text);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full h-screen relative bg-black overflow-hidden select-none font-sans">
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0" onClick={handleScreenClick}>
        <GameScene 
            gameState={gameState} 
            onSwingInput={() => {}} 
            onResult={handleGameResult}
        />
      </div>

      {/* --- RETRO UI OVERLAY --- */}
      <div className="absolute inset-0 z-10 pointer-events-none pixel-font">
        
        {/* LEFT STATS BOX */}
        <div className="absolute top-16 left-4 bg-green-700 border-4 border-white p-2 text-white w-32 shadow-lg">
           <div className="text-xl border-b border-white mb-1">
             {stats.inning} INN {stats.isTop ? 'TOP' : 'BOT'}
           </div>
           <div className="flex justify-between text-2xl mb-2">
              <span>G</span>
              <span>{stats.score}</span>
           </div>
           
           {/* SBO Lights */}
           <div className="flex items-center gap-2">
              <span className="w-4">B</span>
              <div className="flex gap-1">
                 <div className={`w-3 h-3 rounded-full ${stats.balls > 0 ? 'bg-green-400' : 'bg-green-900 border border-green-500'}`}></div>
                 <div className={`w-3 h-3 rounded-full ${stats.balls > 1 ? 'bg-green-400' : 'bg-green-900 border border-green-500'}`}></div>
                 <div className={`w-3 h-3 rounded-full ${stats.balls > 2 ? 'bg-green-400' : 'bg-green-900 border border-green-500'}`}></div>
              </div>
           </div>
           <div className="flex items-center gap-2">
              <span className="w-4">S</span>
              <div className="flex gap-1">
                 <div className={`w-3 h-3 rounded-full ${stats.strikes > 0 ? 'bg-yellow-400' : 'bg-yellow-900 border border-yellow-500'}`}></div>
                 <div className={`w-3 h-3 rounded-full ${stats.strikes > 1 ? 'bg-yellow-400' : 'bg-yellow-900 border border-yellow-500'}`}></div>
              </div>
           </div>
           <div className="flex items-center gap-2">
              <span className="w-4">O</span>
              <div className="flex gap-1">
                 <div className={`w-3 h-3 rounded-full ${stats.outs > 0 ? 'bg-red-500' : 'bg-red-900 border border-red-500'}`}></div>
                 <div className={`w-3 h-3 rounded-full ${stats.outs > 1 ? 'bg-red-500' : 'bg-red-900 border border-red-500'}`}></div>
              </div>
           </div>
        </div>

        {/* CENTER INFO (Pitch Speed & Result) */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center drop-shadow-[2px_2px_0_rgba(0,0,0,1)]">
           {pitchSpeed && (
              <div className="text-5xl text-white mb-2 font-bold tracking-widest">
                 {pitchSpeed}km/h
              </div>
           )}
           {lastResult !== PitchResult.NONE && (
              <div className={`text-7xl font-bold animate-pulse
                  ${lastResult === PitchResult.STRIKE ? 'text-yellow-400' : 
                    lastResult === PitchResult.HIT ? 'text-white' : 
                    lastResult === PitchResult.HOMERUN ? 'text-pink-400' : 'text-gray-300'}
              `}>
                  {lastResult}
              </div>
           )}
           {gameState === GameState.READY && (
               <div className="text-4xl text-white blink">
                   PRESS START
               </div>
           )}
        </div>

        {/* BOTTOM PLAYER NAMES */}
        <div className="absolute bottom-4 left-4 text-white text-2xl drop-shadow-md">
            <div className="bg-blue-800 border-2 border-white px-3 py-1 mb-2 inline-block">
               2. SHINOSUKA
            </div>
            <div className="text-lg bg-black/50 px-2 inline-block ml-2">
               AVG .310
            </div>
        </div>

        <div className="absolute bottom-4 right-4 text-white text-2xl drop-shadow-md text-right">
            <div className="text-lg bg-black/50 px-2 inline-block mr-2">
               ERA 4.50
            </div>
            <div className="bg-red-800 border-2 border-white px-3 py-1 inline-block">
               P. HIROHIRO
            </div>
        </div>

        {/* COMMENTARY BOX (Top Right) */}
        {commentary && (
            <div className="absolute top-4 right-4 w-64 bg-black border-2 border-white text-white p-2 text-lg leading-tight opacity-90">
                <div className="text-yellow-400 text-sm mb-1 flex items-center gap-1">
                    <Mic size={12}/> ANNOUNCER
                </div>
                {commentary}
            </div>
        )}

      </div>
    </div>
  );
}