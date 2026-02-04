import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameStatus, GameTheme, Player, Obstacle, Particle } from '../types';
import { audioService } from '../services/audioService';

interface GameCanvasProps {
  status: GameStatus;
  theme: GameTheme;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ 
  status, 
  theme, 
  onGameOver,
  onScoreUpdate 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const lastScoreRef = useRef<number>(0); // Track integer score for sound
  const prevStatusRef = useRef<GameStatus>(GameStatus.IDLE);

  // Game State Refs
  const playerRef = useRef<Player>({ x: 50, y: 0, width: 40, height: 40, vy: 0, isJumping: false });
  const obstaclesRef = useRef<Obstacle[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const speedRef = useRef<number>(6);
  const groundYRef = useRef<number>(0);

  // Constants
  const GRAVITY = 0.6;
  const JUMP_FORCE = -15;
  const SPAWN_RATE = 100;

  // Reset game state
  const resetGame = useCallback(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    
    groundYRef.current = canvas.height - 100;
    playerRef.current = { 
      x: 50, // Slightly more to the left
      y: groundYRef.current - 40, 
      width: 40, 
      height: 40, 
      vy: 0, 
      isJumping: false 
    };
    obstaclesRef.current = [];
    particlesRef.current = [];
    scoreRef.current = 0;
    lastScoreRef.current = 0;
    speedRef.current = 6;
    frameCountRef.current = 0;
    onScoreUpdate(0);
  }, [onScoreUpdate]);

  // Handle Input
  const handleJump = useCallback(() => {
    if (status !== GameStatus.PLAYING) return;
    
    const player = playerRef.current;
    if (!player.isJumping) {
      player.vy = JUMP_FORCE;
      player.isJumping = true;
      audioService.playJump();
      
      // Add jump particles
      for (let i = 0; i < 5; i++) {
        particlesRef.current.push({
          x: player.x + player.width / 2,
          y: player.y + player.height,
          vx: (Math.random() - 0.5) * 4,
          vy: Math.random() * 2,
          life: 1.0,
          color: theme.playerColor,
          size: Math.random() * 4 + 2
        });
      }
    }
  }, [status, theme]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleJump();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleJump]);

  // Global touch listener for better mobile response
  useEffect(() => {
    const handleGlobalTouch = (e: TouchEvent) => {
       // Only jump if we are playing and tapping somewhere on the screen
       if(status === GameStatus.PLAYING) {
         // e.preventDefault(); // Don't prevent default globally to allow UI interaction
         handleJump();
       }
    };
    window.addEventListener('touchstart', handleGlobalTouch);
    return () => window.removeEventListener('touchstart', handleGlobalTouch);
  }, [status, handleJump]);


  // Main Game Loop
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    
    if (!canvas || !ctx) return;

    // Clear Canvas
    ctx.fillStyle = theme.skyColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Ground
    ctx.fillStyle = theme.groundColor;
    ctx.fillRect(0, groundYRef.current, canvas.width, canvas.height - groundYRef.current);
    
    // Add a stylish ground line
    ctx.beginPath();
    ctx.moveTo(0, groundYRef.current);
    ctx.lineTo(canvas.width, groundYRef.current);
    ctx.strokeStyle = theme.accentColor;
    ctx.lineWidth = 4;
    ctx.stroke();

    if (status === GameStatus.PLAYING) {
      // Update Score
      scoreRef.current += 0.1;
      const currentIntScore = Math.floor(scoreRef.current);
      
      // Play sound every 100 points
      if (currentIntScore > lastScoreRef.current && currentIntScore % 100 === 0) {
        audioService.playScore();
      }
      lastScoreRef.current = currentIntScore;
      
      onScoreUpdate(currentIntScore);
      
      // Increase speed gradually
      if (frameCountRef.current % 600 === 0) {
        speedRef.current += 0.5;
      }

      // Update Player
      const player = playerRef.current;
      player.vy += GRAVITY;
      player.y += player.vy;

      // Ground Collision
      if (player.y + player.height > groundYRef.current) {
        player.y = groundYRef.current - player.height;
        player.vy = 0;
        player.isJumping = false;
        
        // Running particles
        if (frameCountRef.current % 5 === 0) {
           particlesRef.current.push({
            x: player.x,
            y: player.y + player.height,
            vx: -2 - Math.random(),
            vy: -1 - Math.random(),
            life: 0.5,
            color: theme.groundColor,
            size: Math.random() * 3 + 1
          });
        }
      }

      // Spawn Obstacles
      frameCountRef.current++;
      // Randomize spawn rate slightly based on speed
      const currentSpawnRate = Math.max(40, SPAWN_RATE - (speedRef.current * 2));
      
      if (frameCountRef.current % Math.floor(currentSpawnRate + Math.random() * 30) === 0) {
        // Randomize obstacle size
        const height = Math.random() > 0.7 ? 60 : 40; 
        obstaclesRef.current.push({
          x: canvas.width,
          y: groundYRef.current - height,
          width: 30,
          height: height,
          passed: false
        });
      }

      // Update Obstacles
      for (let i = obstaclesRef.current.length - 1; i >= 0; i--) {
        const obs = obstaclesRef.current[i];
        obs.x -= speedRef.current;

        // Collision Detection
        if (
          player.x < obs.x + obs.width &&
          player.x + player.width > obs.x &&
          player.y < obs.y + obs.height &&
          player.y + player.height > obs.y
        ) {
          audioService.playGameOver();
          
          // Create explosion particles
          for(let p=0; p<20; p++) {
             particlesRef.current.push({
                x: player.x + player.width/2,
                y: player.y + player.height/2,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 1.0,
                color: theme.playerColor,
                size: Math.random() * 6 + 2
             });
          }
          
          onGameOver(Math.floor(scoreRef.current));
          return; // Stop this frame
        }

        // Remove off-screen obstacles
        if (obs.x + obs.width < 0) {
          obstaclesRef.current.splice(i, 1);
        }
      }
    }

    // Update & Draw Particles (Even if game over, they fade out)
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const p = particlesRef.current[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      
      if (p.life <= 0) {
        particlesRef.current.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.globalAlpha = 1.0;
    }

    // Draw Player
    const p = playerRef.current;
    ctx.shadowColor = theme.playerColor;
    ctx.shadowBlur = 15;
    ctx.fillStyle = theme.playerColor;
    ctx.fillRect(p.x, p.y, p.width, p.height);
    
    // Simple eye for direction
    ctx.fillStyle = "#fff";
    ctx.shadowBlur = 0;
    ctx.fillRect(p.x + p.width - 10, p.y + 10, 5, 5);

    // Draw Obstacles
    obstaclesRef.current.forEach(obs => {
      ctx.shadowColor = theme.obstacleColor;
      ctx.shadowBlur = 10;
      ctx.fillStyle = theme.obstacleColor;
      
      // Draw a triangle-ish shape or rect
      ctx.beginPath();
      ctx.moveTo(obs.x, obs.y + obs.height);
      ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
      ctx.lineTo(obs.x + obs.width / 2, obs.y);
      ctx.fill();
    });
    
    // Reset shadow
    ctx.shadowBlur = 0;

    requestRef.current = requestAnimationFrame(animate);
  }, [status, theme, onGameOver, onScoreUpdate]);

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current && canvasRef.current.parentElement) {
        canvasRef.current.width = canvasRef.current.parentElement.clientWidth;
        canvasRef.current.height = canvasRef.current.parentElement.clientHeight;
        
        // Ensure ground is updated immediately if IDLE, otherwise it waits for reset
        if (status === GameStatus.IDLE) {
           groundYRef.current = canvasRef.current.height - 100;
           if(playerRef.current.y === 0) {
              playerRef.current.y = groundYRef.current - 40;
           }
        } else {
           groundYRef.current = canvasRef.current.height - 100;
        }
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize(); 
    return () => window.removeEventListener('resize', handleResize);
  }, [status]);

  // Start Loop
  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [animate]);

  // Detect State Changes to Reset Game
  useEffect(() => {
    // If we transition to PLAYING from any other state, reset the game
    if (status === GameStatus.PLAYING && prevStatusRef.current !== GameStatus.PLAYING) {
        resetGame();
    }
    prevStatusRef.current = status;
  }, [status, resetGame]);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-full"
      // Note: touch handling is done via window listener for better UX
    />
  );
};