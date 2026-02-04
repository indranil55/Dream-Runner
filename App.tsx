import React, { useState, useEffect } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { getDefaultTheme } from './services/themeService';
import { GameStatus, GameTheme } from './types';
import { Button } from './components/Button';
import { audioService } from './services/audioService';

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [theme, setTheme] = useState<GameTheme>(getDefaultTheme());
  const [showUI, setShowUI] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  // Initialize audio on start to respect browser autoplay policies
  const handleStart = () => {
    audioService.initialize();
    setStatus(GameStatus.PLAYING);
    setShowUI(false);
  };

  const handleGameOver = (finalScore: number) => {
    setStatus(GameStatus.GAME_OVER);
    setShowUI(true);
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('runnerHighScore', finalScore.toString());
    }
  };

  const toggleSound = () => {
    const muted = audioService.toggleMute();
    setIsMuted(muted);
  };

  useEffect(() => {
    const saved = localStorage.getItem('runnerHighScore');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {/* Game Canvas Layer */}
      <div className="absolute inset-0 z-0">
        <GameCanvas 
          status={status} 
          theme={theme} 
          onGameOver={handleGameOver}
          onScoreUpdate={setScore}
        />
      </div>

      {/* Heads Up Display (Score & Sound) */}
      <div className="absolute top-6 right-6 z-10 flex flex-col items-end pointer-events-none gap-4">
        {/* Score */}
        <div>
          <div className="text-4xl font-black tabular-nums tracking-tighter text-right" style={{ color: theme.accentColor, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
            {score.toString().padStart(5, '0')}
          </div>
          <div className="text-sm font-bold opacity-70 text-right" style={{ color: theme.playerColor }}>
            HI: {highScore.toString().padStart(5, '0')}
          </div>
        </div>
      </div>
      
      {/* Sound Toggle (Top Left) */}
      <div className="absolute top-6 left-6 z-10 pointer-events-auto">
        <button 
          onClick={toggleSound}
          className="p-3 rounded-full bg-black/30 text-white backdrop-blur-md hover:bg-black/50 transition-colors"
          style={{ border: `1px solid ${theme.accentColor}` }}
          title={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
          ) : (
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
          )}
        </button>
      </div>

      {/* Main Menu / Game Over UI */}
      {showUI && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all duration-300">
          
          <div className="max-w-2xl w-full flex flex-col gap-8 items-center animate-fade-in-up">
            
            {/* Title Section */}
            <div className="text-center space-y-2">
              <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter"
                  style={{ 
                    color: 'white',
                    textShadow: `4px 4px 0px ${theme.accentColor}`
                  }}>
                {status === GameStatus.GAME_OVER ? "GAME OVER" : "RUNNER"}
              </h1>
              <p className="text-xl md:text-2xl font-light text-white/90">
                {theme.name} Edition
              </p>
              {status === GameStatus.GAME_OVER && (
                 <div className="text-3xl font-bold text-white mt-4">
                    Score: {score}
                 </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col w-full max-w-xs gap-4">
              <Button onClick={handleStart} className="text-xl py-4 shadow-xl hover:scale-105">
                {status === GameStatus.GAME_OVER ? "Try Again" : "Start Running"}
              </Button>
            </div>

            {/* Controls Info */}
            <div className="mt-8 text-white/50 text-sm font-mono text-center">
              <p>SPACE / UP ARROW / TAP to JUMP</p>
            </div>

          </div>
        </div>
      )}
      
      {/* CSS Animation for UI */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;