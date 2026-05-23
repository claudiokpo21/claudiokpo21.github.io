import React from 'react';
import { Character, GameState } from '../types';

interface MainScreenProps {
  character: Character;
  gameState: GameState;
  onPlayClick: () => void;
  onNavigate: (screen: GameState['currentScreen']) => void;
}

export default function MainScreen({
  character,
  gameState,
  onPlayClick,
  onNavigate,
}: MainScreenProps) {
  return (
    <div className="flex-grow pt-20 pb-24 relative savanna-gradient overflow-hidden flex flex-col items-center justify-center animate-[fadeIn_0.5s_ease-out]">
      {/* Animated Clouds */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-[-20px] opacity-40 floating-clouds-1">
          <span className="material-symbols-outlined text-6xl text-white">cloud</span>
        </div>
        <div className="absolute top-32 left-[-100px] opacity-35 floating-clouds-2">
          <span className="material-symbols-outlined text-8xl text-white">cloud</span>
        </div>
        <div className="absolute bottom-16 right-10 opacity-20">
          <span className="material-symbols-outlined text-9xl text-secondary">park</span>
        </div>
        <div className="absolute bottom-24 left-8 opacity-25">
          <span className="material-symbols-outlined text-7xl text-tertiary">spa</span>
        </div>
      </div>

      <div className="z-10 flex flex-col items-center text-center px-6 max-w-lg w-full">
        {/* Playful 3D Logo */}
        <div className="mb-6 select-none">
          <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-1 drop-shadow-[0_4px_0_#904d00] text-primary-container tracking-wider uppercase animate-bounce-chunky">
            {character.name}
          </h1>
          <p className="text-secondary font-bold text-lg md:text-xl font-plus bg-white/60 dark:bg-black/20 px-4 py-1 rounded-full border border-secondary/20 shadow-sm inline-block">
            {character.title}
          </p>
        </div>

        {/* Hero Illustration with Golden Glow */}
        <div className="relative w-64 h-64 md:w-80 md:h-80 mb-8 bouncy-animation group cursor-pointer">
          <div className="absolute inset-0 bg-primary-container/40 rounded-full blur-3xl animate-pulse"></div>
          <div className="relative w-full h-full rounded-full border-8 border-primary-container shadow-[0_12px_0_0_#904d00] overflow-hidden bg-sky-200">
            <img
              alt={`${character.name} Hero`}
              src={character.heroUrl}
              className="w-full h-full object-cover transform duration-500 scale-100 group-hover:scale-110"
              referrerPolicy="no-referrer"
            />
            {/* Ambient Sunlight Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-orange-500/10 via-transparent to-white/20"></div>
          </div>
          {/* Quick Info Badge floating */}
          <div className="absolute -bottom-2 -right-2 bg-yellow-400 border-4 border-amber-950 px-4 py-1.5 rounded-xl font-plus text-xs tracking-wider text-amber-950 font-extrabold shadow-[0_4px_0_0_#904d00] transform rotate-3 scale-105">
            ¡HOLA AMIGOS!
          </div>
        </div>

        {/* Actions Deck */}
        <div className="flex flex-col gap-5 w-full max-w-xs items-center">
          {/* Main Play Button */}
          <button
            onClick={onPlayClick}
            className="group relative w-full bg-secondary-container hover:bg-[#ff9c1a] active:bg-[#e47d00] text-white font-display text-2xl font-bold py-5 rounded-2xl shadow-[0_8px_0_0_#904d00] active:translate-y-[4px] active:shadow-[0_4px_0_0_#904d00] transition-all duration-75 flex items-center justify-center gap-3 cursor-pointer"
          >
            <span className="material-symbols-outlined text-4xl font-black">play_arrow</span>
            <span>JUGAR</span>
            {/* Shining overlay */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20 rounded-t-xl pointer-events-none"></div>
          </button>

          {/* Achievements and Settings Quick Row */}
          <div className="flex gap-4 w-full">
            <button
              onClick={() => onNavigate('achievements')}
              className="flex-1 bg-surface-container-high hover:bg-surface-variant text-secondary font-plus font-extrabold py-3.5 rounded-xl border-3 border-secondary-container shadow-[0_4px_0_0_#904d00] active:translate-y-[2px] active:shadow-[0_2px_0_0_#904d00] hover:scale-[1.03] transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-3xl text-orange-600">emoji_events</span>
              <span className="text-xs">LOGROS</span>
            </button>
            <button
              onClick={() => onNavigate('settings')}
              className="flex-1 bg-surface-container-high hover:bg-surface-variant text-secondary font-plus font-extrabold py-3.5 rounded-xl border-3 border-secondary-container shadow-[0_4px_0_0_#904d00] active:translate-y-[2px] active:shadow-[0_2px_0_0_#904d00] hover:scale-[1.03] transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-3xl text-slate-700">settings</span>
              <span className="text-xs">AJUSTES</span>
            </button>
          </div>
        </div>
        
        {/* Quick hint for toddlers */}
        <div className="mt-6 text-xs text-secondary-container dark:text-secondary font-bold tracking-wide animate-pulse">
          🎯 Elige tu mascota en Ajustes y ¡gana estrellas! 🌟
        </div>
      </div>
    </div>
  );
}
