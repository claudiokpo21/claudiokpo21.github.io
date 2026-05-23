import React from 'react';
import { GameState, Level } from '../types';

interface MapScreenProps {
  levels: Level[];
  stars: number;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

export default function MapScreen({
  levels,
  stars,
  onSelectLevel,
  onBack,
}: MapScreenProps) {
  return (
    <div className="flex-grow pt-20 pb-24 relative savanna-gradient overflow-y-auto flex flex-col items-center p-6 animate-[fadeIn_0.5s_ease-out]">
      {/* Small Header Banner */}
      <div className="w-full max-w-lg mb-6 flex justify-between items-center bg-white/80 dark:bg-black/30 backdrop-blur-md p-4 rounded-2xl border-4 border-primary shadow-sm">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 bg-secondary-container hover:bg-secondary text-white px-3 py-1.5 rounded-xl border-2 border-secondary font-plus font-bold text-xs shadow-chunky-sm active:translate-y-0.5"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span>MENÚ</span>
        </button>
        <span className="font-display font-extrabold text-lg text-primary text-center">
          🗺️ MAPA DE AVENTURAS
        </span>
        <div className="flex items-center gap-1.5 bg-yellow-400/30 text-primary-fixed-dim border-2 border-primary font-plus font-bold px-3 py-1 rounded-full text-xs">
          ⭐ <span className="text-secondary">{stars}</span>
        </div>
      </div>

      {/* Decorative Savanna Wildlife and flora scattered in the backdrop */}
      <div className="absolute top-24 left-6 opacity-10 pointer-events-none">
        <span className="material-symbols-outlined text-8xl text-secondary">pest_control_rodent</span>
      </div>
      <div className="absolute inset-y-1/2 right-6 opacity-10 pointer-events-none">
        <span className="material-symbols-outlined text-8xl text-primary">emoji_nature</span>
      </div>

      <div className="w-full max-w-lg relative z-10 flex flex-col items-center">
        {/* Intro */}
        <p className="text-center font-plus font-bold mb-8 text-secondary max-w-sm text-sm">
          📍 Elige una misión de la sabana para correr, esquivar y recolectar estrellas doradas:
        </p>

        {/* Level Milestones Stacked with Connecting Trail */}
        <div className="relative w-full flex flex-col items-center gap-12 border-l-4 border-dashed border-secondary-container/50 pl-2 md:pl-0">
          {levels.map((level, index) => {
            const isCompleted = level.isCompleted;
            const isUnlocked = level.isUnlocked;
            
            // Positioning of elements alternate left and right for playful vibe
            const isEven = index % 2 === 0;

            return (
              <div
                key={level.id}
                className={`relative flex items-center w-full justify-start ${
                  isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                } group`}
              >
                {/* Visual Connector Dot on center layout */}
                <div className="absolute left-[-10px] md:left-1/2 md:-translate-x-1/2 w-4 h-4 bg-secondary border-2 border-white rounded-full z-20 shadow-sm top-1/2 -translate-y-1/2"></div>
                
                {/* Level Card */}
                <div
                  className={`w-full md:w-[45%] bg-white rounded-2xl border-4 p-4 flex flex-col gap-2 shadow-[0_6px_0_0_#904d00] transition-all relative ${
                    isUnlocked
                      ? 'border-secondary-container hover:scale-[1.03] cursor-pointer bg-amber-50/50'
                      : 'border-slate-300 opacity-70 bg-slate-100 select-none'
                  } ${isEven ? 'md:mr-auto' : 'md:ml-auto'}`}
                  onClick={() => isUnlocked && onSelectLevel(level.id)}
                >
                  {/* Sun overhead light decor */}
                  {isUnlocked && (
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-yellow-200 to-transparent"></div>
                  )}

                  {/* Icon & Title row */}
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl border-3 flex items-center justify-center font-display font-black text-xl shadow-chunky-sm ${
                        isCompleted
                          ? 'bg-tertiary-container border-tertiary text-on-tertiary-container'
                          : isUnlocked
                          ? 'bg-primary-container border-primary text-secondary'
                          : 'bg-slate-300 border-slate-400 text-slate-500'
                      }`}
                    >
                      {isCompleted ? (
                        <span className="material-symbols-outlined font-black">check</span>
                      ) : isUnlocked ? (
                        <span>{level.id}</span>
                      ) : (
                        <span className="material-symbols-outlined text-base">lock</span>
                      )}
                    </div>

                    <div className="flex-grow">
                      <h3
                        className={`font-display font-bold text-sm md:text-base leading-tight ${
                          isUnlocked ? 'text-amber-950' : 'text-slate-500'
                        }`}
                      >
                        {level.name}
                      </h3>
                      <p className="text-xs text-secondary-container dark:text-slate-400 font-medium line-clamp-1">
                        {level.description}
                      </p>
                    </div>
                  </div>

                  {/* Stats / Goals under Level card */}
                  {isUnlocked && (
                    <div className="flex justify-between items-center text-xs mt-2 pt-2 border-t border-dashed border-amber-900/10">
                      <span className="text-secondary font-semibold">
                        🏁 Meta: {level.targetDistance}m
                      </span>
                      <span className="font-mono text-amber-900 font-bold">
                        🏆 Récord: {level.highScore}
                      </span>
                    </div>
                  )}

                  {!isUnlocked && (
                    <div className="text-xs font-semibold text-slate-400 mt-1">
                      🔒 Desbloquea completando el nivel anterior
                    </div>
                  )}

                  {/* Playable sticker indicator */}
                  {isUnlocked && !isCompleted && (
                    <div className="absolute -top-3 -right-2 bg-rose-500 text-white font-plus text-[9px] font-black tracking-wide px-2 py-0.5 rounded-full border-2 border-rose-700 shadow-sm animate-pulse">
                      ¡NUEVO!
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mini disclaimer */}
        <div className="mt-16 text-center text-xs text-secondary/70 font-bold bg-[#ffdcc3]/30 px-6 py-3 rounded-full border border-[#ffdcc3] border-dashed">
          🌳 ¡Explora toda la sabana y corona a Leonidas como el gran rey! 🦁👑
        </div>
      </div>
    </div>
  );
}
