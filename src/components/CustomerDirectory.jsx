import React, { useState } from 'react';
import { Phone, MessageSquare, Plus, User, BookOpen, Scissors, Search, MapPin, Check, Trash2 } from 'lucide-react';
import { translations } from '../data/translations';

export default function CustomerDirectory({ 
  customers, 
  onAddCustomer, 
  onDeleteCustomer,
  onSelectCustomerForMeasurements,
  lang 
}) {
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newCust, setNewCust] = useState({ name: '', nameTamil: '', phone: '', address: '', notes: '' });
  const t = translations[lang] || translations.en;

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.nameTamil && c.nameTamil.toLowerCase().includes(search.toLowerCase())) ||
    c.phone.includes(search)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newCust.name || !newCust.phone) return;
    onAddCustomer(newCust);
    setNewCust({ name: '', nameTamil: '', phone: '', address: '', notes: '' });
    setIsAdding(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Search & Add Customer Bar */}
      <div className="bg-[#FFFDF9] p-4 rounded-3xl border border-[#E8DAC5] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full">
          <input
            type="text"
            placeholder={lang === 'ta' ? 'வாடிக்கையாளர் பெயர் அல்லது போன் எண் தேட...' : 'Search customer by name or phone...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#FAF6EE] border border-[#E8DAC5] text-[#2A1521] rounded-2xl px-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#C89447]"
          />
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-[#2A1521] hover:bg-[#3D1E30] text-[#D4A359] border border-[#D4A359]/50 font-bold px-5 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-xs transition transform active:scale-95 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#D4A359]" />
          <span className="text-white">{lang === 'ta' ? 'புதிய வாடிக்கையாளர்' : 'Add Customer Profile'}</span>
        </button>
      </div>

      {/* Add Customer Form Modal / Card */}
      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-[#FFFDF9] p-6 rounded-3xl border-2 border-[#D4A359] shadow-md space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-[#E8DAC5] pb-3">
            <h3 className="text-base font-bold text-[#2A1521]">
              {lang === 'ta' ? 'புதிய வாடிக்கையாளர் விவரங்கள்' : 'Add New Customer Profile'}
            </h3>
            <span className="text-xs text-[#8C7A70]">
              {lang === 'ta' ? 'வாடிக்கையாளர் எண் & விவரங்களை சேமிக்கவும்' : 'Save customer details for future orders'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#2A1521] block mb-1">
                Name (English) *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Priya Murugan"
                value={newCust.name}
                onChange={(e) => setNewCust({ ...newCust, name: e.target.value })}
                className="w-full bg-[#FAF6EE] border border-[#E8DAC5] rounded-xl px-3 py-2 text-xs text-[#2A1521] focus:outline-none focus:ring-1 focus:ring-[#C89447]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2A1521] block mb-1">
                பெயர் (தமிழ்)
              </label>
              <input
                type="text"
                placeholder="எ.கா: பிரியா முருகன்"
                value={newCust.nameTamil}
                onChange={(e) => setNewCust({ ...newCust, nameTamil: e.target.value })}
                className="w-full bg-[#FAF6EE] border border-[#E8DAC5] rounded-xl px-3 py-2 text-xs text-[#2A1521] focus:outline-none focus:ring-1 focus:ring-[#C89447]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2A1521] block mb-1">
                Phone Number (10 digits) *
              </label>
              <input
                type="tel"
                required
                placeholder="9840123456"
                value={newCust.phone}
                onChange={(e) => setNewCust({ ...newCust, phone: e.target.value })}
                className="w-full bg-[#FAF6EE] border border-[#E8DAC5] rounded-xl px-3 py-2 text-xs text-[#2A1521] focus:outline-none focus:ring-1 focus:ring-[#C89447]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2A1521] block mb-1">
                Area / Address
              </label>
              <input
                type="text"
                placeholder="e.g., T. Nagar, Chennai"
                value={newCust.address}
                onChange={(e) => setNewCust({ ...newCust, address: e.target.value })}
                className="w-full bg-[#FAF6EE] border border-[#E8DAC5] rounded-xl px-3 py-2 text-xs text-[#2A1521] focus:outline-none focus:ring-1 focus:ring-[#C89447]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 rounded-xl border border-[#E8DAC5] text-[#2A1521] hover:bg-[#FAF6EE] text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#2A1521] hover:bg-[#3D1E30] text-[#D4A359] border border-[#D4A359]/50 rounded-xl text-xs font-bold shadow-xs cursor-pointer"
            >
              Save Customer
            </button>
          </div>
        </form>
      )}

      {/* Customer Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((c) => (
          <div 
            key={c.id}
            className="bg-[#FFFDF9] rounded-3xl p-5 border border-[#E8DAC5] shadow-xs hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F0E6D5] border border-[#D4A359]/40 flex items-center justify-center text-[#2A1521] font-black text-sm">
                  {c.name.charAt(0)}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onSelectCustomerForMeasurements(c)}
                    className="px-2.5 py-1 rounded-xl bg-[#FAF6EE] hover:bg-[#F0E6D5] text-[#2A1521] border border-[#E8DAC5] text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                    title="Open Measurement Book"
                  >
                    <BookOpen className="w-3 h-3 text-[#C89447]" />
                    <span>{lang === 'ta' ? 'அளவுகள்' : 'View Fit'}</span>
                  </button>
                  <button
                    onClick={() => {
                      const confirmMsg = lang === 'ta' 
                        ? `"${c.name}" வாடிக்கையாளர் விவரங்களை நிச்சயமாக நீக்க வேண்டுமா?` 
                        : `Are you sure you want to remove customer profile "${c.name}"?`;
                      if (window.confirm(confirmMsg)) {
                        onDeleteCustomer(c.id);
                      }
                    }}
                    className="w-7 h-7 rounded-xl bg-[#FAF6EE] hover:bg-rose-50 text-[#8C7A70] hover:text-[#A0384B] border border-[#E8DAC5] flex items-center justify-center transition cursor-pointer"
                    title={lang === 'ta' ? 'வாடிக்கையாளரை நீக்கு' : 'Remove Customer'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h4 className="text-base font-extrabold text-[#2A1521]">
                {c.name}
              </h4>
              {c.nameTamil && (
                <p className="text-xs font-bold text-[#785E50] font-['Anek_Tamil']">
                  {c.nameTamil}
                </p>
              )}

              <p className="text-xs text-[#8C7A70] flex items-center gap-1.5 mt-2">
                <Phone className="w-3 h-3 text-[#C89447]" />
                <span>{c.phone}</span>
              </p>

              {c.address && (
                <p className="text-xs text-[#8C7A70] flex items-center gap-1.5 mt-1">
                  <MapPin className="w-3 h-3 text-[#C89447]" />
                  <span>{c.address}</span>
                </p>
              )}
            </div>

            <div className="pt-4 mt-4 border-t border-[#E8DAC5] flex items-center justify-between">
              <a
                href={`tel:${c.phone}`}
                className="px-3 py-1.5 rounded-xl border border-[#D4A359]/50 text-[#2A1521] hover:bg-[#FAF6EE] text-xs font-bold flex items-center gap-1.5 transition"
              >
                <Phone className="w-3.5 h-3.5 text-[#C89447]" />
                <span>Call</span>
              </a>

              <a
                href={`https://api.whatsapp.com/send?phone=91${c.phone.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-xl bg-[#2E7D32]/10 hover:bg-[#2E7D32]/20 text-[#2E7D32] border border-[#2E7D32]/30 text-xs font-bold flex items-center gap-1.5 transition"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#2E7D32]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
