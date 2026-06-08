import React from 'react';
import { CreditCard, User, KeyRound, Terminal, ShieldAlert, Layers, Shield, Sparkles, LogOut, Settings2, Trash2 } from 'lucide-react';
import { DBCategory, DBRecord } from '../types';

interface SidebarProps {
  categories: DBCategory[];
  selectedCategoryId: string;
  onSelectCategory: (id: string | '') => void;
  records: DBRecord[];
  onLockOut: () => void;
  onFactoryReset: () => void;
  onOpenSettings: () => void;
}

// Icon mapper to prevent dynamic import issues
export function CategoryIcon({ name, className = "w-4 h-4" }: { name: string; className?: string }) {
  switch (name) {
    case 'CreditCard':
      return <CreditCard className={className} />;
    case 'User':
      return <User className={className} />;
    case 'KeyRound':
      return <KeyRound className={className} />;
    case 'Terminal':
      return <Terminal className={className} />;
    case 'ShieldAlert':
      return <ShieldAlert className={className} />;
    default:
      return <Layers className={className} />;
  }
}

export default function Sidebar({
  categories,
  selectedCategoryId,
  onSelectCategory,
  records,
  onLockOut,
  onFactoryReset,
  onOpenSettings
}: SidebarProps) {
  // Compute counts for badging
  const getCategoryCount = (catId: string) => {
    return records.filter(r => r.category === catId).length;
  };

  return (
    <aside id="sidebar-panel" className="w-full lg:w-72 bg-slate-900 border-r lg:border-r border-slate-800 flex flex-col h-auto lg:h-[calc(100vh-64px)] selection:bg-emerald-500/20">
      {/* Category Navigation List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <span className="text-[10px] font-mono font-semibold text-slate-500 tracking-wider uppercase block px-3.5 mb-2.5">
            MA'LUMOT TURLARI
          </span>
          <div className="space-y-1">
            {/* "All" Option */}
            <button
              id="cat-all-btn"
              onClick={() => onSelectCategory('')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer ${
                selectedCategoryId === ''
                  ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/60 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4" />
                <span>Barcha Ma'lumotlar</span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md ${
                selectedCategoryId === '' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-950 text-slate-500'
              }`}>
                {records.length}
              </span>
            </button>

            {/* Dynamic Categories */}
            {categories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              const count = getCategoryCount(cat.id);

              return (
                <button
                  key={cat.id}
                  id={`cat-btn-${cat.id}`}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20 shadow-inner'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/60 border border-transparent'
                  }`}
                  title={cat.description}
                >
                  <div className="flex items-center gap-3">
                    <CategoryIcon name={cat.icon} />
                    <span className="truncate max-w-[130px]">{cat.name}</span>
                  </div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md ${
                    isSelected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-950 text-slate-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Tips panel */}
        <div id="safety-tip-panel" className="bg-slate-950/60 rounded-2xl p-4 border border-slate-850">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300 mb-1.5 font-sans">
            <Shield className="w-4 h-4 text-emerald-500" />
            Xavfsizlik Bo'limi
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400">
            Barcha ma'lumotlaringiz maxfiy ravishda brauzerda (LocalStorage) shifrlangan holatda saqlanadi. Hech qanday server yoki tashqi bulut tizimiga yuborilmaydi.
          </p>
          <div className="mt-3 flex items-center gap-1 text-[10px] font-semibold text-emerald-400 font-mono">
            <Sparkles className="w-3 h-3 animate-spin duration-3 * 1000" />
            100% OFFLINE VA XAVFSIZ
          </div>
        </div>
      </div>

      {/* Sidebar Footer Operations */}
      <div className="p-4 border-t border-slate-800 bg-slate-950 space-y-2">
        <button
          id="tools-settings-btn"
          onClick={onOpenSettings}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-850 transition cursor-pointer"
        >
          <Settings2 className="w-4 h-4" />
          <span>Uskunalar & Zaxiralash</span>
        </button>

        <button
          id="system-lockout-btn"
          onClick={onLockOut}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:text-white hover:bg-rose-950/35 border border-transparent hover:border-rose-900/30 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-rose-500" />
          <span>Omborni Qulflash</span>
        </button>

        <button
          id="factory-reset-btn"
          onClick={() => {
            if (confirm('Diqqat! Barcha ma\'lumotlar butunlay o\'chib ketadi. Amallarni tasdiqlaysizmi?')) {
              onFactoryReset();
            }
          }}
          className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[10px] font-mono text-slate-600 hover:text-rose-400/80 transition cursor-pointer text-left"
          title="Tizimni dastlabki holatga qaytarish"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Dasturiy keshni tozalash</span>
        </button>
      </div>
    </aside>
  );
}
