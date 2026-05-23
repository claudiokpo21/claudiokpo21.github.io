/**
 * TypeScript types for the Leonidas & Chanchito Adventure System
 */

export interface Character {
  id: 'chanchito' | 'leonidas';
  name: string;
  title: string;
  avatarUrl: string;
  heroUrl: string;
  themeColor: string;
  accentColor: string;
  soundEffects: {
    jump: string;
    collect: string;
    hit: string;
    win: string;
  };
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  isUnlocked: boolean;
  requiredStars?: number;
  requiredScore?: number;
}

export interface ShopItem {
  id: string;
  title: string;
  price: number;
  icon: string;
  isUnlocked: boolean;
  isEquipped: boolean;
}

export interface Level {
  id: number;
  name: string;
  description: string;
  requiredLevel: number;
  isCompleted: boolean;
  isUnlocked: boolean;
  highScore: number;
  targetDistance: number;
}

export interface GameState {
  currentScreen: 'home' | 'map' | 'game' | 'achievements' | 'shop' | 'settings';
  selectedCharacter: 'chanchito' | 'leonidas';
  hearts: number; // Max 3
  stars: number;
  unlockedLevels: number[];
  completedLevels: number[];
  highScore: number;
  activeLevelId: number | null;
  shopItems: ShopItem[];
  achievements: Achievement[];
  levels: Level[];
  settings: {
    music: boolean;
    soundEffects: boolean;
    vibration: boolean;
    difficulty: 'easy' | 'medium' | 'hard';
  };
}
