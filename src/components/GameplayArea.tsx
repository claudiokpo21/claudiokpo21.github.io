import React, { useEffect, useRef, useState } from 'react';
import { Character, GameState, Level } from '../types';
import { sound } from '../utils/sound';

interface GameplayAreaProps {
  character: Character;
  level: Level;
  equippedHat: string | null;
  onGameComplete: (score: number, starsEarned: number) => void;
  onGameOver: () => void;
  onBackToMap: () => void;
  settings: GameState['settings'];
}

export default function GameplayArea({
  character,
  level,
  equippedHat,
  onGameComplete,
  onGameOver,
  onBackToMap,
  settings,
}: GameplayAreaProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Gameplay state
  const [hearts, setHearts] = useState(3);
  const [starsCollected, setStarsCollected] = useState(0);
  const [distance, setDistance] = useState(0);
  const [currentScore, setCurrentScore] = useState(0);

  // Status/Transitions
  const [isJumping, setIsJumping] = useState(false);
  const [isDashing, setIsDashing] = useState(false); // Action Dash
  const [dashCooldown, setDashCooldown] = useState(0);
  const [showCountdown, setShowCountdown] = useState(3);
  const [gameState, setGameState] = useState<'countdown' | 'playing' | 'hit' | 'victory' | 'gameover'>('countdown');

  // Game loop references
  const gameLoopRef = useRef<number | null>(null);
  const stateRef = useRef({
    playerY: 0,
    playerVelocityY: 0,
    playerRotation: 0,
    distanceRun: 0,
    obstacles: [] as { x: number; width: number; height: number; passed: boolean; id: number }[],
    starCollectibles: [] as { x: number; y: number; collected: boolean; id: number }[],
    particles: [] as { x: number; y: number; vx: number; vy: number; color: string; size: number; alpha: number; life: number }[],
    dashTimer: 0,
    screenShake: 0,
    bgOffset: 0,
    lastSpawnTime: 0,
    obstacleIdCounter: 0,
    starIdCounter: 0,
    characterFrame: 0,
  });

  const levelTargetDistance = level.targetDistance;

  // Sound effects mock logger helper (since real audio can fail/block, we emit visual feedback alerts)
  const triggerHaptic = () => {
    if (settings.vibration && 'vibrate' in navigator) {
      try {
        navigator.vibrate(50);
      } catch (e) {
        // Safe bypass
      }
    }
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'playing') return;
      if (e.code === 'Space' || e.key === ' ' || e.code === 'ArrowUp') {
        e.preventDefault();
        triggerJump();
      }
      if (e.code === 'Enter' || e.key === 'Enter' || e.code === 'KeyF' || e.code === 'KeyD') {
        e.preventDefault();
        triggerAction();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, isJumping, isDashing, dashCooldown]);

  // Countdown timer on start
  useEffect(() => {
    if (showCountdown > 0) {
      const timer = setTimeout(() => {
        setShowCountdown((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setGameState('playing');
    }
  }, [showCountdown]);

  // Sync background music melody playback
  useEffect(() => {
    if (gameState === 'playing') {
      sound.startMelody(settings.music);
    } else {
      sound.stopMelody();
    }
    return () => {
      sound.stopMelody();
    };
  }, [gameState, settings.music]);

  // Handle Level Complete & Game Over special sound announcements
  useEffect(() => {
    if (gameState === 'gameover') {
      sound.playGameOver(settings.soundEffects);
    } else if (gameState === 'victory') {
      sound.playWin(settings.soundEffects);
    }
  }, [gameState, settings.soundEffects]);

  // Handle Main Game Engine Loop with Canvas rendering
  useEffect(() => {
    if (gameState !== 'playing') {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localHearts = hearts;
    let localDistance = distance;
    let localStars = starsCollected;
    let localScore = currentScore;

    // Reset loop relative variables
    const internalState = stateRef.current;
    internalState.lastSpawnTime = Date.now();

    const speedMultiplier = settings.difficulty === 'easy' ? 0.8 : settings.difficulty === 'hard' ? 1.3 : 1.0;

    const gameTick = () => {
      if (!ctx || !canvas) return;

      // Handle screen size matching dynamically
      const width = canvas.width;
      const height = canvas.height;

      // 1. SCREEN SHAKE
      if (internalState.screenShake > 0) {
        ctx.save();
        const dx = (Math.random() - 0.5) * internalState.screenShake * 6;
        const dy = (Math.random() - 0.5) * internalState.screenShake * 6;
        ctx.translate(dx, dy);
        internalState.screenShake -= 0.05;
      }

      // 2. DYNAMICS & MATHS
      // Parallax scroll speed
      const baseSpeed = (isDashing ? 12 : 6) * speedMultiplier;
      internalState.bgOffset += baseSpeed * 0.5;
      internalState.distanceRun += baseSpeed * 0.1;

      const progressMeter = Math.min(Math.round(internalState.distanceRun), levelTargetDistance);
      localDistance = progressMeter;
      setDistance(progressMeter);

      // Score calc
      localScore = Math.floor(internalState.distanceRun + localStars * 25);
      setCurrentScore(localScore);

      // Invincibility dash duration limit
      if (isDashing) {
        internalState.dashTimer -= 16.67; // approx ms per frame
        if (internalState.dashTimer <= 0) {
          setIsDashing(false);
          setDashCooldown(180); // frames cooldown
        }
      }

      if (dashCooldown > 0) {
        setDashCooldown((prev) => Math.max(0, prev - 1));
      }

      // Gravity and jumping
      if (isJumping) {
        internalState.playerY += internalState.playerVelocityY;
        internalState.playerVelocityY += 0.55; // gravity pull

        // Rotate slightly in mid-air
        internalState.playerRotation = Math.min(0.2, internalState.playerRotation + 0.01);

        if (internalState.playerY >= 0) {
          internalState.playerY = 0;
          internalState.playerVelocityY = 0;
          internalState.playerRotation = 0;
          setIsJumping(false);
        }
      }

      // Character walking cycle
      internalState.characterFrame = (internalState.characterFrame + (isDashing ? 0.3 : 0.15)) % 4;

      // Spawning Obstacles
      const now = Date.now();
      const spawnInterval = isDashing ? 900 : (1600 + Math.random() * 1000) / speedMultiplier;
      if (now - internalState.lastSpawnTime > spawnInterval) {
        internalState.obstacles.push({
          x: width + 50,
          width: 34 + Math.random() * 16,
          height: 38 + Math.random() * 20,
          passed: false,
          id: internalState.obstacleIdCounter++,
        });
        internalState.lastSpawnTime = now;

        // Also spawn a collectible star floating above
        internalState.starCollectibles.push({
          x: width + 100 + Math.random() * 120,
          y: height - 120 - Math.random() * 100,
          collected: false,
          id: internalState.starIdCounter++,
        });
      }

      // Move & filter obstacles
      internalState.obstacles = internalState.obstacles.map((obs) => ({
        ...obs,
        x: obs.x - baseSpeed,
      }));

      // Check collision on obstacles
      const groundY = height - 100; // Earth baseline
      const charWidth = 64;
      const charHeight = 64;
      const charX = 100;
      const charY = groundY - charHeight + internalState.playerY;

      internalState.obstacles.forEach((obs) => {
        if (obs.x < charX + charWidth - 10 && obs.x + obs.width > charX + 10 && !obs.passed) {
          // Check vertical box
          const obsTop = groundY - obs.height;
          if (charY + charHeight > obsTop + 5) {
            // Smash or damaged
            if (isDashing) {
              // Destroy obstacle (Gain massive bonus stars!)
              obs.passed = true;
              localStars += 2;
              setStarsCollected(localStars);
              internalState.screenShake = 1.0;
              triggerHaptic();
              // Spawn blast particles
              for (let i = 0; i < 15; i++) {
                internalState.particles.push({
                  x: obs.x + obs.width / 2,
                  y: groundY - obs.height / 2,
                  vx: (Math.random() - 0.2) * 8 + 2,
                  vy: (Math.random() - 0.5) * 8,
                  color: '#ffd700',
                  size: 4 + Math.random() * 6,
                  alpha: 1,
                  life: 20 + Math.random() * 20,
                });
              }
            } else {
              // Damaged
              obs.passed = true;
              localHearts -= 1;
              setHearts(localHearts);
              internalState.screenShake = 1.5;
              triggerHaptic();
              sound.playHit(settings.soundEffects);

              // Spawn hit particles
              for (let i = 0; i < 10; i++) {
                internalState.particles.push({
                  x: charX + charWidth / 2,
                  y: charY + charHeight / 2,
                  vx: (Math.random() - 0.5) * 6,
                  vy: (Math.random() - 0.5) * 6,
                  color: '#ff4d4d',
                  size: 5 + Math.random() * 5,
                  alpha: 1,
                  life: 15 + Math.random() * 15,
                });
              }

              if (localHearts <= 0) {
                setGameState('gameover');
              }
            }
          }
        }

        // Earn credit for passing obstacle safely
        if (obs.x + obs.width < charX && !obs.passed) {
          obs.passed = true;
          localStars += 1;
          setStarsCollected(localStars);
        }
      });

      // Move & filter stars
      internalState.starCollectibles = internalState.starCollectibles.map((star) => ({
        ...star,
        x: star.x - baseSpeed,
      }));

      // Check collision on stars
      internalState.starCollectibles.forEach((star) => {
        if (!star.collected && star.x < charX + charWidth + 5 && star.x + 24 > charX - 5) {
          const starCY = star.y + 12;
          const charCY = charY + charHeight / 2;
          if (Math.abs(starCY - charCY) < charHeight / 2 + 15) {
            star.collected = true;
            localStars += 3;
            setStarsCollected(localStars);
            triggerHaptic();
            sound.playCollect(settings.soundEffects);

            // Spawn sparkles
            for (let i = 0; i < 6; i++) {
              internalState.particles.push({
                x: star.x,
                y: star.y,
                vx: (Math.random() - 0.5) * 5,
                vy: (Math.random() - 0.5) * 5,
                color: '#fff596',
                size: 3 + Math.random() * 4,
                alpha: 1,
                life: 10 + Math.random() * 15,
              });
            }
          }
        }
      });

      // Filter out of bounds elements
      internalState.obstacles = internalState.obstacles.filter((o) => o.x > -100);
      internalState.starCollectibles = internalState.starCollectibles.filter((s) => s.x > -100 && !s.collected);

      // Particles engine
      internalState.particles = internalState.particles
        .map((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 1;
          p.alpha = Math.max(0, p.life / 30);
          return p;
        })
        .filter((p) => p.life > 0);

      // 3. CANVAS DRAWINGS
      ctx.clearRect(0, 0, width, height);

      // Draw Sky gradient background
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#f0faff');
      skyGrad.addColorStop(0.6, '#baeaff');
      skyGrad.addColorStop(1, '#d7f2ff');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw Acacia Parallax background trees and mountains
      ctx.fillStyle = 'rgba(112, 93, 0, 0.08)';
      // Background mountains
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(width * 0.25, groundY - 60);
      ctx.lineTo(width * 0.5, groundY);
      ctx.lineTo(width * 0.75, groundY - 80);
      ctx.lineTo(width, groundY);
      ctx.fill();

      // Flat decorative acacia outlines
      ctx.fillStyle = 'rgba(0, 110, 12, 0.12)';
      const drawTree = (tx: number, size: number) => {
        ctx.fillRect(tx - 3, groundY - size, 6, size);
        ctx.beginPath();
        ctx.ellipse(tx, groundY - size, size * 0.8, size * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
      };
      drawTree(180 - (internalState.bgOffset * 0.2) % (width + 100), 50);
      drawTree(450 - (internalState.bgOffset * 0.2) % (width + 100), 75);
      drawTree(780 - (internalState.bgOffset * 0.2) % (width + 100), 60);

      // 4. DRAW GROUND
      const sandyGrad = ctx.createLinearGradient(0, groundY, 0, height);
      sandyGrad.addColorStop(0, '#ebd4aa');
      sandyGrad.addColorStop(0.2, '#baa680');
      sandyGrad.addColorStop(1, '#8c7755');
      ctx.fillStyle = sandyGrad;
      ctx.fillRect(0, groundY, width, height - groundY);

      // Drawn dirt path accents
      ctx.fillStyle = '#baa680';
      ctx.fillRect(0, groundY, width, 15);
      // Grass edges green
      ctx.fillStyle = '#89f17b';
      ctx.fillRect(0, groundY, width, 5);

      // 5. DRAW STARS FLOATING
      ctx.fillStyle = '#ffd700';
      internalState.starCollectibles.forEach((star) => {
        // Draw star path
        ctx.save();
        ctx.translate(star.x, star.y);
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          ctx.lineTo(Math.cos(((18 + i * 72) * Math.PI) / 180) * 12, Math.sin(((18 + i * 72) * Math.PI) / 180) * 12);
          ctx.lineTo(Math.cos(((54 + i * 72) * Math.PI) / 180) * 6, Math.sin(((54 + i * 72) * Math.PI) / 180) * 6);
        }
        ctx.closePath();
        ctx.fillStyle = '#ffcc00';
        ctx.strokeStyle = '#904d00';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fill();
        ctx.restore();
      });

      // 6. DRAW OBSTACLES (ROCKS & CACTI)
      internalState.obstacles.forEach((obs) => {
        ctx.save();
        ctx.translate(obs.x, groundY - obs.height);

        // Render rock or cacti based on odd IDs
        if (obs.id % 2 === 0) {
          // It's a wooden/rock barrier
          ctx.fillStyle = '#7a6850';
          ctx.strokeStyle = '#42321e';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.roundRect(0, 0, obs.width, obs.height, 8);
          ctx.fill();
          ctx.stroke();

          // Cracks inside rock
          ctx.strokeStyle = '#42321e';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(3, 8);
          ctx.lineTo(obs.width / 2, obs.height - 4);
          ctx.stroke();
        } else {
          // It's a prickly desert Cactus spike
          ctx.fillStyle = '#00850f';
          ctx.strokeStyle = '#003a04';
          ctx.lineWidth = 3.5;
          
          ctx.beginPath();
          ctx.roundRect(obs.width / 2 - 6, 0, 12, obs.height, 6);
          // branches left and right
          ctx.roundRect(0, obs.height * 0.35, obs.width, 10, 4);
          ctx.fill();
          ctx.stroke();
        }

        ctx.restore();
      });

      // 7. PARTICLES RENDER
      internalState.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 8. RENDER CHANCHITO / PLAYER HERO!
      ctx.save();
      // Translate to player center pivot
      const finalPlayerY = groundY - charHeight + internalState.playerY;
      ctx.translate(charX + charWidth / 2, finalPlayerY + charHeight / 2);
      ctx.rotate(internalState.playerRotation);

      // Dash aura glowing rings
      if (isDashing) {
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.stroke();
        // Sparks
        ctx.fillStyle = '#ff9c1a';
        ctx.fillRect(-45, (Math.random() - 0.5) * 60, 10, 4);
      }

      // Draw character body bounding circle with white border first to make it highly distinguishable
      ctx.strokeStyle = '#705d00';
      ctx.lineWidth = 4;
      ctx.fillStyle = '#ffffff';

      // Load avatar image onto canvas dynamically
      try {
        const charImg = document.getElementById('runnerCharacterImg') as HTMLImageElement;
        if (charImg && charImg.complete) {
          // Draw image
          ctx.beginPath();
          ctx.arc(0, 0, charWidth / 2 + 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          
          ctx.clip();
          // Walk animation wobble tilting angle
          const walkWobble = isJumping ? 0 : Math.sin(internalState.characterFrame) * 0.12;
          ctx.rotate(walkWobble);
          
          ctx.drawImage(charImg, -charWidth / 2, -charHeight / 2, charWidth, charHeight);
        } else {
          // Fallback beautiful vector drawing of Chanchito
          ctx.fillStyle = (character.id === 'chanchito' || character.id === 'leonidas') ? '#ff9eb5' : '#fcbd58';
          ctx.beginPath();
          ctx.arc(0, 0, charWidth / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Face details
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(-8, -2, 5, 0, Math.PI * 2);
          ctx.arc(8, -2, 5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#000';
          ctx.beginPath();
          ctx.arc(-8, -2, 2.5, 0, Math.PI * 2);
          ctx.arc(8, -2, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } catch (e) {
        // Safe bypass
      }

      ctx.restore();

      // Clear shake effect restore matrices
      if (internalState.screenShake > 0) {
        ctx.restore();
      }

      // 9. METERS & COMPLETION CHECK
      if (progressMeter >= levelTargetDistance) {
        setGameState('victory');
        onGameComplete(localScore, localStars);
      } else {
        gameLoopRef.current = requestAnimationFrame(gameTick);
      }
    };

    gameLoopRef.current = requestAnimationFrame(gameTick);

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState, isJumping, isDashing, settings.difficulty]);

  // Command handlers
  const triggerJump = () => {
    if (gameState !== 'playing' || isJumping) return;
    setIsJumping(true);
    stateRef.current.playerVelocityY = -12.5; // jump thrust
    stateRef.current.playerRotation = -0.15; // pitch back
    triggerHaptic();
    sound.playJump(settings.soundEffects);

    // Spawn dust puffs on jump
    const gpY = canvasRef.current ? canvasRef.current.height - 100 : 250;
    for (let i = 0; i < 5; i++) {
      stateRef.current.particles.push({
        x: 120,
        y: gpY - 5,
        vx: (Math.random() - 0.5) * 4 - 3,
        vy: (Math.random() - 0.5) * 2,
        color: '#eadecb',
        size: 5 + Math.random() * 5,
        alpha: 0.8,
        life: 15 + Math.random() * 10,
      });
    }
  };

  const triggerAction = () => {
    if (gameState !== 'playing' || isDashing || dashCooldown > 0) return;
    setIsDashing(true);
    stateRef.current.dashTimer = 2200; // 2.2 seconds of invincibility power-dash
    triggerHaptic();
    sound.playDash(settings.soundEffects);

    // Spawn massive propulsion lightning particles
    const gpY = canvasRef.current ? canvasRef.current.height - 100 : 250;
    for (let i = 0; i < 18; i++) {
      stateRef.current.particles.push({
        x: 100,
        y: gpY - 30 + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.8) * 12 - 5,
        vy: (Math.random() - 0.5) * 4,
        color: '#ffd700',
        size: 3 + Math.random() * 6,
        alpha: 1,
        life: 25 + Math.random() * 20,
      });
    }
  };

  return (
    <div className="flex-grow select-none flex flex-col h-screen overflow-hidden bg-[#b1e8ff] dark:bg-sky-950 font-sans">
      {/* Hidden storage avatar image for Canvas frame drawings */}
      <img
        id="runnerCharacterImg"
        alt="Runner avatar rendering source"
        src={character.heroUrl}
        className="hidden"
        crossOrigin="anonymous"
        referrerPolicy="no-referrer"
      />

      {/* Screen Game Header/HUD elements */}
      <header className="absolute top-0 left-0 w-full z-30 flex flex-col items-center px-4 pt-4 pb-2">
        <div className="w-full max-w-lg flex justify-between items-center bg-white/40 dark:bg-black/20 backdrop-blur-sm p-2 rounded-2xl border-2 border-white/60 shadow-sm">
          {/* Hearts indicators (White border container with visual hearts) Exactly as image 3 */}
          <div className="bg-white/90 border-3 border-rose-500 rounded-full flex items-center gap-1.5 px-3 py-1 shadow-sm">
            {[1, 2, 3].map((heartIdx) => (
              <span
                key={heartIdx}
                className={`material-symbols-filled text-xl ${
                  heartIdx <= hearts ? 'text-rose-500' : 'text-slate-200'
                }`}
              >
                favorite
              </span>
            ))}
          </div>

          {/* Quick Level Label */}
          <div className="font-plus font-extrabold text-[10px] text-amber-950 dark:text-amber-100 uppercase tracking-widest bg-amber-400/80 px-2.5 py-1 rounded-full">
            Lvl {level.id}
          </div>

          {/* Golden star badge score pill box. Exactly as image 3 */}
          <div className="bg-yellow-400 border-3 border-amber-950 text-amber-950 rounded-full flex items-center justify-between gap-1 px-3 py-1.5 shadow-sm font-plus font-extrabold text-sm min-w-[70px]">
            <span className="text-amber-950 text-base leading-none">⭐</span>
            <span className="flex-grow text-right leading-none">{starsCollected}</span>
          </div>
        </div>

        {/* Level Progress Gauge Bar slider container */}
        <div className="w-full max-w-sm mt-3 flex flex-col items-center">
          <div className="w-full bg-white/90 dark:bg-slate-900/90 h-5 rounded-full border-3 border-amber-950 overflow-hidden relative shadow-sm">
            <div
              className="h-full bg-yellow-400 transition-all duration-100 rounded-full liquid-fill"
              style={{ width: `${(distance / levelTargetDistance) * 100}%` }}
            ></div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-[10px] font-mono leading-none font-bold text-amber-950">
                {distance}m / {levelTargetDistance}m
              </span>
            </div>
          </div>
          <span className="text-[11px] font-plus tracking-widest text-[#705d00] font-extrabold mt-1 uppercase text-center">
            Progreso de Nivel
          </span>
        </div>
      </header>

      {/* Main Core 2D Live Graphics canvas container */}
      <div className="flex-grow pt-32 pb-48 relative flex justify-center items-center">
        {/* Play canvas */}
        <canvas
          ref={canvasRef}
          width={600}
          height={320}
          className="w-full h-full max-h-[380px] bg-sky-200 border-b-6 border-amber-950 shadow-inner"
        />

        {/* Dynamic Countdown Screen Overlay indicator */}
        {gameState === 'countdown' && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-40 flex flex-col items-center justify-center text-white">
            <span className="font-display font-extrabold text-lg uppercase tracking-wider mb-2 text-yellow-300">
              {level.name}
            </span>
            <span className="font-display font-extrabold text-8xl text-yellow-400 drop-shadow-[0_8px_0px_#904d00] animate-ping">
              {showCountdown}
            </span>
            <span className="font-plus font-extrabold text-sm text-slate-200 uppercase mt-4">
              ¡Prepárate para saltar! 👟
            </span>
          </div>
        )}

        {/* Mid Hero Floating card mirroring top visual layout */}
        {gameState === 'playing' && (
          <div className="absolute top-36 left-1/2 -translate-x-1/2 bg-white/40 border border-white/40 p-1.5 rounded-2xl pointer-events-none opacity-30">
            <div className="bg-sky-100 border-2 border-sky-300 rounded-xl px-4 py-1 flex items-center gap-1">
              <span className="text-xs font-bold text-sky-800 tracking-wider font-plus">{character.name}</span>
            </div>
          </div>
        )}

        {/* Game Over Modal trigger screen */}
        {gameState === 'gameover' && (
          <div className="absolute inset-0 bg-red-950/80 backdrop-blur-md z-40 flex flex-col items-center justify-center text-center p-6 animate-[fadeIn_0.3s_ease-out]">
            <div className="bg-white rounded-3xl border-8 border-rose-500 shadow-[0_12px_0_0_#90000a] max-w-sm w-full p-6 relative">
              <span className="material-symbols-outlined text-7xl text-rose-500 animate-bounce mb-3">volunteer_activism</span>
              <h2 className="font-display font-extrabold text-3xl text-rose-600 mb-2 drop-shadow-[0_2px_0_#eee]">
                ¡UPS! SIN ENERGÍA
              </h2>
              <p className="font-plus font-bold text-sm text-slate-700 mb-6">
                El desierto de la sabana te ha desgastado. ¿Quieres intentarlo de nuevo, aventurero?
              </p>

              <div className="flex gap-4">
                <button
                  onClick={onBackToMap}
                  className="flex-1 bg-slate-200 hover:bg-slate-300 border-4 border-slate-400 text-slate-600 py-3 rounded-xl font-plus font-extrabold text-xs shadow-[0_4px_0_0_#475569] active:translate-y-0.5"
                >
                  MAPA MIL
                </button>
                <button
                  onClick={() => {
                    setHearts(3);
                    setStarsCollected(0);
                    setDistance(0);
                    stateRef.current.distanceRun = 0;
                    stateRef.current.obstacles = [];
                    stateRef.current.starCollectibles = [];
                    setShowCountdown(3);
                    setGameState('countdown');
                  }}
                  className="flex-1 bg-secondary-container hover:bg-secondary text-white py-3 border-4 border-[#904d00] rounded-xl font-plus font-extrabold text-xs shadow-[0_4px_0_0_#603100] active:translate-y-0.5"
                >
                  REINTENTAR 🌟
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Victory Level complete Screen */}
        {gameState === 'victory' && (
          <div className="absolute inset-0 bg-amber-950/80 backdrop-blur-md z-40 flex flex-col items-center justify-center text-center p-6 animate-[fadeIn_0.3s_ease-out]">
            <div className="bg-white rounded-3xl border-8 border-yellow-400 shadow-[0_12px_0_0_#705d00] max-w-sm w-full p-6">
              <span className="text-6xl animate-bounce-chunky inline-block mb-2">🏆</span>
              <h2 className="font-display font-extrabold text-3xl text-primary mb-1">
                ¡NIVEL COMPLETADO!
              </h2>
              <p className="font-display font-bold text-sm text-secondary tracking-widest uppercase mb-4">
                Has recorrido {distance} metros
              </p>

              <div className="bg-amber-50 rounded-2xl border-4 border-dashed border-amber-300 p-4 mb-6 flex justify-around">
                <div className="flex flex-col items-center">
                  <span className="text-xs font-bold text-amber-900">Estrellas</span>
                  <span className="font-display font-black text-2xl text-amber-600">
                    ⭐ +{starsCollected}
                  </span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-xs font-bold text-amber-900">Score Total</span>
                  <span className="font-display font-black text-2xl text-amber-600">
                    +{currentScore}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={onBackToMap}
                  className="w-full bg-secondary-container hover:bg-secondary text-white py-4 border-4 border-[#904d00] rounded-xl font-display font-extrabold text-sm shadow-[0_6px_0_0_#603100] active:translate-y-0.5"
                >
                  CONTINUAR AL MAPA
                </button>
                <div className="text-[10px] font-bold text-secondary animate-pulse uppercase">
                  ⭐ ¡Gasta tus estrellas en la tienda para comprar gorritos! ⭐
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tactile neon-green solid bottom control panel environment (Replicating Image 3) */}
      <footer className="fixed bottom-0 left-0 w-full z-20 h-44 bg-[#89f17b] border-t-8 border-[#006e0c] shadow-[0_-8px_0_0_rgba(0,110,12,0.2)] flex px-6 justify-around items-center">
        
        {/* Left Control - ACTION Button Exactly as Image 3 */}
        <div className="flex flex-col items-center gap-1 transform cursor-pointer">
          <button
            onClick={triggerAction}
            disabled={dashCooldown > 0 || isDashing}
            className={`w-24 h-24 rounded-full border-6 border-amber-950 flex flex-col items-center justify-center text-white relative transition-all active:translate-y-1.5 active:shadow-none duration-75 ${
              isDashing
                ? 'bg-orange-600 border-orange-950 shadow-none scale-95'
                : dashCooldown > 0
                ? 'bg-slate-400 border-slate-600 cursor-not-allowed shadow-none'
                : 'bg-orange-500 hover:bg-orange-400 shadow-[0_6px_0_0_#904d00]'
            }`}
          >
            <span className="material-symbols-filled text-3xl">bolt</span>
            <span className="font-plus font-black text-xs tracking-wider leading-none">ACTION</span>
            {/* Gloss shine overlay */}
            <div className="absolute top-1 left-2 w-1/2 h-1/4 bg-white/20 rounded-full"></div>
            
            {/* Cooldown progress circular bar overlay */}
            {dashCooldown > 0 && (
              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center font-bold text-xs">
                {Math.ceil(dashCooldown / 60)}s
              </div>
            )}
          </button>
        </div>

        {/* Center environmental pillar (Brown brick dotted block container from Image 3) */}
        <div className="w-16 h-20 bg-amber-950/20 rounded-t-xl flex justify-center items-end p-1 border-t border-white/20">
          <div className="bg-[#6b5832] w-full h-12 rounded-lg border-2 border-amber-950 p-1 flex flex-col justify-around">
            {/* Grid of dots representing the detailed brown block in screenshot */}
            <div className="flex justify-between">
              <span className="w-1.5 h-1.5 bg-amber-950 rounded-full"></span>
              <span className="w-1.5 h-1.5 bg-amber-950 rounded-full"></span>
              <span className="w-1.5 h-1.5 bg-amber-950 rounded-full"></span>
            </div>
            <div className="flex justify-between">
              <span className="w-1.5 h-1.5 bg-amber-950 rounded-full"></span>
              <span className="w-1.5 h-1.5 bg-amber-950 rounded-full"></span>
              <span className="w-1.5 h-1.5 bg-amber-950 rounded-full"></span>
            </div>
          </div>
        </div>

        {/* Right Control - JUMP Button Exactly as Image 3 */}
        <div className="flex flex-col items-center gap-1 transform cursor-pointer">
          <button
            onClick={triggerJump}
            className="w-24 h-24 rounded-full bg-[#ccff1a] hover:bg-[#b0dc00] active:bg-[#97bd00] border-6 border-amber-950 flex flex-col items-center justify-center text-[#705d00] font-plus font-black text-sm relative transition-all shadow-[0_8px_0_0_#705d00] active:translate-y-1.5 active:shadow-none duration-75"
          >
            <span className="material-symbols-outlined text-4xl font-black">arrow_upward</span>
            <span className="font-plus font-black text-xs tracking-wider leading-none uppercase">JUMP</span>
            {/* Gloss shine overlay */}
            <div className="absolute top-1 left-2 w-1/2 h-1/4 bg-white/30 rounded-full"></div>
          </button>
        </div>

      </footer>
    </div>
  );
}
