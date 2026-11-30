import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import BentoOverview from './components/BentoOverview';
import OrderManager from './components/OrderManager';
import MeasurementBook from './components/MeasurementBook';
import CustomerDirectory from './components/CustomerDirectory';
import RateCardModal from './components/RateCardModal';
import VoiceAssistantModal from './components/VoiceAssistantModal';
import BillingModal from './components/BillingModal';

import { 
  initialCustomers, 
  initialOrders, 
  initialMeasurements, 
  initialRates 
} from './data/mockData';

import { Mic, Sparkles, Scissors, Clock } from 'lucide-react';

export default function App() {
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('overview');
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [activeBillOrder, setActiveBillOrder] = useState(null);

  // Load state from localStorage or initialize with rich realistic mock data
  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem('thaiyalpathivu_customers');
    return saved ? JSON.parse(saved) : initialCustomers;
  });

  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('thaiyalpathivu_orders');
    return saved ? JSON.parse(saved) : initialOrders;
  });

  const [measurements, setMeasurements] = useState(() => {
    const saved = localStorage.getItem('thaiyalpathivu_measurements');
    return saved ? JSON.parse(saved) : initialMeasurements;
  });

  const [rates, setRates] = useState(() => {
    const saved = localStorage.getItem('thaiyalpathivu_rates');
    if (!saved) return initialRates;
    try {
      const parsed = JSON.parse(saved);
      return parsed.length < 20 ? initialRates : parsed;
    } catch (e) {
      return initialRates;
    }
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('thaiyalpathivu_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('thaiyalpathivu_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('thaiyalpathivu_measurements', JSON.stringify(measurements));
  }, [measurements]);

  useEffect(() => {
    localStorage.setItem('thaiyalpathivu_rates', JSON.stringify(rates));
  }, [rates]);

  // Compute live shop metrics
  const activeOrders = orders.filter(o => o.status !== 'delivered');
  const readyOrders = orders.filter(o => o.status === 'ready');
  const totalPendingDue = orders
    .filter(o => o.status !== 'delivered')
    .reduce((acc, o) => acc + (Number(o.balanceDue) || 0), 0);
  const totalAdvanceCollected = orders
    .reduce((acc, o) => acc + (Number(o.advancePaid) || 0), 0);

  const stats = {
    activeOrders: activeOrders.length,
    readyCount: readyOrders.length,
    totalPendingDue,
    totalAdvanceCollected
  };

  // Order Handlers
  const handleSaveOrder = (newOrder) => {
    const nextNum = 100 + orders.length + 1;
    const orderObj = {
      ...newOrder,
      id: `ord-${Date.now()}`,
      orderNumber: `TH-${nextNum}`,
      orderDate: new Date().toISOString().split('T')[0]
    };
    setOrders([orderObj, ...orders]);
  };

  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  const handleAddCustomer = (cust) => {
    const newCust = {
      id: cust.id || `cust-${Date.now()}`,
      name: cust.name,
      nameTamil: cust.nameTamil || cust.name,
      phone: cust.phone || "9840123456",
      address: cust.address || "Local",
      notes: cust.notes || "",
      createdAt: new Date().toISOString()
    };
    setCustomers([newCust, ...customers]);
  };

  const handleDeleteCustomer = (customerId) => {
    setCustomers(customers.filter(c => c.id !== customerId));
  };

  const handleSaveMeasurements = (data) => {
    const existingIndex = measurements.findIndex(
      m => m.customerId === data.customerId && m.garmentType === data.garmentType
    );
    if (existingIndex >= 0) {
      const updated = [...measurements];
      updated[existingIndex] = {
        ...updated[existingIndex],
        values: { ...updated[existingIndex].values, ...data.values },
        notes: data.notes || updated[existingIndex].notes,
        updatedAt: new Date().toISOString()
      };
      setMeasurements(updated);
    } else {
      const newMeas = {
        id: `meas-${Date.now()}`,
        ...data,
        updatedAt: new Date().toISOString()
      };
      setMeasurements([newMeas, ...measurements]);
    }
  };

  const handleUpdateRate = (id, newPrice) => {
    setRates(rates.map(r => r.id === id ? { ...r, price: newPrice } : r));
  };

  const handleAddRate = (newRate) => {
    setRates([...rates, newRate]);
  };

  return (
    <div className="min-h-screen bg-[#F4F0EC] text-[#252122] flex flex-col font-['Inter_Tight',sans-serif]">
      
      {/* Brand Header with Jamie Windell Floating Segmented Navigation */}
      <Header
        lang={lang}
        setLang={setLang}
        onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        stats={stats}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full space-y-6">
        
        {/* Bento Overview Home (Jamie Windell Style) */}
        {activeTab === 'overview' && (
          <BentoOverview
            orders={orders}
            measurements={measurements}
            customers={customers}
            rates={rates}
            stats={stats}
            lang={lang}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
            onOpenBill={(order) => setActiveBillOrder(order)}
            onSelectCustomerForMeasurements={(cust) => {
              setActiveTab('measurements');
            }}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {/* Tab Views */}
        {activeTab === 'orders' && (
          <OrderManager
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onOpenBill={(order) => setActiveBillOrder(order)}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
            lang={lang}
          />
        )}

        {activeTab === 'measurements' && (
          <MeasurementBook
            measurements={measurements}
            customers={customers}
            onSaveMeasurements={handleSaveMeasurements}
            lang={lang}
          />
        )}

        {activeTab === 'customers' && (
          <CustomerDirectory
            customers={customers}
            onAddCustomer={handleAddCustomer}
            onDeleteCustomer={handleDeleteCustomer}
            onSelectCustomerForMeasurements={(cust) => {
              setActiveTab('measurements');
            }}
            lang={lang}
          />
        )}

        {activeTab === 'rates' && (
          <RateCardModal
            rates={rates}
            onUpdateRate={handleUpdateRate}
            onAddRate={handleAddRate}
            lang={lang}
          />
        )}

      </main>

      {/* Jamie Windell Minimal Clean Footer */}
      <footer className="border-t border-[#E5DCD3] bg-[#FAF8F5]/80 py-5 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#78716C] font-medium gap-3">
          <div className="flex items-center gap-2.5">
            <img src="/thaiyalpathivu-logo.jpg" alt="Logo" className="w-5 h-5 rounded-md object-contain" />
            <span className="font-bold text-[#252122]">ThaiyalPathivu (தையல் பதிவு)</span>
            <span className="text-[#A8A29E]">•</span>
            <span>Wispr Flow Voice Tailoring Register</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Wispr Omnilingual Engine Active
            </span>
            <span className="text-[#A8A29E]">•</span>
            <span>Team K Cube • Scaler Hackathon</span>
          </div>
        </div>
      </footer>

      {/* Omnilingual Voice Assistant Modal */}
      <VoiceAssistantModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        customers={customers}
        onSaveOrder={handleSaveOrder}
        onSaveMeasurements={handleSaveMeasurements}
        lang={lang}
      />

      {/* Digital Bill / Invoice Modal */}
      {activeBillOrder && (
        <BillingModal
          order={activeBillOrder}
          onClose={() => setActiveBillOrder(null)}
          lang={lang}
        />
      )}

    </div>
  );
}
