import React, { useState, useEffect } from 'react';
import { GameState, Level, ShopItem, Achievement } from './types';
import { CHARACTERS } from './data/characters';
import MainScreen from './components/MainScreen';
import MapScreen from './components/MapScreen';
import GameplayArea from './components/GameplayArea';
import ShopScreen from './components/ShopScreen';
import AchievementsScreen from './components/AchievementsScreen';
import SettingsScreen from './components/SettingsScreen';

// Initial dummy levels
const INITIAL_LEVELS: Level[] = [
  {
    id: 1,
    name: 'El Sendero del Sol',
    description: 'Aventura plana ideal para principiantes en la sabana.',
    requiredLevel: 0,
    isCompleted: false,
    isUnlocked: true,
    highScore: 0,
    targetDistance: 500,
  },
  {
    id: 2,
    name: 'El Río del Chanchín',
    description: 'Cuidado con los cactus y las corrientes rápidas.',
    requiredLevel: 1,
    isCompleted: false,
    isUnlocked: false,
    highScore: 0,
    targetDistance: 800,
  },
  {
    id: 3,
    name: 'La Cueva de Leonidas',
    description: 'Piedras que rebotan y zonas oscuras y rápidas.',
    requiredLevel: 2,
    isCompleted: false,
    isUnlocked: false,
    highScore: 0,
    targetDistance: 1000,
  },
  {
    id: 4,
    name: 'El Gran Árbol Acacia',
    description: 'Meta de resistencia máxima corre en la profundidad verde.',
    requiredLevel: 3,
    isCompleted: false,
    isUnlocked: false,
    highScore: 0,
    targetDistance: 1200,
  },
  {
    id: 5,
    name: 'El Volcán Dorado',
    description: '¡La misión final! Esquiva obstáculos a velocidad récord.',
    requiredLevel: 4,
    isCompleted: false,
    isUnlocked: false,
    highScore: 0,
    targetDistance: 1500,
  },
];

// Initial shop items
const INITIAL_SHOP_ITEMS: ShopItem[] = [
  { id: 'default', title: 'Gorra de Explorador', price: 0, icon: '🤠', isUnlocked: true, isEquipped: true },
  { id: 'crown', title: 'Corona Dorada', price: 50, icon: '👑', isUnlocked: false, isEquipped: false },
  { id: 'sunglasses', title: 'Gafas de Aviador', price: 100, icon: '🕶️', isUnlocked: false, isEquipped: false },
  { id: 'cape', title: 'Capa de Superhéroe', price: 150, icon: '🦸', isUnlocked: false, isEquipped: false },
  { id: 'helmet', title: 'Casco de Astronauta', price: 250, icon: '👩‍🚀', isUnlocked: false, isEquipped: false },
];

// Initial achievements list
const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_step', title: 'Primer Paso', description: 'Completa tu primer nivel en la sabana africana.', icon: '👟', isUnlocked: false },
  { id: 'brave_explorer', title: 'Súper Explorador', description: 'Completa al menos 3 misiones diferentes en el mapa.', icon: '🗺️', isUnlocked: false, requiredScore: 3 },
  { id: 'star_collector', title: 'Coleccionista de Oro', description: 'Acumula un total de 120 estrellas doradas o más.', icon: '🌟', isUnlocked: false, requiredStars: 120 },
  { id: 'perfectionist', title: 'Corazón de León', description: 'Termina cualquier nivel con tus 3 vidas completas.', icon: '❤️', isUnlocked: false },
  { id: 'fashion', title: 'Vestido a la moda', description: 'Compra tu primer accesorio en la tienda de gorritos.', icon: '🎩', isUnlocked: false },
];

export default function App() {
  // Primary persistent states
  const [stars, setStars] = useState<number>(() => {
    const saved = localStorage.getItem('leonidas_stars');
    return saved ? parseInt(saved, 10) : 120; // Starts with 120 as shown in the mockup!
  });

  const [selectedCharacter, setSelectedCharacter] = useState<'chanchito' | 'leonidas'>(() => {
    const saved = localStorage.getItem('leonidas_character');
    return (saved as 'chanchito' | 'leonidas') || 'leonidas';
  });

  const [currentScreen, setCurrentScreen] = useState<GameState['currentScreen']>('home');
  const [activeLevelId, setActiveLevelId] = useState<number | null>(null);

  const [levels, setLevels] = useState<Level[]>(() => {
    const saved = localStorage.getItem('leonidas_levels');
    return saved ? JSON.parse(saved) : INITIAL_LEVELS;
  });

  const [shopItems, setShopItems] = useState<ShopItem[]>(() => {
    const saved = localStorage.getItem('leonidas_shop');
    return saved ? JSON.parse(saved) : INITIAL_SHOP_ITEMS;
  });

  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem('leonidas_achievements');
    return saved ? JSON.parse(saved) : INITIAL_ACHIEVEMENTS;
  });

  const [settings, setSettings] = useState<GameState['settings']>(() => {
    const saved = localStorage.getItem('leonidas_settings');
    return saved
      ? JSON.parse(saved)
      : {
          music: true,
          soundEffects: true,
          vibration: true,
          difficulty: 'medium',
        };
  });

  // Keep track of characters
  const activeCharacter = CHARACTERS.find((c) => c.id === selectedCharacter) || CHARACTERS[0];
  const equippedHat = shopItems.find((h) => h.isEquipped)?.icon || null;

  // Persist storage whenever state shifts
  useEffect(() => {
    localStorage.setItem('leonidas_stars', stars.toString());
  }, [stars]);

  useEffect(() => {
    localStorage.setItem('leonidas_character', selectedCharacter);
  }, [selectedCharacter]);

  useEffect(() => {
    localStorage.setItem('leonidas_levels', JSON.stringify(levels));
  }, [levels]);

  useEffect(() => {
    localStorage.setItem('leonidas_shop', JSON.stringify(shopItems));
  }, [shopItems]);

  useEffect(() => {
    localStorage.setItem('leonidas_achievements', JSON.stringify(achievements));
  }, [achievements]);

  useEffect(() => {
    localStorage.setItem('leonidas_settings', JSON.stringify(settings));
  }, [settings]);

  // Handle achievement check logic automatically
  const checkAchievements = () => {
    let triggeredAny = false;
    const completedCount = levels.filter((l) => l.isCompleted).length;

    const updatedAchievements = achievements.map((ach) => {
      let nowUnlocked = ach.isUnlocked;

      if (!nowUnlocked) {
        if (ach.id === 'first_step' && completedCount >= 1) {
          nowUnlocked = true;
          triggeredAny = true;
        }
        if (ach.id === 'brave_explorer' && completedCount >= 3) {
          nowUnlocked = true;
          triggeredAny = true;
        }
        if (ach.id === 'star_collector' && stars >= 120) {
          nowUnlocked = true;
          triggeredAny = true;
        }
        if (ach.id === 'fashion' && shopItems.some((s) => s.id !== 'default' && s.isUnlocked)) {
          nowUnlocked = true;
          triggeredAny = true;
        }
      }

      return { ...ach, isUnlocked: nowUnlocked };
    });

    if (triggeredAny) {
      setAchievements(updatedAchievements);
    }
  };

  useEffect(() => {
    checkAchievements();
  }, [levels, stars, shopItems]);

  // Action methods
  const handleSelectLevel = (levelId: number) => {
    setActiveLevelId(levelId);
    setCurrentScreen('game');
  };

  const handleGameComplete = (score: number, starsEarned: number) => {
    if (activeLevelId === null) return;

    // Update level completed status
    setLevels((prevLevels) => {
      const updated = prevLevels.map((lvl) => {
        if (lvl.id === activeLevelId) {
          return {
            ...lvl,
            isCompleted: true,
            highScore: Math.max(lvl.highScore, score),
          };
        }
        // Unlock next level automatically
        if (lvl.id === activeLevelId + 1) {
          return {
            ...lvl,
            isUnlocked: true,
          };
        }
        return lvl;
      });
      return updated;
    });

    // Award collected stars
    setStars((prev) => prev + starsEarned);

    // Specific achievement: Perfectionist (Finished level with 3 hearts)
    // GameplayArea handles triggering callbacks with stars collected, 
    // we can award extra bonuses and log this achievement
    setAchievements((prev) =>
      prev.map((ach) => {
        if (ach.id === 'perfectionist') {
          return { ...ach, isUnlocked: true };
        }
        return ach;
      })
    );
  };

  const handleGameOver = () => {
    // Simply return to map or let the gameplay loop re-trigger
  };

  const handleBuyItem = (itemId: string, price: number) => {
    if (stars < price) return;

    setStars((prev) => prev - price);
    setShopItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === itemId) {
          return { ...item, isUnlocked: true };
        }
        return item;
      })
    );
  };

  const handleEquipItem = (itemId: string) => {
    setShopItems((prevItems) =>
      prevItems.map((item) => {
        return {
          ...item,
          isEquipped: item.id === itemId,
        };
      })
    );
  };

  const handleSelectCharacter = (charId: 'chanchito' | 'leonidas') => {
    setSelectedCharacter(charId);
  };

  const handleUpdateSettings = (updates: Partial<GameState['settings']>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  const handleResetData = () => {
    localStorage.clear();
    setStars(120);
    setSelectedCharacter('leonidas');
    setLevels(INITIAL_LEVELS);
    setShopItems(INITIAL_SHOP_ITEMS);
    setAchievements(INITIAL_ACHIEVEMENTS);
    setSettings({
      music: true,
      soundEffects: true,
      vibration: true,
      difficulty: 'medium',
    });
    setCurrentScreen('home');
    alert('¡Aventura reiniciada con éxito! Comienzas en nivel 1.');
  };

  return (
    <div className="flex flex-col min-h-screen text-[#001f29] antialiased bg-[#f3faff] select-none max-w-md mx-auto relative border-x-4 border-secondary-container bg-radial shadow-2xl overflow-hidden">
      
      {/* Dynamic Global Header (Hidden inside playable game level to provide maximum immersion) */}
      {currentScreen !== 'game' && (
        <header className="fixed top-0 left-0 max-w-md mx-auto w-full z-45 flex justify-between items-center px-6 h-20 bg-white/95 dark:bg-slate-900 border-b-4 border-secondary-container dark:border-secondary shadow-md">
          {/* Left character indicator avatar with golden frame */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-yellow-400 border-2 border-primary flex items-center justify-center overflow-hidden shadow-sm">
              <img
                alt="Selected character avatar"
                src={activeCharacter.avatarUrl}
                className="w-full h-full object-cover scale-110"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-black text-amber-950 uppercase leading-none tracking-tight text-sm">
                {activeCharacter.name}
              </span>
              <span className="text-[9px] font-plus text-secondary font-extrabold tracking-widest uppercase mt-0.5">
                {equippedHat ? `Lleva: ${equippedHat}` : 'Sin Sombrero'}
              </span>
            </div>
          </div>

          {/* Right status indicators (Hearts + Stars) */}
          <div className="flex gap-2">
            <button className="font-plus text-xs font-black text-rose-600 bg-rose-50 border border-rose-200 hover:scale-105 transition-transform active:translate-y-0.5 px-2.5 py-1.5 rounded-xl shadow-xs flex items-center gap-1">
              <span>❤️</span> 3
            </button>
            <button
              onClick={() => setCurrentScreen('shop')}
              className="font-plus text-xs font-black text-amber-700 bg-amber-50 border border-yellow-300 hover:scale-105 transition-transform active:translate-y-0.5 px-2.5 py-1.5 rounded-xl shadow-xs flex items-center gap-1 cursor-pointer"
            >
              <span>⭐</span> {stars}
            </button>
          </div>
        </header>
      )}

      {/* Primary body view portal wrapper */}
      <main className="flex-grow flex flex-col relative">
        {currentScreen === 'home' && (
          <MainScreen
            character={activeCharacter}
            gameState={{
              currentScreen,
              selectedCharacter,
              hearts: 3,
              stars,
              unlockedLevels: [],
              completedLevels: [],
              highScore: 0,
              activeLevelId,
              shopItems,
              achievements,
              levels,
              settings,
            }}
            onPlayClick={() => setCurrentScreen('map')}
            onNavigate={(screen) => setCurrentScreen(screen)}
          />
        )}

        {currentScreen === 'map' && (
          <MapScreen
            levels={levels}
            stars={stars}
            onSelectLevel={handleSelectLevel}
            onBack={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'game' && activeLevelId !== null && (
          <GameplayArea
            character={activeCharacter}
            level={levels.find((l) => l.id === activeLevelId)!}
            equippedHat={equippedHat}
            settings={settings}
            onGameComplete={handleGameComplete}
            onGameOver={handleGameOver}
            onBackToMap={() => {
              setActiveLevelId(null);
              setCurrentScreen('map');
            }}
          />
        )}

        {currentScreen === 'shop' && (
          <ShopScreen
            shopItems={shopItems}
            stars={stars}
            onBuyItem={handleBuyItem}
            onEquipItem={handleEquipItem}
            onBack={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'achievements' && (
          <AchievementsScreen
            achievements={achievements}
            onBack={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'settings' && (
          <SettingsScreen
            selectedCharacter={selectedCharacter}
            settings={settings}
            onSelectCharacter={handleSelectCharacter}
            onUpdateSettings={handleUpdateSettings}
            onResetData={handleResetData}
            onBack={() => setCurrentScreen('home')}
          />
        )}
      </main>

      {/* Unified Global Bottom tab selector navigation (Replicates the footer in Image 1 and HTML layout) */}
      {currentScreen !== 'game' && (
        <nav className="fixed bottom-0 left-0 max-w-md mx-auto w-full z-45 flex justify-around items-center px-4 py-3 bg-[#d7f2ff] border-t-4 border-secondary-container dark:border-secondary shadow-lg rounded-t-2xl">
          {/* Home Tab */}
          <button
            onClick={() => setCurrentScreen('home')}
            className={`flex flex-col items-center justify-center rounded-xl px-4 py-1.5 transition-all text-xs cursor-pointer ${
              currentScreen === 'home'
                ? 'bg-yellow-400 text-amber-950 font-extrabold shadow-[0_4px_0_0_#705d00] border-2 border-amber-950 scale-105'
                : 'text-sky-950 hover:bg-white/40 font-bold'
            }`}
          >
            <span className="material-symbols-outlined text-lg leading-none mb-0.5">home</span>
            <span className="font-plus text-[10px] leading-tight font-extrabold">Inicio</span>
          </button>

          {/* Map Tab */}
          <button
            onClick={() => setCurrentScreen('map')}
            className={`flex flex-col items-center justify-center rounded-xl px-4 py-1.5 transition-all text-xs cursor-pointer ${
              currentScreen === 'map'
                ? 'bg-yellow-400 text-amber-950 font-extrabold shadow-[0_4px_0_0_#705d00] border-2 border-amber-950 scale-105'
                : 'text-sky-950 hover:bg-white/40 font-bold'
            }`}
          >
            <span className="material-symbols-outlined text-lg leading-none mb-0.5">map</span>
            <span className="font-plus text-[10px] leading-tight font-extrabold">Mapa</span>
          </button>

          {/* Shop Tab */}
          <button
            onClick={() => setCurrentScreen('shop')}
            className={`flex flex-col items-center justify-center rounded-xl px-4 py-1.5 transition-all text-xs cursor-pointer ${
              currentScreen === 'shop'
                ? 'bg-yellow-400 text-amber-950 font-extrabold shadow-[0_4px_0_0_#705d00] border-2 border-amber-950 scale-105'
                : 'text-sky-950 hover:bg-white/40 font-bold'
            }`}
          >
            <span className="material-symbols-outlined text-lg leading-none mb-0.5">stars</span>
            <span className="font-plus text-[10px] leading-tight font-extrabold">Tienda</span>
          </button>

          {/* Settings Tab */}
          <button
            onClick={() => setCurrentScreen('settings')}
            className={`flex flex-col items-center justify-center rounded-xl px-4 py-1.5 transition-all text-xs cursor-pointer ${
              currentScreen === 'settings'
                ? 'bg-yellow-400 text-amber-950 font-extrabold shadow-[0_4px_0_0_#705d00] border-2 border-amber-950 scale-105'
                : 'text-sky-950 hover:bg-white/40 font-bold'
            }`}
          >
            <span className="material-symbols-outlined text-lg leading-none mb-0.5">settings</span>
            <span className="font-plus text-[10px] leading-tight font-extrabold">Ajustes</span>
          </button>
        </nav>
      )}

      {/* Atmospheric Landscape decorations at background bottom (From layout file) */}
      {currentScreen !== 'game' && (
        <div className="fixed bottom-14 left-0 w-full h-12 pointer-events-none z-0 overflow-hidden opacity-30">
          <div className="flex w-full h-full">
            <div className="w-1/4 h-full bg-[#006e0c] rounded-full -mb-6 -ml-4"></div>
            <div className="w-1/4 h-full bg-[#89f17b] rounded-full -mb-4"></div>
            <div className="w-1/4 h-full bg-[#006e0c] rounded-full -mb-6"></div>
            <div className="w-1/4 h-full bg-[#89f17b] rounded-full -mb-4 -mr-4"></div>
          </div>
        </div>
      )}
    </div>
  );
}
