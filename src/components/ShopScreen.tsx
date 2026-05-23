import React from 'react';
import { GameState, ShopItem } from '../types';

interface ShopScreenProps {
  shopItems: ShopItem[];
  stars: number;
  onBuyItem: (itemId: string, price: number) => void;
  onEquipItem: (itemId: string) => void;
  onBack: () => void;
}

export default function ShopScreen({
  shopItems,
  stars,
  onBuyItem,
  onEquipItem,
  onBack,
}: ShopScreenProps) {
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
          🛒 TIENDA DE GORRITOS
        </span>
        <div className="flex items-center gap-1.5 bg-amber-400 border-2 border-amber-950 font-plus font-bold px-3 py-1.5 rounded-full text-xs shadow-sm">
          ⭐ <span className="text-secondary">{stars}</span>
        </div>
      </div>

      <div className="w-full max-w-lg relative z-10 flex flex-col items-center">
        <p className="text-center font-plus font-bold mb-6 text-secondary max-w-sm text-sm">
          👒 ¡Consigue accesorios geniales usando las estrellas brillantes que recogiste en tus aventuras!
        </p>

        {/* List of items */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          {shopItems.map((item) => {
            const isEquipped = item.isEquipped;
            const isUnlocked = item.isUnlocked;
            const canAfford = stars >= item.price;

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border-4 p-4 flex flex-col items-center text-center relative shadow-[0_6px_0_0_#904d00] transition-all ${
                  isEquipped
                    ? 'border-yellow-400 bg-amber-50/20 shadow-[0_6px_0_0_#705d00] scale-[1.03]'
                    : isUnlocked
                    ? 'border-secondary-container bg-[#fefdf0]/80'
                    : 'border-slate-300 bg-slate-100 hover:scale-[1.01]'
                }`}
              >
                {/* Visual Icon Badge */}
                <div className="w-16 h-16 rounded-2xl bg-amber-100 border-3 border-secondary flex items-center justify-center text-3xl mb-3 shadow-inner">
                  {item.icon}
                </div>

                <h3 className="font-display font-extrabold text-sm md:text-base text-amber-950 leading-tight">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-500 font-medium mb-4 mt-1">
                  {item.id === 'default'
                    ? 'Gorra Safari Oficial'
                    : isUnlocked
                    ? 'Desbloqueado e impecable'
                    : `Precio: ${item.price} Estrellas`}
                </p>

                {/* Purchase or Equip actions bottom line */}
                {isEquipped ? (
                  <div className="w-full bg-yellow-400/20 border-2 border-yellow-500 rounded-xl py-2 px-4 text-yellow-700 font-plus font-extrabold text-xs">
                    👒 PUESTO / EQUIPADO
                  </div>
                ) : isUnlocked ? (
                  <button
                    onClick={() => onEquipItem(item.id)}
                    className="w-full bg-[#89f17b] hover:bg-[#72e163] border-3 border-[#006e0c] text-[#006e0c] rounded-xl py-2 px-4 shadow-chunky-sm active:translate-y-0.5 active:shadow-none font-plus font-black text-xs transition-transform cursor-pointer"
                  >
                    EQUIPAR
                  </button>
                ) : (
                  <button
                    disabled={!canAfford}
                    onClick={() => onBuyItem(item.id, item.price)}
                    className={`w-full text-white py-2 px-4 rounded-xl border-3 flex justify-center items-center gap-1 font-plus font-black text-xs transition-transform shadow-chunky-sm active:translate-y-0.5 active:shadow-none cursor-pointer ${
                      canAfford
                        ? 'bg-secondary-container border-[#603100] hover:bg-secondary'
                        : 'bg-slate-300 border-slate-400 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span>COMPRAR POR</span>
                    <span>🌟 {item.price}</span>
                  </button>
                )}

                {/* Visual sticker lock */}
                {!isUnlocked && (
                  <div className="absolute top-2 right-2 bg-slate-200 border border-slate-400 p-1.5 rounded-full flex items-center justify-center shadow-xs">
                    <span className="material-symbols-outlined text-xs text-slate-500">lock</span>
                  </div>
                )}
                {isEquipped && (
                  <div className="absolute top-2 right-2 bg-yellow-400 border-2 border-yellow-600 p-1 rounded-full flex items-center justify-center shadow-xs">
                    <span className="material-symbols-filled text-xs text-yellow-700">stars</span>
                  </div>
                )}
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
