import React, { useState } from 'react';
import { Copy, Check, RefreshCw, Shield, ShieldCheck, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const generatePassword = () => {
    let charset = '';
    if (includeUppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (includeLowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
    if (includeNumbers) charset += '0123456789';
    if (includeSymbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (charset === '') {
      setPassword('Kataklardan birini tanlang!');
      return;
    }

    let result = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      result += charset[randomIndex];
    }
    setPassword(result);
    setCopied(false);
  };

  // Run once on load
  useState(() => {
    generatePassword();
  });

  const handleCopy = () => {
    if (!password || password.startsWith('Kataklardan')) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Evaluate Password Strength
  const getStrength = () => {
    if (!password || password.startsWith('Kataklardan')) return { label: 'Yo\'q', score: 0, color: 'text-gray-500', bg: 'bg-gray-800' };
    let score = 0;
    if (password.length >= 8) score += 1;
    if (password.length >= 14) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 2) return { label: 'Zaif ruxsat', score: 1, color: 'text-rose-400', bg: 'bg-rose-500/20 text-rose-400 border border-rose-500/40', icon: ShieldAlert };
    if (score <= 4) return { label: 'O\'rta xavfsiz', score: 2, color: 'text-amber-400', bg: 'bg-amber-500/20 text-amber-400 border border-amber-500/40', icon: Shield };
    return { label: 'Kuchli xavfsizlik', score: 3, color: 'text-emerald-400', bg: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40', icon: ShieldCheck };
  };

  const strength = getStrength();

  return (
    <div id="password-generator-widget" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-md font-medium text-slate-200">Kriptografik Parol Generatori</h3>
          <p className="text-xs text-slate-400">Ishonchli va buzilmas maxfiy kalitlar yarating</p>
        </div>
        <div className={`px-2.5 py-1 rounded-full text-xs font-mono flex items-center gap-1.5 ${strength.bg}`}>
          {strength.icon && <strength.icon className="w-3.5 h-3.5" />}
          {strength.label}
        </div>
      </div>

      <div className="relative mb-6">
        <input
          id="generated-password-input"
          type="text"
          readOnly
          value={password}
          className="w-full bg-slate-950 border border-slate-800 text-slate-100 font-mono text-sm rounded-xl px-4 py-3.5 pr-24 tracking-wider focus:outline-none focus:border-emerald-600 transition"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <button
            id="regen-pass-btn"
            onClick={generatePassword}
            className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-slate-900 rounded-lg transition-colors"
            title="Qayta generatsiya"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            id="copy-pass-btn"
            onClick={handleCopy}
            className={`p-2 rounded-lg transition-all ${
              copied ? 'text-emerald-400 bg-emerald-950/40' : 'text-slate-400 hover:text-emerald-400 hover:bg-slate-900'
            }`}
            title="Nusxalash"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Length Slider */}
      <div className="mb-5">
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-xs font-medium text-slate-300">Belgi soni (Uzunligi)</label>
          <span className="text-xs font-mono font-semibold text-emerald-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            {length} ta
          </span>
        </div>
        <input
          id="length-range-slider"
          type="range"
          min="6"
          max="32"
          value={length}
          onChange={(e) => {
            setLength(parseInt(e.target.value));
            setTimeout(generatePassword, 10);
          }}
          className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-emerald-500"
        />
        <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
          <span>6 ta</span>
          <span>16 ta</span>
          <span>32 ta</span>
        </div>
      </div>

      {/* Options Checklist */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {[
          { id: 'opt-upper', label: 'KATTA XARFLAR (A-Z)', val: includeUppercase, set: setIncludeUppercase },
          { id: 'opt-lower', label: 'kichik xarflar (a-z)', val: includeLowercase, set: setIncludeLowercase },
          { id: 'opt-nums', label: 'Raqamlar (0-9)', val: includeNumbers, set: setIncludeNumbers },
          { id: 'opt-symbols', label: 'Belgilar (!@#$%)', val: includeSymbols, set: setIncludeSymbols },
        ].map((item) => (
          <label key={item.id} className="flex items-center gap-2.5 bg-slate-950 border border-slate-850 p-2.5 rounded-xl cursor-pointer hover:border-slate-800 transition">
            <input
              id={item.id}
              type="checkbox"
              checked={item.val}
              onChange={(e) => {
                item.set(e.target.checked);
                setTimeout(generatePassword, 10);
              }}
              className="rounded border-slate-800 text-emerald-500 focus:ring-transparent h-4 w-4 bg-slate-900"
            />
            <span className="text-[11px] text-slate-300 tracking-wide font-medium">{item.label}</span>
          </label>
        ))}
      </div>

      <button
        id="manual-generate-btn"
        onClick={generatePassword}
        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs py-2.5 rounded-xl transition shadow-lg shadow-emerald-950/20"
      >
        Yangi Parol Yaratish
      </button>

      {/* Fast Password Safety Fact */}
      <div className="mt-4 pt-3 border-t border-slate-850/60 flex items-start gap-2 text-[11px] text-slate-400">
        <span className="text-emerald-500 font-bold">Maslahat:</span>
        <span>Kamida 16 ta belgidan iborat, turli kattalikdagi harf va raqamli parollar buzib kirilish xavfini deyarli nolga tushiradi.</span>
      </div>
    </div>
  );
}
