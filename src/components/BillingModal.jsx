import React from 'react';
import { X, Printer, MessageSquare, Check, DollarSign, Calendar, Scissors, Phone } from 'lucide-react';

export default function BillingModal({ order, onClose, lang }) {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const text = `*THAIYALPATHIVU - STITCHING BILL*\nOrder #: ${order.orderNumber}\nCustomer: ${order.customerName}\nItem: ${order.garmentName}\nTotal Amount: Rs. ${order.stitchingPrice}\nAdvance Paid: Rs. ${order.advancePaid}\n*Balance Due: Rs. ${order.balanceDue}*\nDelivery Date: ${order.deliveryDate}\nThank you!`;
    const phone = order.customerPhone ? `91${order.customerPhone.replace(/\D/g, '')}` : '';
    const url = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
      <div className="thaiyal-card bg-white max-w-md w-full overflow-hidden flex flex-col rounded-3xl border-3 border-[#2E0F16]">
        
        {/* Top Header */}
        <div className="bg-[#2E0F16] text-[#FFF8EE] px-5 py-3.5 flex items-center justify-between border-b-2 border-[#2E0F16]">
          <span className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 font-mono">
            <Scissors className="w-4 h-4 text-[#C8942A] transform -rotate-45" />
            STITCHING SHEET BILL
          </span>
          <button 
            onClick={onClose}
            className="w-7 h-7 bg-white/20 hover:bg-white/30 text-white rounded-lg flex items-center justify-center font-bold text-xs"
          >
            ✕
          </button>
        </div>

        {/* Printable Bill Area */}
        <div id="printable-bill" className="p-6 bg-[#FFFDF8] text-[#2E0F16] space-y-4 font-sans">
          
          {/* Logo & Shop Header */}
          <div className="text-center pb-3 border-b-2 border-dashed border-[#2E0F16]/30">
            <img 
              src="/thaiyalpathivu-logo.jpg" 
              alt="ThaiyalPathivu" 
              className="w-20 h-20 object-contain mx-auto mb-1"
            />
            <h2 className="text-2xl font-black font-brand tracking-tight text-[#2E0F16]">
              ThaiyalPathivu
            </h2>
            <p className="text-[11px] font-bold text-[#C8942A] uppercase tracking-wider">
              Tailoring Management & Stitching Invoice
            </p>
            <div className="mt-2 inline-block px-3 py-0.5 rounded-full bg-[#2E0F16] text-[#FFF8EE] font-mono text-xs font-bold">
              TOKEN: {order.orderNumber}
            </div>
          </div>

          {/* Customer & Date Info */}
          <div className="grid grid-cols-2 gap-2 text-xs thaiyal-card-sm bg-white p-3 rounded-xl border border-[#2E0F16]">
            <div>
              <span className="text-[#2E0F16]/60 font-bold uppercase text-[10px] block">Customer:</span>
              <span className="font-extrabold text-sm text-[#2E0F16]">{order.customerName}</span>
              <span className="block font-mono text-stone-600 mt-0.5">{order.customerPhone || "In-shop visit"}</span>
            </div>
            <div className="text-right">
              <span className="text-[#2E0F16]/60 font-bold uppercase text-[10px] block">Delivery Due:</span>
              <span className="font-extrabold text-sm text-[#C8942A]">{order.deliveryDate}</span>
              <span className="block text-[10px] text-stone-500 mt-0.5">Booked: {order.orderDate}</span>
            </div>
          </div>

          {/* Line items */}
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="border-b-2 border-[#2E0F16] text-[#2E0F16] font-extrabold uppercase text-[11px]">
                <th className="py-2 text-left">ITEM</th>
                <th className="py-2 text-center">QTY</th>
                <th className="py-2 text-right">TOTAL</th>
              </tr>
            </thead>
            <tbody className="divide-y border-b-2 border-[#2E0F16] divide-stone-200">
              <tr>
                <td className="py-2.5 font-bold">
                  {order.garmentName}
                  {order.notes && (
                    <span className="block text-[10px] text-stone-500 font-sans font-normal mt-0.5">
                      {order.notes}
                    </span>
                  )}
                </td>
                <td className="py-2.5 text-center font-bold">1</td>
                <td className="py-2.5 text-right font-black">₹{order.stitchingPrice}</td>
              </tr>
            </tbody>
          </table>

          {/* Financial Breakdown */}
          <div className="space-y-1.5 text-xs font-mono font-bold pt-1">
            <div className="flex justify-between">
              <span>SUBTOTAL:</span>
              <span>₹{order.stitchingPrice}</span>
            </div>
            <div className="flex justify-between text-emerald-800">
              <span>ADVANCE PAID:</span>
              <span>-₹{order.advancePaid}</span>
            </div>
            <div className="flex justify-between text-base font-black pt-2 border-t-2 border-[#2E0F16] text-[#2E0F16]">
              <span>BALANCE DUE:</span>
              <span className={order.balanceDue > 0 ? 'text-[#C8942A]' : 'text-emerald-800'}>
                {order.balanceDue > 0 ? `₹${order.balanceDue}` : 'PAID IN FULL'}
              </span>
            </div>
          </div>

          <div className="text-center text-[10px] font-bold text-[#2E0F16]/60 pt-2 border-t border-[#2E0F16]/10">
            UPI: GPay / PhonePe / Paytm Accepted • Thank you for choosing ThaiyalPathivu!
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#FAF4E8] border-t-2 border-[#2E0F16] flex gap-2">
          <button
            onClick={handlePrint}
            className="flex-1 thaiyal-btn bg-white text-[#2E0F16] py-2 text-xs rounded-xl"
          >
            <Printer className="w-4 h-4 mr-1.5" />
            Print Bill
          </button>
          <button
            onClick={handleShareWhatsApp}
            className="flex-1 thaiyal-btn bg-[#2E0F16] text-[#FFF8EE] py-2 text-xs rounded-xl flex items-center justify-center gap-1.5"
          >
            <MessageSquare className="w-4 h-4 text-[#C8942A]" />
            Send WhatsApp
          </button>
        </div>

      </div>
    </div>
  );
}
