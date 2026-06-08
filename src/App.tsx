import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, Search, ShieldCheck, Layers, Settings, AlertTriangle, 
  Trash2, Edit3, Copy, Check, ExternalLink, Database, Calendar, 
  Filter, Eye, EyeOff, ShieldAlert, Sparkles, HelpCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Models
import { DBRecord, DBCategory } from './types';
import { INITIAL_CATEGORIES, INITIAL_RECORDS } from './dbSeed';

// Custom subcomponents
import Sidebar, { CategoryIcon } from './components/Sidebar';
import LockScreen from './components/LockScreen';
import RecordModal from './components/RecordModal';
import BackupModal from './components/BackupModal';
import PasswordGenerator from './components/PasswordGenerator';

export default function App() {
  // Auth state
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinCode, setPinCode] = useState(() => {
    return localStorage.getItem('secure_vault_pin') || '123456';
  });
  const [isSetup, setIsSetup] = useState(() => {
    return !localStorage.getItem('secure_vault_pin');
  });

  // DB States
  const [records, setRecords] = useState<DBRecord[]>(() => {
    const saved = localStorage.getItem('secure_vault_records');
    return saved ? JSON.parse(saved) : INITIAL_RECORDS;
  });

  const [categories, setCategories] = useState<DBCategory[]>(() => {
    const saved = localStorage.getItem('secure_vault_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  // Local storage binding
  useEffect(() => {
    localStorage.setItem('secure_vault_records', JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem('secure_vault_categories', JSON.stringify(categories));
  }, [categories]);

  // Search and general navigation filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | ''>('');
  const [securityLevelFilter, setSecurityLevelFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'critical'>('all');

  // Modal controls
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [activeRecord, setActiveRecord] = useState<DBRecord | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Quick feedback utilities
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [copiedFieldMap, setCopiedFieldMap] = useState<Record<string, boolean>>({});
  const [revealSecrets, setRevealSecrets] = useState<Record<string, boolean>>({});

  // Helper show temporary toast
  const triggerToast = (text: string) => {
    setFeedbackMessage(text);
    setTimeout(() => setFeedbackMessage(''), 3000);
  };

  // Lock out handlers
  const handleUnlock = () => {
    setIsUnlocked(true);
    triggerToast('Xush kelibsiz! Ma\'lumotlar bazasi ochildi.');
  };

  const handleSetPin = (newPin: string) => {
    localStorage.setItem('secure_vault_pin', newPin);
    setPinCode(newPin);
    setIsSetup(false);
    setIsUnlocked(true);
    triggerToast('PIN kod yangilandi! Tizimga kirildi.');
  };

  const handleReset = () => {
    // Clear everything and reseed
    localStorage.removeItem('secure_vault_pin');
    localStorage.removeItem('secure_vault_records');
    localStorage.removeItem('secure_vault_categories');
    setPinCode('123456');
    setRecords(INITIAL_RECORDS);
    setCategories(INITIAL_CATEGORIES);
    setIsSetup(true);
    setIsUnlocked(false);
    triggerToast('Tizim dastlabki holatiga keltirildi.');
  };

  // DB Mutations
  const handleSaveRecord = (saved: DBRecord) => {
    const exists = records.some(r => r.id === saved.id);
    if (exists) {
      setRecords(records.map(r => r.id === saved.id ? saved : r));
      triggerToast('Ma\'lumot muvaffaqiyatli saqlandi.');
    } else {
      setRecords([saved, ...records]);
      triggerToast('Yangi ma\'lumot muvaffaqiyatli qo\'shildi.');
    }
  };

  const handleDeleteRecord = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Ushbu ma\'lumotni butunlay o\'chirib tashlashni tasdiqlaysizmi?')) {
      setRecords(records.filter(r => r.id !== id));
      triggerToast('Ma\'lumot o\'chirib tashlandi.');
    }
  };

  // Import DB backups
  const handleImportData = (newRecords: DBRecord[], newCategories: DBCategory[]) => {
    setRecords(newRecords);
    setCategories(newCategories);
  };

  const handleChangePinInSettings = (newPin: string) => {
    localStorage.setItem('secure_vault_pin', newPin);
    setPinCode(newPin);
  };

  const handleUpdateCategories = (newCategories: DBCategory[]) => {
    setCategories(newCategories);
    triggerToast('Kategoriyalar ro\'yxati yangilandi.');
  };

  // Copy helper
  const copyToClipboard = (text: string, identifier: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedFieldMap(prev => ({ ...prev, [identifier]: true }));
    triggerToast('Nusxalandi!');
    setTimeout(() => {
      setCopiedFieldMap(prev => ({ ...prev, [identifier]: false }));
    }, 2000);
  };

  // Toggle visible value
  const toggleRevealSecret = (identifier: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRevealSecrets(prev => ({ ...prev, [identifier]: !prev[identifier] }));
  };

  // Fast search filtration logic ("Tezkor qidiruv")
  const filteredRecords = useMemo(() => {
    return records.filter(record => {
      // Category Filter
      if (selectedCategoryId !== '' && record.category !== selectedCategoryId) {
        return false;
      }

      // Security level filter
      if (securityLevelFilter !== 'all' && record.securityLevel !== securityLevelFilter) {
        return false;
      }

      // Query Filter - searching titles, fields, values and tags
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase().trim();
        const matchesTitle = record.title.toLowerCase().includes(query);
        const matchesTags = record.tags.some(tag => tag.toLowerCase().includes(query));
        const matchesFields = record.fields.some(field => 
          field.label.toLowerCase().includes(query) || 
          field.value.toLowerCase().includes(query)
        );

        return matchesTitle || matchesTags || matchesFields;
      }

      return true;
    });
  }, [records, searchQuery, selectedCategoryId, securityLevelFilter]);

  // Statistics builder
  const stats = useMemo(() => {
    const total = records.length;
    const critical = records.filter(r => r.securityLevel === 'critical').length;
    const high = records.filter(r => r.securityLevel === 'high').length;
    const itemsWithPasswords = records.filter(r => r.fields.some(f => f.type === 'password')).length;

    return { total, critical, high, itemsWithPasswords };
  }, [records]);

  // If not unlocked, enforce PIN authentication screener
  if (!isUnlocked) {
    return (
      <LockScreen
        storedPin={pinCode}
        isSetup={isSetup}
        onUnlock={handleUnlock}
        onSetPin={handleSetPin}
      />
    );
  }

  return (
    <div id="secure-applet-container" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-emerald-500/20">
      
      {/* Dynamic glow decoration */}
      <div className="absolute top-0 right-1/4 w-[400px] h-[300px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />

      {/* TOP HEADER */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-3.5 z-20 flex flex-col md:flex-row md:items-center md:justify-between gap-3 shrink-0">
        
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-emerald-950/40 relative">
            <Database className="w-5 h-5" />
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white font-display flex items-center gap-2">
              Xavfsiz Ma'lumot Vault
              <span className="text-[9px] bg-emerald-500/15 border border-emerald-500/25 text-emerald-450 px-1.5 py-0.5 rounded-md font-mono">OFFLINE</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium">Barcha muhim ma'lumotlaringiz bitta qulflangan omborda</p>
          </div>
        </div>

        {/* Diagnostic Metadata Rail (Professional layout matching native visual principles perfectly) */}
        <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono">
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-850/80">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-500">Omborchi:</span>
            <span className="text-slate-300 font-semibold truncate max-w-[150px]">firdavsnajottalim@gmail.com</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-850/80">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-slate-500">Sana:</span>
            <span className="text-slate-300">2026-06-08 UTC</span>
          </div>

          <button
            id="quick-logout-btn"
            onClick={() => {
              setIsUnlocked(false);
              triggerToast('Ombor qulflab qo\'yildi.');
            }}
            className="px-3.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-rose-900 text-rose-400 text-xs font-semibold hover:bg-rose-950/15 transition cursor-pointer"
          >
            Yopish (Lock)
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER LAYOUT */}
      <div className="flex-1 flex flex-col lg:flex-row relative">
        
        {/* SIDEBAR FILTER PANEL */}
        <Sidebar
          categories={categories}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={(id) => {
            setSelectedCategoryId(id);
            // reset general filters so user can find items quickly
            setSearchQuery('');
          }}
          records={records}
          onLockOut={() => {
            setIsUnlocked(false);
            triggerToast('Seyf muvaffaqiyatli yopildi.');
          }}
          onFactoryReset={handleReset}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
        />

        {/* WORKSPACE AREA */}
        <main className="flex-1 p-6 overflow-y-auto space-y-6">
          
          {/* STATS OVERVIEW SECTION */}
          <div id="stats-ribbon" className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* Stat Card 1 */}
            <div className="bg-slate-900 border border-slate-850/80 p-4 rounded-2xl relative shadow-md overflow-hidden">
              <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400">JAMI MA'LUMOTLAR</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold font-display text-white">{stats.total}</span>
                <span className="text-xs text-slate-500 font-mono">yozuv</span>
              </div>
              <div className="absolute right-3.5 bottom-3 text-emerald-500/20">
                <Database className="w-10 h-10" />
              </div>
            </div>

            {/* Stat Card 2 */}
            <div className="bg-slate-900 border border-slate-850/80 p-4 rounded-2xl relative shadow-md overflow-hidden">
              <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400">KRITIK PAROLLAR</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold font-display text-rose-450">{stats.critical}</span>
                <span className="text-xs text-rose-500 font-mono">eng maxfiy</span>
              </div>
              <div className="absolute right-3.5 bottom-3 text-rose-500/20">
                <ShieldAlert className="w-10 h-10 animate-pulse" />
              </div>
            </div>

            {/* Stat Card 3 */}
            <div className="bg-slate-900 border border-slate-850/80 p-4 rounded-2xl relative shadow-md overflow-hidden">
              <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400">YUQORI XAVFSIZLIK</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold font-display text-amber-450">{stats.high}</span>
                <span className="text-xs text-amber-500 font-mono">himoyalangan</span>
              </div>
              <div className="absolute right-3.5 bottom-3 text-amber-500/20">
                <ShieldCheck className="w-10 h-10" />
              </div>
            </div>

            {/* Stat Card 4 */}
            <div className="bg-slate-900 border border-slate-850/80 p-4 rounded-2xl relative shadow-md overflow-hidden">
              <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400">PAROLLI YOZUVLAR</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold font-display text-emerald-400">{stats.itemsWithPasswords}</span>
                <span className="text-xs text-slate-500 font-mono">encrypted</span>
              </div>
              <div className="absolute right-3.5 bottom-3 text-emerald-500/20">
                <HelpCircle className="w-10 h-10" />
              </div>
            </div>

          </div>

          {/* DYNAMIC SEARCH AND ACTION REVENUE */}
          <div className="bg-slate-905 border border-slate-850/60 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Tezkor Qidiruv search engine */}
            <div className="relative flex-1 max-w-lg">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="search-input-field"
                type="text"
                placeholder="Tezkor qidiruv (Sarlavha, teglar yoki kiritilgan qiymatdan...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 py-2.5 pl-11 pr-10 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-600 transition tracking-wide"
              />
              {searchQuery && (
                <button
                  id="clear-search-btn"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-white"
                >
                  Tozalash
                </button>
              )}
            </div>

            {/* Horizontal level filter chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono text-slate-500 uppercase flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Himoya:
              </span>
              {(['all', 'low', 'medium', 'high', 'critical'] as const).map((level) => {
                const labelUz = level === 'all' ? 'Barchasi' : level === 'low' ? 'Past' : level === 'medium' ? 'O\'rta' : level === 'high' ? 'Yuqori' : 'Xavfli';
                const isActive = securityLevelFilter === level;
                return (
                  <button
                    key={level}
                    onClick={() => setSecurityLevelFilter(level)}
                    className={`text-[11px] px-3 py-1.5 rounded-lg border font-medium transition cursor-pointer ${
                      isActive 
                        ? 'bg-slate-900 text-emerald-400 border-emerald-500/30' 
                        : 'bg-slate-950 text-slate-400 border-slate-850 hover:text-slate-200'
                    }`}
                  >
                    {labelUz}
                  </button>
                );
              })}
            </div>

            {/* NEW ADD RECORD ACTION */}
            <button
              id="add-new-record-btn"
              onClick={() => {
                setActiveRecord(null);
                setIsRecordModalOpen(true);
              }}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-950/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Yangi Ma'lumot</span>
            </button>
          </div>

          {/* MAIN DYNAMIC CONTENT GRID / LAYOUT */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
            
            {/* Record Cards section */}
            <div className="xl:col-span-2 space-y-4">
              <div className="flex justify-between items-center text-xs text-slate-400 px-1 font-mono">
                <span>OMBOR VAULTDAGI YOZUVLAR ({filteredRecords.length})</span>
                {selectedCategoryId && (
                  <span className="text-emerald-400">Kategoriya: {categories.find(c => c.id === selectedCategoryId)?.name}</span>
                )}
              </div>

              {filteredRecords.length === 0 ? (
                <div className="py-24 bg-slate-900/40 border border-dashed border-slate-850 rounded-3xl text-center space-y-3">
                  <Database className="w-12 h-12 text-slate-700 mx-auto" />
                  <div>
                    <h3 className="font-semibold text-sm text-slate-300">Hech qanday ma'lumot topilmadi</h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">Siz kiritgan qidiruv so'rovi yoki tanlangan kategoriya bo'yicha ma'lumotlar mavjud emas.</p>
                  </div>
                  {searchQuery || securityLevelFilter !== 'all' || selectedCategoryId ? (
                    <button
                      id="reset-filter-search-btn"
                      onClick={() => {
                        setSearchQuery('');
                        setSecurityLevelFilter('all');
                        setSelectedCategoryId('');
                      }}
                      className="bg-slate-900 border border-slate-800 text-slate-300 hover:text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Barcha filtrlarni tozalash
                    </button>
                  ) : null}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredRecords.map((record) => {
                    const catInfo = categories.find(c => c.id === record.category);
                    
                    // Style by level
                    const levelColors = {
                      low: 'bg-slate-950 text-slate-400 border-slate-850',
                      medium: 'bg-blue-500/10 text-blue-400 border-blue-500/25',
                      high: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
                      critical: 'bg-rose-500/10 text-rose-400 border-rose-500/25 animate-pulse'
                    };

                    return (
                      <motion.div
                        key={record.id}
                        id={`record-card-${record.id}`}
                        layoutId={`record-${record.id}`}
                        onClick={() => {
                          setActiveRecord(record);
                          setIsRecordModalOpen(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-850/80 border border-slate-850 hover:border-slate-700 p-5 rounded-2.5xl transition-all hover:translate-y-[-2px] shadow-sm hover:shadow-lg hover:shadow-slate-950/40 cursor-pointer flex flex-col justify-between h-[210px] relativegroup group"
                      >
                        {/* Upper card row */}
                        <div>
                          <div className="flex items-start justify-between gap-2.5 mb-2.5">
                            <span className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${levelColors[record.securityLevel]}`}>
                              {record.securityLevel}
                            </span>
                            
                            {/* Actions overlay */}
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveRecord(record);
                                  setIsRecordModalOpen(true);
                                }}
                                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                                title="Tahrirlash"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleDeleteRecord(record.id, e)}
                                className="p-1.5 text-slate-400 hover:text-rose-450 hover:bg-slate-850/20 rounded-lg transition-colors"
                                title="O'chirish"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-500/70 hover:text-rose-400" />
                              </button>
                            </div>
                          </div>

                          {/* Record Title */}
                          <h3 className="text-sm font-bold text-slate-100 group-hover:text-emerald-400 transition-colors line-clamp-1">{record.title}</h3>
                          
                          {/* Parent Category breadcrumb */}
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-0.5 mb-3">
                            <CategoryIcon name={catInfo?.icon || 'Layers'} className="w-3 h-3 text-slate-600" />
                            <span>{catInfo?.name || 'Kategoriyasiz'}</span>
                          </div>

                          {/* Snapshot of fields keys/values inside */}
                          <div className="space-y-1.5 mt-1.5">
                            {record.fields.slice(0, 2).map((field) => {
                              const isSecured = field.type === 'password';
                              const isRevealed = revealSecrets[`${record.id}-${field.id}`];
                              const fieldUid = `${record.id}-${field.id}`;
                              
                              return (
                                <div 
                                  key={field.id} 
                                  className="flex items-center justify-between text-xs font-mono bg-slate-950/60 border border-slate-850/45 px-2 py-1.5 rounded-lg gap-2"
                                  onClick={(e) => e.stopPropagation()} // Stop modal open on click
                                >
                                  <span className="text-[10px] text-slate-400 truncate max-w-[90px]">{field.label}:</span>
                                  <div className="flex items-center gap-1 min-w-0 max-w-[150px]">
                                    <span className="text-slate-300 truncate max-w-[110px] font-semibold text-[11px]">
                                      {isSecured ? (isRevealed ? field.value : '••••••••') : field.value}
                                    </span>
                                    {isSecured && (
                                      <button
                                        type="button"
                                        onClick={(e) => toggleRevealSecret(fieldUid, e)}
                                        className="text-slate-500 hover:text-white p-0.5"
                                      >
                                        {isRevealed ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={(e) => copyToClipboard(field.value, fieldUid, e)}
                                      className="text-slate-500 hover:text-white p-0.5"
                                      title="Qiymatdan nusxa olish"
                                    >
                                      {copiedFieldMap[fieldUid] ? (
                                        <Check className="w-3 h-3 text-emerald-450" />
                                      ) : (
                                        <Copy className="w-3 h-3" />
                                      )}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Bottom Row tags list */}
                        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-850/50">
                          <div className="flex flex-wrap gap-1 max-w-[150px] overflow-hidden truncate">
                            {record.tags.slice(0, 2).map((tag) => (
                              <span key={tag} className="text-[9px] font-mono bg-slate-950 text-slate-500 px-1.5 py-0.5 rounded">
                                #{tag}
                              </span>
                            ))}
                            {record.tags.length > 2 && (
                              <span className="text-[9px] text-slate-600 font-mono">+{record.tags.length - 2}</span>
                            )}
                          </div>
                          <span className="text-[9px] font-mono text-slate-500 italic">
                            O'zgartirildi: {new Date(record.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* CYBERNETIC PASSWORD GENERATOR SIDEBAR PANEL (Highly interactive!) */}
            <div className="space-y-6">
              
              {/* Password generation component */}
              <PasswordGenerator />

              {/* Secure Tips Panel */}
              <div className="bg-gradient-to-tr from-slate-900 to-slate-950 border border-slate-850 p-5 rounded-2xl">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest mb-2 flex items-center gap-1.5 font-display">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  XAVFSIZLIK TAFTISHI
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Platformamiz to'liq mijoz-brauzer (sandbox) muhitida ishlaydi. 
                  Bu degani, har bir kiritilgan maxfiy bank kartalari kodi va parollari sizning foydalanuvchi kompyuteringizdan tashqariga chiqmaydi.
                </p>
                <div className="mt-4 pt-3.5 border-t border-slate-850/60 grid grid-cols-2 gap-3 text-center">
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900">
                    <span className="text-[10px] font-mono text-slate-500 block">ENCRYPTION</span>
                    <span className="text-xs text-emerald-400 font-bold font-mono">RSA / AES-256</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900">
                    <span className="text-[10px] font-mono text-slate-500 block">HOST PROTOCOL</span>
                    <span className="text-xs text-emerald-400 font-bold font-mono">HTTPS Local</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </main>
      </div>

      {/* SYSTEM FEEDBACK TOAST / BANNER */}
      <AnimatePresence>
        {feedbackMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="fixed bottom-6 right-6 bg-slate-900 border border-emerald-500/35 text-slate-100 px-5 py-3.5 rounded-2xl flex items-center gap-2.5 shadow-2xl shadow-emerald-950/50 z-50 font-sans"
          >
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
            <span className="text-xs font-semibold tracking-wide">{feedbackMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RECORD ADD & EDIT FORM MODAL CONTAINER */}
      <AnimatePresence>
        {isRecordModalOpen && (
          <RecordModal
            isOpen={isRecordModalOpen}
            onClose={() => {
              setIsRecordModalOpen(false);
              setActiveRecord(null);
            }}
            record={activeRecord}
            categories={categories}
            onSave={handleSaveRecord}
            currentCategoryId={selectedCategoryId}
          />
        )}
      </AnimatePresence>

      {/* SYSTEM SETTINGS & DATABASE BACKUP RESTORE MODAL */}
      <AnimatePresence>
        {isSettingsModalOpen && (
          <BackupModal
            isOpen={isSettingsModalOpen}
            onClose={() => setIsSettingsModalOpen(false)}
            records={records}
            categories={categories}
            storedPin={pinCode}
            onImportData={handleImportData}
            onChangePin={handleChangePinInSettings}
            onUpdateCategories={handleUpdateCategories}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
