import React, { useState, useEffect } from 'react';
import { X, Eye, EyeOff, Copy, Check, Plus, Trash2, Save, ShieldAlert, Tag, Layers, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DBRecord, DBCategory, DBField } from '../types';

interface RecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: DBRecord | null; // Null if we are creating a new record
  categories: DBCategory[];
  onSave: (record: DBRecord) => void;
  currentCategoryId?: string;
}

export default function RecordModal({ isOpen, onClose, record, categories, onSave, currentCategoryId }: RecordModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [securityLevel, setSecurityLevel] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [fields, setFields] = useState<DBField[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [visibleFields, setVisibleFields] = useState<Record<string, boolean>>({});
  const [copiedFieldId, setCopiedFieldId] = useState<string | null>(null);

  // Load existing record or prepare empty state
  useEffect(() => {
    if (record) {
      setTitle(record.title);
      setCategory(record.category);
      setSecurityLevel(record.securityLevel);
      setFields(record.fields.map(f => ({ ...f })));
      setTags([...record.tags]);
    } else {
      setTitle('');
      setCategory(currentCategoryId || categories[0]?.id || 'finance');
      setSecurityLevel('medium');
      setFields([
        { id: 'f_init_1', label: 'Xizmat nomi', type: 'text', value: '' },
        { id: 'f_init_2', label: 'Parol', type: 'password', value: '' }
      ]);
      setTags([]);
    }
    setTagInput('');
    setVisibleFields({});
    setCopiedFieldId(null);
  }, [record, isOpen, categories, currentCategoryId]);

  if (!isOpen) return null;

  // Fields manipulation
  const handleAddField = (type: 'text' | 'password' | 'url' | 'number' | 'text-area') => {
    const newField: DBField = {
      id: `f_dyn_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      label: 'Yangi Maydon',
      type,
      value: ''
    };
    setFields([...fields, newField]);
  };

  const handleUpdateField = (id: string, key: 'label' | 'value', val: string) => {
    setFields(fields.map(f => f.id === id ? { ...f, [key]: val } : f));
  };

  const handleDeleteField = (id: string) => {
    setFields(fields.filter(f => f.id !== id));
  };

  const toggleFieldVisibility = (id: string) => {
    setVisibleFields(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyField = (id: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedFieldId(id);
    setTimeout(() => setCopiedFieldId(null), 2000);
  };

  // Tags manipulation
  const handleAddTag = () => {
    const trimmed = tagInput.trim().toLowerCase();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  // Save changes
  const handleSave = () => {
    if (!title.trim()) {
      alert('Iltimos, ma\'lumot sarlavhasini kiriting!');
      return;
    }

    const savedRecord: DBRecord = {
      id: record ? record.id : `rec_${Date.now()}`,
      title: title.trim(),
      category,
      securityLevel,
      fields,
      tags,
      updatedAt: new Date().toISOString()
    };

    onSave(savedRecord);
    onClose();
  };

  return (
    <div id="record-management-modal" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl relative"
      >
        {/* Header */}
        <div className="border-b border-slate-800 px-6 py-4 flex items-center justify-between bg-slate-900/50">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-semibold bg-emerald-950/40 px-2.5 py-1 rounded border border-emerald-900/30">
              {record ? 'Tahlil & Tahrir' : 'Yangi Ma\'lumot Qo\'shish'}
            </span>
            <h2 className="text-lg font-bold text-white mt-1.5 leading-none">
              {record ? record.title : 'Yangi kiritish shakli'}
            </h2>
          </div>
          <button
            id="close-modal-btn"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Section 1: Meta information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Title */}
            <div className="md:col-span-1">
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Ma'lumot Sarlavhasi</label>
              <input
                id="record-title-input"
                type="text"
                placeholder="Örn: Milliy Bank Karta"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 px-3.5 py-2.5 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-600 font-medium transition"
              />
            </div>

            {/* Category Select */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Kategoriya</label>
              <select
                id="record-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 px-3.5 py-2.5 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-600 transition"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Security Level Tag */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Himoyalanganlik Darajasi</label>
              <select
                id="record-security-select"
                value={securityLevel}
                onChange={(e) => setSecurityLevel(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-850 px-3.5 py-2.5 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-600 transition"
              >
                <option value="low">Past (Low Code)</option>
                <option value="medium">O'rtacha</option>
                <option value="high">Yuqori xavfsizlik</option>
                <option value="critical">Mutloq maxfiy (Critical)</option>
              </select>
            </div>
          </div>

          {/* Section 2: Dynamic Custom Fields */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-850/60 pb-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-emerald-400" />
                Ma'lumotlar Maydonlari (Attributes)
              </span>
              
              {/* Field Adder Quick Drops */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Matn', type: 'text' as const },
                  { label: 'Parol', type: 'password' as const },
                  { label: 'Raqam', type: 'number' as const },
                  { label: 'Havola', type: 'url' as const },
                  { label: 'Izoh matn', type: 'text-area' as const }
                ].map((btn) => (
                  <button
                    key={btn.label}
                    onClick={() => handleAddField(btn.type)}
                    className="text-[10px] bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-850 px-2 py-1 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3 text-emerald-500" /> {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {fields.length === 0 ? (
              <div className="py-8 bg-slate-950/30 rounded-2xl border border-dashed border-slate-850 text-center">
                <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-medium">Ushbu hujjatda hech qanday maydonlar kiritilmagan.</p>
                <p className="text-[10px] text-slate-500 mt-1">Siz yuqoridagi maydon turlaridan birini tanlab yangisizlarni shakllantirishingiz mumkin.</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {fields.map((field, idx) => {
                  const isSecured = field.type === 'password';
                  const isVisible = visibleFields[field.id];
                  const hasValue = field.value.length > 0;

                  return (
                    <div
                      key={field.id}
                      className="group bg-slate-950 border border-slate-850/80 p-3.5 rounded-2xl flex flex-col md:flex-row gap-3.5 md:items-center relative hover:border-slate-800 transition"
                    >
                      {/* Drag / Index visual */}
                      <span className="hidden md:flex text-[11px] font-mono text-slate-500 w-5">
                        #{idx + 1}
                      </span>

                      {/* Field Key/Label Name */}
                      <div className="w-full md:w-1/4">
                        <input
                          type="text"
                          value={field.label}
                          onChange={(e) => handleUpdateField(field.id, 'label', e.target.value)}
                          placeholder="Nom (e.g. Parol)"
                          className="w-full bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-slate-300 text-xs font-semibold focus:outline-none focus:border-slate-700"
                        />
                      </div>

                      {/* Field Value Input */}
                      <div className="flex-1 relative min-w-0">
                        {field.type === 'text-area' ? (
                          <textarea
                            value={field.value}
                            onChange={(e) => handleUpdateField(field.id, 'value', e.target.value)}
                            placeholder="Tafsilotlar..."
                            rows={2}
                            className="w-full bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-slate-300 text-xs font-mono focus:outline-none focus:border-slate-700 resize-none min-h-[50px]"
                          />
                        ) : (
                          <input
                            type={isSecured ? (isVisible ? 'text' : 'password') : field.type === 'url' ? 'text' : field.type}
                            value={field.value}
                            onChange={(e) => handleUpdateField(field.id, 'value', e.target.value)}
                            placeholder={isSecured ? '••••••••' : 'Qiymat...'}
                            className="w-full bg-slate-900 border border-slate-800 px-3 py-1.5 pr-20 rounded-xl text-slate-300 text-xs font-mono focus:outline-none focus:border-slate-700 min-w-0"
                          />
                        )}

                        {/* Fast Actions overlay for values */}
                        {field.type !== 'text-area' && (
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                            {isSecured && (
                              <button
                                type="button"
                                onClick={() => toggleFieldVisibility(field.id)}
                                className="p-1 text-slate-400 hover:text-white"
                                title={isVisible ? 'Yashirish' : 'Ko\'rsatish'}
                              >
                                {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleCopyField(field.id, field.value)}
                              disabled={!hasValue}
                              className={`p-1 rounded ${
                                !hasValue ? 'opacity-20 cursor-not-allowed' : 'text-slate-400 hover:text-white'
                              }`}
                              title="Nusxa olish"
                            >
                              {copiedFieldId === field.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Delete Attribute Row */}
                      <button
                        type="button"
                        onClick={() => handleDeleteField(field.id)}
                        className="p-1 px-2.5 text-slate-500 hover:text-rose-400 bg-slate-900/50 hover:bg-rose-950/20 rounded-xl border border-slate-850/80 hover:border-rose-900/40 transition flex items-center justify-center cursor-pointer text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="md:hidden ml-1 font-medium">O'chirish</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 3: Tags Builder */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-emerald-400" />
              Tezkor Qidiruv Teglari (Tags)
            </span>
            
            <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl">
              {/* Tag creation Input */}
              <div className="flex gap-2 mb-3 max-w-sm">
                <input
                  id="tag-creation-input"
                  type="text"
                  placeholder="Tag nomi (Örn: card)"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                  className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-slate-300 text-xs focus:outline-none focus:border-emerald-600 flex-1"
                />
                <button
                  id="add-tag-btn"
                  type="button"
                  onClick={handleAddTag}
                  className="bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Qo'shish
                </button>
              </div>

              {/* Tag List */}
              <div className="flex flex-wrap gap-1.5">
                {tags.length === 0 ? (
                  <span className="text-slate-500 text-[11px] italic font-mono">Teglar belgilanmagan. (Qidiruv tizimi uchun foydalidir)</span>
                ) : (
                  tags.map(tag => (
                    <span
                      key={tag}
                      className="bg-slate-900 text-slate-300 text-xs px-2.5 py-1 rounded-lg border border-slate-800 flex items-center gap-1 font-mono hover:border-rose-900/60 hover:text-rose-400 transition cursor-pointer group"
                      onClick={() => handleRemoveTag(tag)}
                    >
                      #{tag}
                      <X className="w-2.5 h-2.5 text-slate-500 group-hover:text-rose-400 ml-0.5" />
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="border-t border-slate-800 px-6 py-4 flex items-center justify-between bg-slate-950">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-500 font-mono">
            <Clock className="w-3.5 h-3.5 text-slate-600" />
            Oxirgi tahrir: {record ? new Date(record.updatedAt).toLocaleTimeString() : 'Hozir'}
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <button
              id="cancel-modal-btn"
              type="button"
              onClick={onClose}
              className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-850 px-4 py-2 rounded-xl text-xs font-semibold w-1/2 sm:w-auto transition cursor-pointer"
            >
              Bekor Qilish
            </button>
            <button
              id="save-modal-btn"
              type="button"
              onClick={handleSave}
              className="bg-gradient-to-r from-emerald-605 via-emerald-600 to-emerald-500 hover:opacity-90 text-white px-5 py-2 rounded-xl text-xs font-semibold min-w-[110px] w-1/2 sm:w-auto flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/20 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Saqlash
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
