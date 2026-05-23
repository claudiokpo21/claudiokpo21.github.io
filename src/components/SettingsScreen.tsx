import React from 'react';
import { Character, GameState } from '../types';
import { CHARACTERS } from '../data/characters';

interface SettingsScreenProps {
  selectedCharacter: 'chanchito' | 'leonidas';
  settings: GameState['settings'];
  onSelectCharacter: (charId: 'chanchito' | 'leonidas') => void;
  onUpdateSettings: (updates: Partial<GameState['settings']>) => void;
  onResetData: () => void;
  onBack: () => void;
}

export default function SettingsScreen({
  selectedCharacter,
  settings,
  onSelectCharacter,
  onUpdateSettings,
  onResetData,
  onBack,
}: SettingsScreenProps) {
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
          ⚙️ AJUSTES DE AVENTURA
        </span>
        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-sm">
          🛠️
        </div>
      </div>

      <div className="w-full max-w-lg relative z-10 flex flex-col items-center">
        {/* Section 1: COMPAÑERO DE AVENTURA */}
        <div className="w-full bg-white rounded-2xl border-4 border-secondary-container p-4 mb-6 shadow-chunky-sm">
          <h3 className="font-display font-black text-amber-950 text-sm md:text-base mb-3 flex items-center gap-2">
            <span>🦁</span> TU MASCOTA DE VIAJE:
          </h3>

          <div className="flex flex-col items-center text-center p-4 border-4 border-yellow-400 bg-amber-50/20 rounded-2xl relative shadow-[0_4px_0_0_#705d00]">
            <div className="w-16 h-16 rounded-full border-3 border-amber-950 overflow-hidden mb-2 shadow-inner bg-slate-200">
              <img
                alt={CHARACTERS[0].name}
                src={CHARACTERS[0].avatarUrl}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="font-display font-black text-sm text-amber-950 leading-none">
              {CHARACTERS[0].name}
            </span>
            <span className="text-[11px] text-[#705d00] font-extrabold mt-1.5 uppercase tracking-wider">
              {CHARACTERS[0].title}
            </span>
            
            <div className="absolute top-2 right-2 bg-yellow-400 border border-yellow-700 p-0.5 rounded-full shadow-xs">
              <span className="material-symbols-filled text-[10px] text-yellow-800">check</span>
            </div>
          </div>
        </div>

        {/* Section 2: DIFICULTAD */}
        <div className="w-full bg-white rounded-2xl border-4 border-secondary-container p-4 mb-6 shadow-chunky-sm">
          <h3 className="font-display font-black text-amber-950 text-sm md:text-base mb-3 flex items-center gap-2">
            <span>⚡</span> VELOCIDAD DE CARRERA:
          </h3>

          <div className="grid grid-cols-3 gap-2">
            {(['easy', 'medium', 'hard'] as const).map((diff) => {
              const isActive = settings.difficulty === diff;
              const labels = { easy: 'FÁCIL 🐢', medium: 'MEDIO 🦊', hard: 'DIFÍCIL 🚀' };

              return (
                <button
                  key={diff}
                  onClick={() => onUpdateSettings({ difficulty: diff })}
                  className={`py-2 px-1 border-3 rounded-xl font-plus font-extrabold text-xs text-center transition-all cursor-pointer ${
                    isActive
                      ? 'border-yellow-500 bg-yellow-400/20 text-yellow-700 shadow-chunky-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {labels[diff]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 3: AUDIO Y DISPOSITIVO */}
        <div className="w-full bg-white rounded-2xl border-4 border-secondary-container p-4 mb-6 shadow-chunky-sm flex flex-col gap-3">
          <h3 className="font-display font-black text-amber-950 text-sm md:text-base mb-1 flex items-center gap-2">
            <span>🎮</span> PREFERENCIAS DE JUEGO:
          </h3>

          <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-100">
            <span className="text-xs font-plus font-bold text-amber-900">Efectos de Sonido</span>
            <input
              type="checkbox"
              checked={settings.soundEffects}
              onChange={(e) => onUpdateSettings({ soundEffects: e.target.checked })}
              className="w-10 h-6 bg-slate-200 rounded-full appearance-none cursor-pointer relative checked:bg-green-500 transition-colors before:content-[''] before:absolute before:w-5 before:h-5 before:bg-white before:rounded-full before:top-0.5 before:left-0.5 before:transition-transform checked:before:translate-x-4 border border-slate-300"
            />
          </div>

          <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-100">
            <span className="text-xs font-plus font-bold text-amber-900">Vibración Háptica</span>
            <input
              type="checkbox"
              checked={settings.vibration}
              onChange={(e) => onUpdateSettings({ vibration: e.target.checked })}
              className="w-10 h-6 bg-slate-200 rounded-full appearance-none cursor-pointer relative checked:bg-green-500 transition-colors before:content-[''] before:absolute before:w-5 before:h-5 before:bg-white before:rounded-full before:top-0.5 before:left-0.5 before:transition-transform checked:before:translate-x-4 border border-slate-300"
            />
          </div>
        </div>

        {/* Section 4: ELIMINAR PROGRESO */}
        <button
          onClick={() => {
            if (confirm('¿Seguro quieres reiniciar toda tu aventura y empezar de cero, aventurero?')) {
              onResetData();
            }
          }}
          className="w-full bg-rose-100 hover:bg-rose-200 text-rose-600 font-plus font-extrabold text-xs py-3 rounded-xl border-3 border-rose-300 shadow-sm active:translate-y-0.5 transition-all text-center mb-6 cursor-pointer"
        >
          🗑️ REINICIAR PROGRESO
        </button>

        {/* Return Button */}
        <button
          onClick={onBack}
          className="bg-slate-200 hover:bg-slate-300 border-4 border-slate-400 text-slate-700 py-3.5 px-8 rounded-xl font-plus font-extrabold text-xs shadow-chunky-sm active:translate-y-0.5"
        >
          VOLVER AL MENÚ
        </button>
      </div>
    </div>
  );
}
