import React, { useState, useRef } from 'react';
import { X, Download, Upload, ShieldCheck, ShieldAlert, KeyRound, Check, RefreshCw, Trash2, Plus, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DBRecord, DBCategory } from '../types';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: DBRecord[];
  categories: DBCategory[];
  storedPin: string;
  onImportData: (records: DBRecord[], categories: DBCategory[]) => void;
  onChangePin: (newPin: string) => void;
  onUpdateCategories: (categories: DBCategory[]) => void;
}

export default function BackupModal({
  isOpen,
  onClose,
  records,
  categories,
  storedPin,
  onImportData,
  onChangePin,
  onUpdateCategories
}: BackupModalProps) {
  const [activeTab, setActiveTab] = useState<'backup' | 'pin' | 'categories'>('backup');
  
  // Backups states
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // PIN settings states
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinSuccess, setPinSuccess] = useState('');

  // Category addition states
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState('Layers');
  const [catDesc, setCatDesc] = useState('');
  const [catError, setCatError] = useState('');

  if (!isOpen) return null;

  // Handle DB JSON Export
  const handleExport = () => {
    const backupPayload = {
      version: 'vault_v2',
      exportedAt: new Date().toISOString(),
      recordsCount: records.length,
      categoriesCount: categories.length,
      data: {
        records,
        categories
      }
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Xavfsiz_Ombor_Zaxira_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Handle DB JSON Import File change
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = () => {
      try {
        const json = JSON.parse(fileReader.result as string);
        
        // Basic signature check
        if (!json.version || !json.data || !Array.isArray(json.data.records) || !Array.isArray(json.data.categories)) {
          setImportError('Mos kelmaydigan zaxira fayl formati! Fayl xavfsizlik ombori zaxirasi ekanligini tekshiring.');
          return;
        }

        onImportData(json.data.records, json.data.categories);
        setImportSuccess(`Zaxira muvaffaqiyatli tiklandi! ${json.data.records.length} ta yozuv va ${json.data.categories.length} ta kategoriya yuklandi.`);
        setImportError('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        setTimeout(() => setImportSuccess(''), 5000);
      } catch (err) {
        setImportError('Faylni tekshirishda xatolik yuz berdi. JSON formati buzilgan.');
      }
    };
    fileReader.readAsText(file);
  };

  // Drag and Drop files
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = () => {
      try {
        const json = JSON.parse(fileReader.result as string);
        if (!json.version || !json.data || !Array.isArray(json.data.records) || !Array.isArray(json.data.categories)) {
          setImportError('Xato! Foydasiz zaxira fayl formati.');
          return;
        }
        onImportData(json.data.records, json.data.categories);
        setImportSuccess(`Muvaffaqiyatli! ${json.data.records.length} ta yozuv tiklandi.`);
        setImportError('');
        setTimeout(() => setImportSuccess(''), 5000);
      } catch (err) {
        setImportError('Buzilgan yoki noto\'g\'ri fayl kiritildi.');
      }
    };
    fileReader.readAsText(file);
  };

  // Change PIN
  const handlePinChange = () => {
    if (oldPin !== storedPin) {
      setPinError('Eski PIN kod noto\'g\'ri kiritildi!');
      return;
    }
    if (newPin.length < 4) {
      setPinError('Yangi PIN kod kamida 4 xonali bo\'lishi shart.');
      return;
    }
    if (newPin !== confirmNewPin) {
      setPinError('Yangi PIN kod tasdig\'iga mos kelmadi!');
      return;
    }

    onChangePin(newPin);
    setPinSuccess('PIN kod muvaffaqiyatli o\'zgartirildi!');
    setPinError('');
    setOldPin('');
    setNewPin('');
    setConfirmNewPin('');
    setTimeout(() => setPinSuccess(''), 4000);
  };

  // Create Custom Category
  const handleAddCategory = () => {
    if (!catName.trim()) {
      setCatError('Kategoriya nomini kiriting!');
      return;
    }
    const catId = catName.trim().toLowerCase().replace(/\s+/g, '_');
    if (categories.some(c => c.id === catId)) {
      setCatError('Ushbu nomdagi kategoriya allaqachon mavjud.');
      return;
    }

    const newCategory: DBCategory = {
      id: catId,
      name: catName.trim(),
      icon: catIcon,
      color: 'slate',
      description: catDesc.trim() || 'Foydalanuvchi tomonidan yaratilgan ma\'lumotlar'
    };

    onUpdateCategories([...categories, newCategory]);
    setCatName('');
    setCatDesc('');
    setCatError('');
  };

  // Delete category
  const handleDeleteCategory = (idToDel: string) => {
    if (categories.length <= 1) {
      alert('Kamida bitta kategoriya qolishi shart!');
      return;
    }
    if (confirm('Ushbu ma\'lumotlar turini o\'chirishni tasdiqlaysizmi? (Unga bog\'liq ma\'lumotlar jadvallari "Barcha barchasi" ro\'yxatida qoladi)')) {
      onUpdateCategories(categories.filter(c => c.id !== idToDel));
    }
  };

  return (
    <div id="settings-backup-tools-modal" className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-md font-bold text-white tracking-tight">Xavfsiz Tizim Sozlamalari & Uskunalar</h2>
            <p className="text-xs text-slate-400">Database zaxiralari va parollarni boshqarish</p>
          </div>
          <button
            id="close-settings-modal-btn"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-xl transition cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-855 bg-slate-950 px-4 pt-1">
          {[
            { id: 'backup', label: 'Zaxira (Backup)' },
            { id: 'pin', label: 'PIN Kodni o\'zgartirish' },
            { id: 'categories', label: 'Kategoriyalar' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 text-xs font-semibold tracking-wide border-b-2 transition cursor-pointer ${
                activeTab === tab.id
                  ? 'border-emerald-500 text-emerald-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal content body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: Backup */}
          {activeTab === 'backup' && (
            <div className="space-y-5">
              {/* Info note */}
              <div className="p-3.5 bg-slate-950/60 border border-slate-850 rounded-2xl flex gap-3 text-xs text-slate-400">
                <Info className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                <div>
                  <b className="text-slate-300">Zaxira tushunchasi:</b> Barcha ma'lumotlarni o'zingizda saqlashingiz mumkin. Brauzeringiz tarixi tozalab yuborilsa ham, o'zingiz yuklab olgan zaxira fayl orqali barchasini sekundlarda tiklaysiz.
                </div>
              </div>

              {/* Action grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Export Column */}
                <div className="bg-slate-950 border border-slate-850 p-4.5 rounded-2xl flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200 mb-1">Ma'lumotlarni Yuklash (Export)</h3>
                    <p className="text-[11px] text-slate-500 leading-normal mb-4">Mavjud barcha ({records.length} ta) maxfiy kartalar va kategoriyalarni fayl ko'rinishida saqlang.</p>
                  </div>
                  <button
                    id="export-db-btn"
                    onClick={handleExport}
                    className="w-full bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/20 py-2.5 rounded-xl text-xs font-semibold tracking-wide flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Zaxira Faylini Yuklash
                  </button>
                </div>

                {/* Import Column */}
                <div className="bg-slate-950 border border-slate-850 p-4.5 rounded-2xl flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200 mb-1">Zaxiradan Joylash (Import)</h3>
                    <p className="text-[11px] text-slate-500 leading-normal mb-4">Oldin yuklab olingan .json formatdagi zaxira faylini joylashtiring.</p>
                  </div>
                  
                  {/* File reader input trigger */}
                  <label className="w-full bg-slate-900 border border-slate-800 border-dashed py-2 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-slate-300 hover:border-slate-600 transition cursor-pointer">
                    <Upload className="w-4 h-4 text-emerald-400" />
                    Faylni tanlash
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Drag and drop playground */}
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="w-full py-8 border-2 border-dashed border-slate-850 hover:border-emerald-500/40 rounded-2xl bg-slate-950/20 text-center transition flex flex-col items-center justify-center cursor-pointer"
              >
                <Upload className="w-7 h-7 text-slate-600 mb-2" />
                <span className="text-xs font-semibold text-slate-400">Yoki zaxira faylini shu yerga tashlang</span>
                <span className="text-[10px] text-slate-500 mt-1">Faqatgina to'g'ri shakllangan .json fayllar qo'llab-quvvatlanadi</span>
              </div>

              {/* Status messages */}
              <AnimatePresence mode="wait">
                {importError && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2 font-medium"
                  >
                    <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                    {importError}
                  </motion.div>
                )}
                {importSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-emerald-500/15 border border-emerald-500/20 rounded-xl text-xs text-emerald-450 flex items-center gap-2 font-medium"
                  >
                    <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                    {importSuccess}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* TAB 2: Change PIN */}
          {activeTab === 'pin' && (
            <div className="space-y-4 max-w-sm mx-auto">
              <h3 className="text-xs font-bold text-slate-200 tracking-wider flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-emerald-450" />
                Tizim Kirish PIN Kodini Yangilash
              </h3>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Mavjud eski PIN kod</label>
                  <input
                    id="prev-pin-input"
                    type="password"
                    maxLength={6}
                    placeholder="••••••"
                    value={oldPin}
                    onChange={(e) => setOldPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-slate-350 text-xs font-mono text-center tracking-wider focus:outline-none focus:border-slate-750"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Yangi 4-6 xonali PIN kod</label>
                  <input
                    id="new-pin-input"
                    type="password"
                    maxLength={6}
                    placeholder="••••••"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-slate-350 text-xs font-mono text-center tracking-wider focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Yangi PIN kodni tasdiqlang</label>
                  <input
                    id="confirm-new-pin-input"
                    type="password"
                    maxLength={6}
                    placeholder="••••••"
                    value={confirmNewPin}
                    onChange={(e) => setConfirmNewPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-slate-350 text-xs font-mono text-center tracking-wider focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              {pinError && <p className="text-xs text-rose-400 font-medium">{pinError}</p>}
              {pinSuccess && <p className="text-xs text-emerald-400 font-medium">{pinSuccess}</p>}

              <button
                id="update-pin-submit"
                onClick={handlePinChange}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs py-2.5 rounded-xl transition shadow-lg shadow-emerald-950/20 cursor-pointer"
              >
                PIN Kodni Saqlash
              </button>
            </div>
          )}

          {/* TAB 3: Categories Configuration */}
          {activeTab === 'categories' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-1">
                <span className="text-xs font-bold text-slate-200">Maxsus Ma'lumot turlari (Categories)</span>
                <span className="text-[10px] font-mono text-slate-500">{categories.length} ta faol</span>
              </div>

              {/* Dynamic Add Row */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-3">
                <span className="text-[10px] font-mono text-slate-400 font-bold block">YANGI KATEGORIYA QO'SHISH</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <input
                      id="new-cat-name-input"
                      type="text"
                      placeholder="Nomi (e.g., Kripto hamyonlar)"
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-slate-300 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <select
                      id="new-cat-icon-select"
                      value={catIcon}
                      onChange={(e) => setCatIcon(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-slate-300 text-xs"
                    >
                      <option value="Layers">Standart shakl (Layers)</option>
                      <option value="CreditCard">Bank karta (CreditCard)</option>
                      <option value="User">Shaxsiy ID (User)</option>
                      <option value="KeyRound">Kirish parollari (KeyRound)</option>
                      <option value="Terminal">Serverlar (Terminal)</option>
                      <option value="ShieldAlert">Maxfiy eslatma (ShieldAlert)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <input
                    id="new-cat-desc-input"
                    type="text"
                    placeholder="Qisqacha ta'rifi"
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-slate-300 text-xs"
                  />
                </div>
                {catError && <p className="text-[11px] text-rose-400 font-medium">{catError}</p>}
                <button
                  id="submit-new-category-btn"
                  onClick={handleAddCategory}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs px-4 py-2 rounded-xl transition cursor-pointer"
                >
                  Kategoriya yaratish
                </button>
              </div>

              {/* Categories list */}
              <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
                {categories.map((cat) => (
                  <div key={cat.id} className="bg-slate-950 px-3.5 py-2.5 rounded-xl border border-slate-850 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-emerald-400 font-semibold">{cat.name}</span>
                      <span className="text-[10px] text-slate-500 truncate max-w-[200px]">{cat.description}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="text-slate-500 hover:text-rose-450 p-1 rounded-lg hover:bg-slate-900 transition-colors cursor-pointer"
                      title="Kategoriyani o'chirish"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500/80" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800 px-6 py-4 flex justify-end bg-slate-950">
          <button
            id="close-settings-modal-footer-btn"
            onClick={onClose}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-xl text-xs font-semibold tracking-wide shadow-lg shadow-emerald-950/20 transition cursor-pointer"
          >
            Yopish
          </button>
        </div>
      </motion.div>
    </div>
  );
}
