import React, { useState } from 'react';
import { 
  Check, Clock, AlertCircle, Phone, MessageSquare, 
  Receipt, Plus, Filter, Sparkles, ChevronRight, User, ArrowUpRight 
} from 'lucide-react';
import { translations } from '../data/translations';

export default function OrderManager({ 
  orders, 
  onUpdateOrderStatus, 
  onOpenBill, 
  onOpenVoiceModal, 
  lang
}) {
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const t = translations[lang] || translations.en;

  // Status mapping
  const statuses = [
    { key: 'received', label: lang === 'ta' ? 'பெறப்பட்டது' : 'Received' },
    { key: 'cutting', label: lang === 'ta' ? 'கட்டிங்' : 'Cutting' },
    { key: 'stitching', label: lang === 'ta' ? 'தையல்' : 'Stitching' },
    { key: 'ready', label: lang === 'ta' ? 'தயார்' : 'Ready' },
    { key: 'delivered', label: lang === 'ta' ? 'கொடுத்தவை' : 'Delivered' }
  ];

  const filteredOrders = orders.filter(order => {
    const matchesFilter = filterStatus === 'all' 
      ? true 
      : filterStatus === 'active' 
        ? order.status !== 'delivered' 
        : order.status === filterStatus;
    
    const matchesSearch = 
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.garmentName && order.garmentName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (order.customerPhone && order.customerPhone.includes(searchQuery));

    return matchesFilter && matchesSearch;
  });

  const getDeliveryStatus = (deliveryDateStr) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const delDate = new Date(deliveryDateStr);
    delDate.setHours(0, 0, 0, 0);
    const diffDays = Math.round((delDate - now) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { label: lang === 'ta' ? 'தாமதம் (Overdue)' : 'Overdue', color: 'bg-[#A0384B] text-white animate-pulse' };
    } else if (diffDays === 0) {
      return { label: lang === 'ta' ? 'இன்றே டெலிவரி' : 'Due Today', color: 'bg-[#A0384B] text-white' };
    } else if (diffDays === 1) {
      return { label: lang === 'ta' ? 'நாளை டெலிவரி' : 'Due Tomorrow', color: 'bg-[#C89447] text-[#2A1521] font-bold' };
    } else {
      return { label: `${diffDays} ${lang === 'ta' ? 'நாட்கள்' : 'days left'}`, color: 'bg-[#FAF6EE] text-[#2A1521] border border-[#E8DAC5]' };
    }
  };

  const sendWhatsAppReminder = (order) => {
    const text = lang === 'ta'
      ? `வணக்கம் ${order.customerName}! அம்மா தையலகத்திலிருந்து. உங்களுடைய ${order.garmentNameTamil || order.garmentName} தையல் முடிந்து தயாராக உள்ளது. பாக்கித் தொகை: ₹${order.balanceDue}. பெற்றுக்கொள்ளவும்.`
      : `Vanakkam ${order.customerName}! Your order (${order.garmentName}) is ready for pickup at ThaiyalPathivu. Pending balance: Rs. ${order.balanceDue}. Thank you!`;
    
    const phone = order.customerPhone ? `91${order.customerPhone.replace(/\D/g, '')}` : '';
    const url = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6">
      
      {/* Top Search & Status Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-[#FFFDF9] p-4 rounded-3xl border border-[#E8DAC5] shadow-xs">
        
        {/* Search */}
        <div className="relative flex-1">
          <input
            type="text"
            placeholder={lang === 'ta' ? 'பெயர், ஆர்டர் எண் அல்லது போன் எண் தேடுக...' : 'Search by customer name, order number, or phone...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FAF6EE] border border-[#E8DAC5] text-[#2A1521] rounded-2xl px-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#C89447]"
          />
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              filterStatus === 'all' ? 'bg-[#2A1521] text-white shadow-xs' : 'bg-[#FAF6EE] text-[#5A453A] hover:bg-[#F0E6D5]'
            }`}
          >
            {lang === 'ta' ? 'அனைத்தும்' : 'All'} ({orders.length})
          </button>
          <button
            onClick={() => setFilterStatus('active')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              filterStatus === 'active' ? 'bg-[#2A1521] text-white shadow-xs' : 'bg-[#FAF6EE] text-[#5A453A] hover:bg-[#F0E6D5]'
            }`}
          >
            {lang === 'ta' ? 'நடப்பில்' : 'In Progress'} ({orders.filter(o => o.status !== 'delivered').length})
          </button>
          <button
            onClick={() => setFilterStatus('ready')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              filterStatus === 'ready' ? 'bg-[#2E7D32] text-white shadow-xs' : 'bg-[#FAF6EE] text-[#5A453A] hover:bg-[#F0E6D5]'
            }`}
          >
            {lang === 'ta' ? 'தயாராக உள்ளவை' : 'Ready'} ({orders.filter(o => o.status === 'ready').length})
          </button>
          <button
            onClick={() => setFilterStatus('delivered')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              filterStatus === 'delivered' ? 'bg-[#785E50] text-white shadow-xs' : 'bg-[#FAF6EE] text-[#5A453A] hover:bg-[#F0E6D5]'
            }`}
          >
            {lang === 'ta' ? 'கொடுத்தவை' : 'Delivered'} ({orders.filter(o => o.status === 'delivered').length})
          </button>
        </div>

      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredOrders.map((order) => {
          const deliveryInfo = getDeliveryStatus(order.deliveryDate);
          const currentStatusObj = statuses.find(s => s.key === order.status) || statuses[0];

          return (
            <div 
              key={order.id}
              className="bg-[#FFFDF9] rounded-3xl p-5 border border-[#E8DAC5] transition-all duration-200 flex flex-col justify-between shadow-xs hover:shadow-md"
            >
              <div>
                {/* Top Row: Order Number & Delivery Pill */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-black bg-[#FAF6EE] text-[#2A1521] px-2.5 py-1 rounded-lg border border-[#E8DAC5]">
                    {order.orderNumber}
                  </span>
                  
                  <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${deliveryInfo.color}`}>
                    {deliveryInfo.label}
                  </span>
                </div>

                {/* Customer Name & Garment */}
                <div className="mb-3">
                  <h3 className="text-base font-extrabold text-[#2A1521] flex items-center justify-between">
                    <span>{order.customerName}</span>
                    {order.urgency === 'urgent' && (
                      <span className="text-[10px] bg-[#A0384B]/10 text-[#A0384B] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider border border-[#A0384B]/30">
                        {lang === 'ta' ? 'அவசரம்' : 'Urgent'}
                      </span>
                    )}
                  </h3>
                  <p className="text-xs font-bold text-[#C89447] mt-0.5">
                    {lang === 'ta' && order.garmentNameTamil ? order.garmentNameTamil : order.garmentName}
                  </p>
                  {order.notes && (
                    <p className="text-[11px] text-[#8C7A70] italic mt-1 line-clamp-2">
                      "{order.notes}"
                    </p>
                  )}
                </div>

                {/* Price & Balance Pill */}
                <div className="bg-[#FAF6EE] p-3 rounded-2xl border border-[#E8DAC5] mb-4 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-[#8C7A70] font-bold uppercase block">
                      {lang === 'ta' ? 'மொத்தம்' : 'Total Price'}
                    </span>
                    <span className="font-extrabold text-[#2A1521]">₹{order.stitchingPrice || order.totalPrice}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#8C7A70] font-bold uppercase block">
                      {lang === 'ta' ? 'முன்தொகை' : 'Advance'}
                    </span>
                    <span className="font-extrabold text-[#2E7D32]">₹{order.advancePaid}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#8C7A70] font-bold uppercase block">
                      {lang === 'ta' ? 'பாக்கி' : 'Balance Due'}
                    </span>
                    <span className={`font-black ${order.balanceDue > 0 ? 'text-[#A0384B]' : 'text-[#8C7A70]'}`}>
                      {order.balanceDue > 0 ? `₹${order.balanceDue}` : (lang === 'ta' ? 'முடிந்தது' : 'Paid')}
                    </span>
                  </div>
                </div>

                {/* Status Progression Workflow */}
                <div className="mb-4">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C7A70] mb-1.5 flex justify-between">
                    <span>{lang === 'ta' ? 'வேலை நிலை' : 'Current Stage'}</span>
                    <span className="font-black text-[#2A1521]">{currentStatusObj.label}</span>
                  </div>

                  <div className="grid grid-cols-5 gap-1 bg-[#FAF6EE] p-1 rounded-xl border border-[#E8DAC5]">
                    {statuses.map((s, idx) => {
                      const isActive = s.key === order.status;
                      const orderStatusIdx = statuses.findIndex(x => x.key === order.status);
                      const isPassed = idx <= orderStatusIdx;

                      return (
                        <button
                          key={s.key}
                          onClick={() => onUpdateOrderStatus(order.id, s.key)}
                          title={`Set status to ${s.label}`}
                          className={`py-1.5 rounded-lg text-[10px] font-black transition flex items-center justify-center cursor-pointer ${
                            isActive 
                              ? 'bg-[#2A1521] text-white shadow-xs' 
                              : isPassed 
                                ? 'bg-[#D4A359]/30 text-[#2A1521] hover:bg-[#D4A359]/50' 
                                : 'text-[#8C7A70] hover:bg-[#E8DAC5]'
                          }`}
                        >
                          {s.label.slice(0, 3)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bottom Actions: View Bill, WhatsApp */}
              <div className="pt-3 border-t border-[#E8DAC5] flex items-center justify-between gap-2">
                <button
                  onClick={() => onOpenBill(order)}
                  className="px-3 py-1.5 rounded-xl border border-[#D4A359]/60 text-[#2A1521] hover:bg-[#FAF6EE] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Receipt className="w-3.5 h-3.5 text-[#C89447]" />
                  <span>{t.generateBill}</span>
                </button>

                <button
                  onClick={() => sendWhatsAppReminder(order)}
                  className="px-3 py-1.5 rounded-xl bg-[#2E7D32]/10 hover:bg-[#2E7D32]/20 text-[#2E7D32] border border-[#2E7D32]/30 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                  title="Send WhatsApp update to customer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#2E7D32]" />
                  <span>{t.shareWhatsApp}</span>
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-16 bg-[#FFFDF9] rounded-3xl border border-[#E8DAC5] p-8">
          <Clock className="w-12 h-12 text-[#C89447] mx-auto mb-3" />
          <h4 className="text-base font-bold text-[#2A1521]">
            {lang === 'ta' ? 'ஆர்டர்கள் எதுவும் கிடைக்கவில்லை' : 'No orders found matching criteria'}
          </h4>
          <p className="text-xs text-[#8C7A70] mt-1 max-w-sm mx-auto">
            {lang === 'ta' ? 'குரல் பொத்தானைத் தட்டி புதிய ஆர்டரைச் சேர்க்கவும்' : 'Tap the voice assistant button above to speak and record a new stitching order'}
          </p>
          <button
            onClick={onOpenVoiceModal}
            className="mt-4 bg-[#2A1521] hover:bg-[#3D1E30] text-[#D4A359] border border-[#D4A359]/50 font-bold px-4 py-2 rounded-xl text-xs transition cursor-pointer"
          >
            {lang === 'ta' ? 'பேசி ஆர்டர் பதிவு செய்க' : 'Record Order via Voice'}
          </button>
        </div>
      )}

    </div>
  );
}
