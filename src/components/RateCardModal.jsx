import React, { useState } from 'react';
import { Scissors, Plus, Check, Edit2, Sparkles, Tag, DollarSign, Search } from 'lucide-react';

export default function RateCardModal({ rates, onUpdateRate, onAddRate, lang }) {
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [newRate, setNewRate] = useState({ name: '', nameTamil: '', price: '', category: 'Blouse' });

  const categories = [
    { key: 'All', labelEn: 'All Stitching', labelTa: 'அனைத்தும்' },
    { key: 'Blouse', labelEn: 'Blouses', labelTa: 'பிளவுஸ்' },
    { key: 'Churidar', labelEn: 'Churidar & Salwar', labelTa: 'சுடிதார் & சல்வார்' },
    { key: 'Traditional', labelEn: 'Traditional & Gowns', labelTa: 'பாரம்பரிய ஆடைகள்' },
    { key: 'Sarees', labelEn: 'Sarees & Falls', labelTa: 'சேலை & பிகோ' },
    { key: 'Bottoms', labelEn: 'Bottoms & Inskirts', labelTa: 'உள்பாவாடை & பேண்ட்' },
    { key: 'MenKids', labelEn: 'Men & Uniforms', labelTa: 'ஆண்கள் & சீருடை' },
    { key: 'Alteration', labelEn: 'Alterations', labelTa: 'அல்ட்ரேஷன்' }
  ];

  const filteredRates = rates.filter(rate => {
    const matchesCat = activeCategory === 'All' || rate.category === activeCategory;
    const matchesSearch = 
      rate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (rate.nameTamil && rate.nameTamil.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (rate.category && rate.category.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const handleStartEdit = (rate) => {
    setEditingId(rate.id);
    setEditPrice(rate.price);
  };

  const handleSaveEdit = (id) => {
    onUpdateRate(id, Number(editPrice));
    setEditingId(null);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newRate.name || !newRate.price) return;
    onAddRate({
      id: `rate-${Date.now()}`,
      name: newRate.name,
      nameTamil: newRate.nameTamil || newRate.name,
      price: Number(newRate.price),
      category: newRate.category
    });
    setNewRate({ name: '', nameTamil: '', price: '', category: 'Blouse' });
    setIsAdding(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header bar */}
      <div className="bg-[#FFFDF9] p-5 rounded-3xl border border-[#E8DAC5] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#F0E6D5] border border-[#D4A359]/40 flex items-center justify-center text-[#2A1521]">
            <Scissors className="w-5 h-5 text-[#C89447] transform -rotate-45" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#2A1521]">
              {lang === 'ta' ? 'தையல் கூலி பட்டியல் (Stitching Rates)' : 'Stitching Rates & Pricing Catalogue'}
            </h2>
            <p className="text-xs text-[#8C7A70]">
              {lang === 'ta' 
                ? 'அனைத்து வகை ஆடைகளுக்கான தையல் கட்டண பட்டியல்' 
                : 'Comprehensive catalogue covering all women, men, traditional and alteration garments'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-[#2A1521] hover:bg-[#3D1E30] text-[#D4A359] border border-[#D4A359]/50 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-xs transition transform active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#D4A359]" />
          <span className="text-white">{lang === 'ta' ? 'புதிய சேவை சேர்' : 'Add Tailoring Service'}</span>
        </button>
      </div>

      {/* Category Tabs & Quick Search */}
      <div className="bg-[#FFFDF9] p-4 rounded-3xl border border-[#E8DAC5] shadow-xs space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#8C7A70] absolute left-3.5 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder={lang === 'ta' ? 'தையல் வகை தேட (எ.கா: அனார்கலி, காலர், லெஹெங்கா, ஜிப்...)' : 'Search stitching item (e.g. Anarkali, Collar, Pavadai, Zip, Lining...)'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FAF6EE] border border-[#E8DAC5] text-[#2A1521] rounded-2xl pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#C89447]"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {categories.map((cat) => {
            const count = cat.key === 'All' ? rates.length : rates.filter(r => r.category === cat.key).length;
            const isActive = activeCategory === cat.key;

            return (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  isActive 
                    ? 'bg-[#2A1521] text-white shadow-xs' 
                    : 'bg-[#FAF6EE] text-[#5A453A] hover:bg-[#F0E6D5]'
                }`}
              >
                <span>{lang === 'ta' ? cat.labelTa : cat.labelEn}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  isActive ? 'bg-[#C89447] text-[#2A1521]' : 'bg-[#E8DAC5] text-[#2A1521]'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Add New Rate Form */}
      {isAdding && (
        <form onSubmit={handleAddSubmit} className="bg-[#FFFDF9] p-5 rounded-3xl border-2 border-[#D4A359] shadow-md space-y-4 animate-in fade-in">
          <h3 className="text-sm font-bold text-[#2A1521]">
            {lang === 'ta' ? 'புதிய தையல் வேலை சேர்க்க' : 'Add New Tailoring Item'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-bold text-[#2A1521] block mb-1">Item Name (English) *</label>
              <input
                type="text"
                required
                placeholder="e.g. Princess Cut Blouse"
                value={newRate.name}
                onChange={(e) => setNewRate({ ...newRate, name: e.target.value })}
                className="w-full bg-[#FAF6EE] border border-[#E8DAC5] rounded-xl px-3 py-2 text-xs text-[#2A1521] focus:outline-none focus:ring-1 focus:ring-[#C89447]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#2A1521] block mb-1">பெயர் (தமிழ்)</label>
              <input
                type="text"
                placeholder="எ.கா: பிரின்சஸ் கட் பிளவுஸ்"
                value={newRate.nameTamil}
                onChange={(e) => setNewRate({ ...newRate, nameTamil: e.target.value })}
                className="w-full bg-[#FAF6EE] border border-[#E8DAC5] rounded-xl px-3 py-2 text-xs text-[#2A1521] focus:outline-none focus:ring-1 focus:ring-[#C89447]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#2A1521] block mb-1">Category</label>
              <select
                value={newRate.category}
                onChange={(e) => setNewRate({ ...newRate, category: e.target.value })}
                className="w-full bg-[#FAF6EE] border border-[#E8DAC5] rounded-xl px-3 py-2 text-xs text-[#2A1521] focus:outline-none focus:ring-1 focus:ring-[#C89447]"
              >
                <option value="Blouse">Blouse</option>
                <option value="Churidar">Churidar & Salwar</option>
                <option value="Traditional">Traditional & Gowns</option>
                <option value="Sarees">Sarees & Falls</option>
                <option value="Bottoms">Bottoms & Inskirts</option>
                <option value="MenKids">Men & Uniforms</option>
                <option value="Alteration">Alterations</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[#2A1521] block mb-1">Price (₹) *</label>
              <input
                type="number"
                required
                placeholder="650"
                value={newRate.price}
                onChange={(e) => setNewRate({ ...newRate, price: e.target.value })}
                className="w-full bg-[#FAF6EE] border border-[#E8DAC5] rounded-xl px-3 py-2 text-xs text-[#2A1521] focus:outline-none focus:ring-1 focus:ring-[#C89447]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3.5 py-1.5 rounded-xl border border-[#E8DAC5] text-xs font-bold text-[#2A1521] hover:bg-[#FAF6EE] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#2A1521] hover:bg-[#3D1E30] text-[#D4A359] border border-[#D4A359]/50 rounded-xl text-xs font-bold cursor-pointer"
            >
              Save Rate
            </button>
          </div>
        </form>
      )}

      {/* Rates Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRates.map((rate) => {
          const isEditing = editingId === rate.id;

          return (
            <div 
              key={rate.id}
              className="bg-[#FFFDF9] rounded-2xl p-4 border border-[#E8DAC5] shadow-xs hover:shadow-md transition flex items-center justify-between gap-3"
            >
              <div className="flex-1">
                <span className="text-[10px] font-bold text-[#C89447] uppercase tracking-wider block">
                  {rate.category || 'Tailoring'}
                </span>
                <h4 className="text-sm font-extrabold text-[#2A1521]">
                  {rate.name}
                </h4>
                {rate.nameTamil && (
                  <p className="text-xs font-bold text-[#785E50] font-['Anek_Tamil']">
                    {rate.nameTamil}
                  </p>
                )}
              </div>

              <div className="text-right shrink-0">
                {isEditing ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-[#2A1521]">₹</span>
                    <input
                      type="number"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="w-20 bg-[#FAF6EE] border border-[#D4A359] rounded-lg px-2 py-1 text-xs font-bold text-[#2A1521] text-right"
                      autoFocus
                    />
                    <button
                      onClick={() => handleSaveEdit(rate.id)}
                      className="w-7 h-7 rounded-lg bg-[#2E7D32] text-white flex items-center justify-center hover:bg-emerald-700 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-base font-black text-[#2A1521]">
                      ₹{rate.price}
                    </span>
                    <button
                      onClick={() => handleStartEdit(rate)}
                      className="w-7 h-7 rounded-lg bg-[#FAF6EE] hover:bg-[#F0E6D5] text-[#2A1521] border border-[#E8DAC5] flex items-center justify-center transition cursor-pointer"
                      title="Edit price"
                    >
                      <Edit2 className="w-3 h-3 text-[#C89447]" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredRates.length === 0 && (
        <div className="text-center py-12 bg-[#FFFDF9] rounded-3xl border border-[#E8DAC5] p-6 text-xs text-[#8C7A70]">
          No stitching items found for "{searchQuery}". You can add it using the button above.
        </div>
      )}

    </div>
  );
}
