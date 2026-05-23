import React from 'react';
import { Achievement } from '../types';

interface AchievementsScreenProps {
  achievements: Achievement[];
  onBack: () => void;
}

export default function AchievementsScreen({
  achievements,
  onBack,
}: AchievementsScreenProps) {
  // Compute percentages unlocked
  const totalCount = achievements.length;
  const unlockedCount = achievements.filter((a) => a.isUnlocked).length;
  const percentage = Math.round((unlockedCount / totalCount) * 100);

  return (
    <div className="flex-grow pt-20 pb-24 relative savanna-gradient overflow-y-auto flex flex-col items-center p-6 animate-[fadeIn_0.5s_ease-out]">
      {/* Header Banner */}
      <div className="w-full max-w-lg mb-6 flex justify-between items-center bg-white/80 dark:bg-black/30 backdrop-blur-md p-4 rounded-2xl border-4 border-primary shadow-sm">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 bg-secondary-container hover:bg-secondary text-white px-3 py-1.5 rounded-xl border-2 border-secondary font-plus font-bold text-xs shadow-chunky-sm active:translate-y-0.5"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span>MENÚ</span>
        </button>
        <span className="font-display font-extrabold text-lg text-primary text-center">
          🏆 LOGROS ALCANZADOS
        </span>
        <div className="bg-tertiary-container text-on-tertiary-container font-plus font-extrabold px-3 py-1.5 rounded-full text-xs border-2 border-tertiary shadow-sm">
          🏆 {unlockedCount}/{totalCount}
        </div>
      </div>

      <div className="w-full max-w-lg relative z-10 flex flex-col items-center">
        {/* Progress Progress indicator */}
        <div className="w-full bg-white rounded-2xl border-4 border-secondary-container p-4 mb-6 shadow-chunky-sm text-center">
          <span className="text-xs font-plus font-extrabold text-secondary uppercase tracking-widest block mb-1">
            Progreso del Gran Explorador
          </span>
          <div className="w-full bg-slate-100 h-6 border-3 border-amber-950 rounded-full overflow-hidden relative">
            <div
              className="h-full bg-tertiary transition-all duration-300 rounded-full"
              style={{ width: `${percentage}%` }}
            ></div>
            <span className="absolute inset-0 flex items-center justify-center font-mono font-bold text-amber-950 text-xs text-shadow-sm">
              {percentage}% Completado
            </span>
          </div>
        </div>

        {/* List of achievements cards */}
        <div className="flex flex-col gap-4 w-full">
          {achievements.map((achievement) => {
            const isUnlocked = achievement.isUnlocked;

            return (
              <div
                key={achievement.id}
                className={`flex gap-4 items-center bg-white rounded-2xl border-4 p-4 shadow-[0_4px_0_0_#904d00] transition-colors relative ${
                  isUnlocked ? 'border-tertiary bg-green-50/10' : 'border-slate-200'
                }`}
              >
                {/* Large responsive icon indicator */}
                <div
                  className={`w-14 h-14 rounded-xl border-3 flex items-center justify-center text-3xl shadow-chunky-sm ${
                    isUnlocked
                      ? 'bg-tertiary-container border-tertiary text-on-tertiary-container'
                      : 'bg-slate-100 border-slate-300 opacity-55'
                  }`}
                >
                  {isUnlocked ? achievement.icon : '🔒'}
                </div>

                <div className="flex-grow select-none">
                  <div className="flex justify-between items-start">
                    <h3
                      className={`font-display font-extrabold text-sm md:text-base leading-tight ${
                        isUnlocked ? 'text-amber-950' : 'text-slate-500'
                      }`}
                    >
                      {achievement.title}
                    </h3>

                    {isUnlocked && (
                      <span className="bg-tertiary text-white font-plus font-bold text-[8px] tracking-wide px-2 py-0.5 rounded-full border border-green-800 shadow-xs uppercase">
                        ¡Ganado!
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 font-medium line-clamp-2 mt-1">
                    {achievement.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Return Button */}
        <button
          onClick={onBack}
          className="mt-8 bg-slate-200 hover:bg-slate-300 border-4 border-slate-400 text-slate-700 py-3.5 px-8 rounded-xl font-plus font-extrabold text-xs shadow-chunky-sm active:translate-y-0.5"
        >
          VOLVER AL MENÚ
        </button>
      </div>
    </div>
  );
}
