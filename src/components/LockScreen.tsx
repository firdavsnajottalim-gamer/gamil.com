import React, { useState, useEffect } from 'react';
import { Lock, Unlock, ShieldAlert, BadgeCheck, Asterisk, CornerDownLeft, Delete } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LockScreenProps {
  storedPin: string;
  isSetup: boolean;
  onUnlock: (pin: string) => void;
  onSetPin: (pin: string) => void;
}

export default function LockScreen({ storedPin, isSetup, onUnlock, onSetPin }: LockScreenProps) {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [setupStep, setSetupStep] = useState(1); // 1 = Enter PIN, 2 = Confirm PIN
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isWrong, setIsWrong] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  // Focus effect for keyboard binding
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isUnlocked) return;

      if (e.key >= '0' && e.key <= '9') {
        if (pin.length < 6) {
          setError('');
          setPin((prev) => prev + e.key);
        }
      } else if (e.key === 'Backspace') {
        setPin((prev) => prev.slice(0, -1));
        setError('');
      } else if (e.key === 'Enter') {
        handleSubmit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pin, setupStep, storedPin, isSetup]);

  const handleNumberClick = (num: number) => {
    if (pin.length < 6) {
      setError('');
      setPin((prev) => prev + num.toString());
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const handleSubmit = () => {
    if (!isSetup) {
      // Locking flow
      if (pin === storedPin) {
        setIsUnlocked(true);
        setSuccess('Tizim muvaffaqiyatli ochildi!');
        setTimeout(() => {
          onUnlock(pin);
        }, 1000);
      } else {
        setIsWrong(true);
        setError('PIN kod noto\'g\'ri! Qayta urining.');
        setPin('');
        setTimeout(() => setIsWrong(false), 500);
      }
    } else {
      // First setup flow
      if (pin.length < 4) {
        setError('PIN kod kamida 4 ta raqam bo\'lishi kerak!');
        return;
      }
      if (setupStep === 1) {
        setConfirmPin(pin);
        setPin('');
        setSetupStep(2);
        setSuccess('PIN kod qabul qilindi. Tasdiqlash uchun qayta kiriting.');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        if (pin === confirmPin) {
          setSuccess('PIN kod muvaffaqiyatli o\'rnatildi!');
          setTimeout(() => {
            onSetPin(pin);
          }, 1200);
        } else {
          setError('PIN kodlar mos kelmadi! Qaytadan boshlang.');
          setPin('');
          setConfirmPin('');
          setSetupStep(1);
        }
      }
    }
  };

  // Helper dots renderer
  const renderDots = () => {
    const dotsCount = isSetup ? (setupStep === 1 ? 6 : 6) : 4; // pin length
    const totalDots = 6;
    return (
      <div className="flex justify-center gap-4 my-6">
        {Array.from({ length: totalDots }).map((_, index) => {
          const isActive = index < pin.length;
          return (
            <motion.div
              key={index}
              animate={{
                scale: isActive ? [1, 1.2, 1] : 1,
                backgroundColor: isActive ? '#10b981' : '#1e293b',
              }}
              transition={{ duration: 0.2 }}
              className={`w-4 h-4 rounded-full border ${
                isActive ? 'border-emerald-400 shadow-[0_0_8px_#10b981]' : 'border-slate-800'
              }`}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 selection:bg-emerald-500/20 text-slate-100">
      
      {/* Absolute futuristic backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.07)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />

      {/* Main Lock Box */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ 
          opacity: 1, 
          y: 0,
          x: isWrong ? [-6, 6, -6, 6, 0] : 0 
        }}
        transition={{ duration: 0.4 }}
        className="relative bg-slate-900 border border-slate-800/80 p-8 rounded-3xl shadow-2xl max-w-md w-full text-center z-10"
      >
        <div className="absolute top-4 right-4 text-[10px] font-mono tracking-wider text-slate-500 bg-slate-950 px-2.5 py-1 rounded-md border border-slate-800">
          SECURE_VAULT_v2.0
        </div>

        {/* Lock Animation Indicator */}
        <div className="flex justify-center mb-6">
          <motion.div
            animate={{
              scale: isWrong ? [1, 1.1, 1] : 1,
              borderColor: isUnlocked ? '#10b981' : (isWrong ? '#f43f5e' : '#334155'),
            }}
            className="w-20 h-20 rounded-full border-2 border-dashed flex items-center justify-center bg-slate-950 relative"
          >
            {isUnlocked ? (
              <motion.div
                initial={{ rotate: -20, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                className="text-emerald-400"
              >
                <Unlock className="w-9 h-9" />
              </motion.div>
            ) : (
              <motion.div
                animate={{
                  y: isWrong ? [0, -3, 3, -3, 0] : 0
                }}
                className={isWrong ? 'text-rose-500' : 'text-slate-400'}
              >
                <Lock className="w-9 h-9" />
              </motion.div>
            )}

            {/* Pulsing ring */}
            <div className={`absolute inset-0 rounded-full animate-ping opacity-10 pointer-events-none duration-1000 ${isUnlocked ? 'bg-emerald-500' : 'bg-slate-500'}`} />
          </motion.div>
        </div>

        {/* Dynamic Titles */}
        <h2 className="text-xl font-semibold tracking-tight text-white mb-1.5 font-sans">
          {isSetup ? (
            setupStep === 1 ? 'Xavfsizlik PIN Kodini Yarating' : 'PIN Kodni Tasdiqlang'
          ) : (
            'Tizim Qulflangan'
          )}
        </h2>
        <p className="text-xs text-slate-400 max-w-[280px] mx-auto leading-relaxed">
          {isSetup ? (
            'Omboringizni himoya qilish uchun o\'zingiz biladigan maxsus 6 xonali PIN kodni belgilang.'
          ) : (
            'Ma\'lumotlar omborini ochish uchun 6 xonali maxfiy kalitni kiriting.'
          )}
        </p>

        {/* Dot indicators */}
        {renderDots()}

        {/* Alerts / Notifications */}
        <div className="h-6 mb-2 relative">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-rose-400 flex items-center justify-center gap-1 font-medium bg-rose-500/10 py-1 px-3 rounded-lg border border-rose-500/20"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                {error}
              </motion.div>
            )}
            {success && (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-emerald-400 flex items-center justify-center gap-1 font-medium bg-emerald-500/15 py-1 px-3 rounded-lg border border-emerald-500/20"
              >
                <BadgeCheck className="w-3.5 h-3.5" />
                {success}
              </motion.div>
            )}
            {!error && !success && (
              <motion.div
                key="neutral"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                className="text-[11px] font-mono text-slate-500 flex items-center justify-center gap-1.5"
              >
                Klaviaturadan ham terishingiz mumkin (0-9)
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Dial Pad Grid */}
        <div className="grid grid-cols-3 gap-3.5 max-w-[280px] mx-auto mt-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <motion.button
              key={num}
              whileTap={{ scale: 0.93 }}
              onClick={() => handleNumberClick(num)}
              className="w-16 h-16 rounded-2xl bg-slate-950 hover:bg-slate-800 hover:border-slate-700/80 border border-slate-850 text-xl font-medium font-sans flex items-center justify-center text-slate-100 cursor-pointer shadow-sm transition active:scale-95"
            >
              {num}
            </motion.button>
          ))}
          
          {/* Action Left: Clear */}
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={handleClear}
            className="w-16 h-16 rounded-2xl bg-slate-950 hover:bg-rose-950/20 hover:text-rose-400 hover:border-rose-900/30 border border-slate-850 text-xs font-medium flex items-center justify-center text-slate-400 cursor-pointer transition"
          >
            Tozalash
          </motion.button>

          {/* Number 0 */}
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={() => handleNumberClick(0)}
            className="w-16 h-16 rounded-2xl bg-slate-950 hover:bg-slate-800 hover:border-slate-700/80 border border-slate-850 text-xl font-medium font-sans flex items-center justify-center text-slate-100 cursor-pointer shadow-sm transition"
          >
            0
          </motion.button>

          {/* Action Right: Backspace / Enter */}
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={pin.length > 0 ? handleBackspace : handleSubmit}
            className="w-16 h-16 rounded-2xl bg-slate-950 hover:bg-emerald-950/20 hover:text-emerald-400 hover:border-emerald-900/30 border border-slate-850 text-xs font-semibold flex items-center justify-center text-slate-400 cursor-pointer transition"
          >
            {pin.length > 0 ? <Delete className="w-5 h-5 text-slate-400" /> : <CornerDownLeft className="w-5 h-5 text-emerald-400" />}
          </motion.button>
        </div>

        {/* Setup Hints */}
        {isSetup && (
          <div className="mt-6 text-[10px] text-slate-400 leading-normal bg-slate-950/50 p-3 rounded-xl border border-slate-850/60 font-mono text-left">
            🚩 <span className="text-emerald-400">Esda tuting:</span> Ushbu PIN kod platformani har safar ochganingizda so'raladi. Uni esingizdan chiqarmang yoki maxfiy joyda saqlang!
          </div>
        )}

        {!isSetup && (
          <div className="mt-6 flex items-center justify-center gap-3 text-[11px] text-slate-500 font-mono">
            <span>Standart sinov kodi: <b className="text-slate-300 font-semibold cursor-pointer border-b border-dashed border-slate-600 hover:text-emerald-400" onClick={() => setPin('123456')}>123456</b></span>
          </div>
        )}

      </motion.div>
    </div>
  );
}
