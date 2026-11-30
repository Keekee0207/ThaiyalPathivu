import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, Scissors, Sparkles, Check, AlertCircle, Calendar, 
  DollarSign, User, Phone, MessageSquare, Trash2, Clock, 
  ArrowRight, Plus, HelpCircle, Volume2, ShieldCheck, 
  Zap, Copy, Printer, ExternalLink, RefreshCw 
} from 'lucide-react';
import { parseTailoringVoiceCommand, speakFeedback } from '../utils/voiceParser';
import confetti from 'canvas-confetti';

export default function SheBuildsDashboard({ 
  customers, 
  orders, 
  rates, 
  onSaveOrder, 
  onDeleteOrder, 
  onUpdateOrderStatus, 
  onAddCustomer,
  onOpenMeasurements 
}) {
  const [speechLanguage, setSpeechLanguage] = useState('en-IN');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsedData, setParsedData] = useState(null);
  const [speechSupported, setSpeechSupported] = useState(true);

  // Missing fields completion states
  const [phoneInput, setPhoneInput] = useState('');
  const [garmentInput, setGarmentInput] = useState('');
  const [dateInput, setDateInput] = useState('');
  const [advanceInput, setAdvanceInput] = useState('');
  const [savedSuccessAlert, setSavedSuccessAlert] = useState(false);

  // WhatsApp template modal state
  const [activeWhatsAppOrder, setActiveWhatsAppOrder] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState('ready');
  const [copiedText, setCopiedText] = useState(false);

  const recognitionRef = useRef(null);
  const voiceSectionRef = useRef(null);

  // Web Speech API
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setSpeechSupported(false);
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = speechLanguage;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };
      recognition.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
      };
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
    };
  }, [speechLanguage]);

  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = speechLanguage;
    }
  }, [speechLanguage]);

  const toggleListening = () => {
    if (!speechSupported) {
      alert("Microphone is not supported in this browser. Please use Chrome/Edge/Safari, or click the sample test presets.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      if (transcript) handleAnalyzeTranscript(transcript);
    } else {
      setTranscript('');
      setParsedData(null);
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Start speech failed:", err);
      }
    }
  };

  const handleAnalyzeTranscript = (text) => {
    const raw = text || transcript;
    if (!raw.trim()) return;

    const parsed = parseTailoringVoiceCommand(raw, customers);
    setParsedData(parsed);

    // Initialize missing fields inputs
    setPhoneInput('');
    setGarmentInput(parsed.garmentTitle || '');
    setDateInput(parsed.deliveryDate || '');
    setAdvanceInput(parsed.advancePaid > 0 ? String(parsed.advancePaid) : '');

    // Audible feedback
    if (parsed.customerName && parsed.garmentTitle) {
      speakFeedback(`Recorded ${parsed.garmentTitle} for ${parsed.customerName}.`, speechLanguage.slice(0, 2));
    } else if (parsed.customerName && !parsed.garmentTitle) {
      speakFeedback(`Customer ${parsed.customerName} recognized. What garment are you stitching?`, speechLanguage.slice(0, 2));
    }
  };

  const handleCommitOrder = () => {
    if (!parsedData) return;

    const finalCustomer = parsedData.customerName || "Customer";
    const finalGarment = garmentInput || parsedData.garmentTitle || "Tailored Garment";
    const finalAdvance = Number(advanceInput) || parsedData.advancePaid || 0;
    
    const matchedRate = rates.find(r => r.name.toLowerCase() === finalGarment.toLowerCase());
    const finalPrice = matchedRate ? matchedRate.price : (parsedData.stitchingPrice || 400);

    const orderObj = {
      customerName: finalCustomer,
      customerPhone: phoneInput || "",
      garmentName: finalGarment,
      stitchingPrice: finalPrice,
      extrasPrice: 0,
      advancePaid: finalAdvance,
      balanceDue: Math.max(0, finalPrice - finalAdvance),
      deliveryDate: dateInput || parsedData.deliveryDate || new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'received',
      urgency: 'normal',
      notes: parsedData.hasMeasurements ? `Measurements: ${JSON.stringify(parsedData.measurements)}` : ""
    };

    onSaveOrder(orderObj);

    if (parsedData.isNewCustomer) {
      onAddCustomer({
        name: finalCustomer,
        phone: phoneInput || ""
      });
    }

    try {
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.6 } });
    } catch (e) {}

    setSavedSuccessAlert(true);
    setTimeout(() => setSavedSuccessAlert(false), 3500);
    setTranscript('');
    setParsedData(null);
  };

  // WhatsApp Message Generator
  const generateWhatsAppMessage = (order, type) => {
    if (!order) return "";
    if (type === 'booking') {
      return `Vanakkam ${order.customerName}! Your order (${order.garmentName}) has been booked at ThaiyalPathivu.\nToken #: ${order.orderNumber}\nDelivery Date: ${order.deliveryDate}\nTotal Amount: Rs. ${order.stitchingPrice}\nAdvance Paid: Rs. ${order.advancePaid}\nBalance Due: Rs. ${order.balanceDue}\nThank you!`;
    } else if (type === 'ready') {
      return `Vanakkam ${order.customerName}! Your order (${order.garmentName}) is stitched and ready for trial/pickup at ThaiyalPathivu.\nPending Balance: Rs. ${order.balanceDue}.\nPlease collect at your convenience. Thank you!`;
    } else {
      return `Vanakkam ${order.customerName}! Gentle reminder regarding pending balance of Rs. ${order.balanceDue} for order ${order.orderNumber} (${order.garmentName}) at ThaiyalPathivu. Thank you!`;
    }
  };

  const copyWhatsAppText = (text) => {
    navigator.clipboard?.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="space-y-12 max-w-5xl mx-auto">
      
      {/* ==============================================================
          HERO SECTION (SheBuilds Chennai Aesthetic)
          ============================================================== */}
      <section className="brutal-card-lg bg-[#FFE600] p-6 sm:p-10 border-4 border-black relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          <div className="md:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="brutal-badge bg-[#FF5757] text-white px-3 py-1 text-xs font-mono uppercase tracking-wider">
                ⚡ VOICE-FIRST FOR TAILORS
              </span>
              <span className="brutal-badge bg-black text-white px-2.5 py-1 text-xs font-mono">
                EN • தமிழ் • हिंदी
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-black tracking-tight uppercase font-display leading-[1.05]">
              TURN YOUR VOICE INTO TAILORING RECORDS.
            </h1>

            <p className="text-sm sm:text-base font-bold text-black/90 leading-relaxed max-w-xl">
              Independent tailors and boutiques can simply speak in their own language. ThaiyalPathivu automatically extracts customer names, garments, measurements, delivery dates & advances. Zero paper notebooks. Zero lost orders.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  voiceSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                  toggleListening();
                }}
                className="brutal-btn bg-[#FF5757] hover:bg-red-600 text-white px-6 py-3 text-sm flex items-center gap-2.5 shadow-[5px_5px_0px_#000]"
              >
                <Mic className="w-5 h-5 text-[#FFE600]" />
                <span>TAP TO SPEAK AN ORDER</span>
              </button>

              <div className="brutal-badge bg-white text-black px-3 py-2 text-xs font-black">
                {orders.length} REAL ORDERS ON BOARD
              </div>
            </div>
          </div>

          {/* Right Mascot Illustration */}
          <div className="md:col-span-5 flex justify-center">
            <div className="brutal-card-lg bg-white p-3 border-4 border-black shadow-[8px_8px_0px_#000] rotate-1 hover:rotate-0 transition-transform duration-200">
              <img 
                src="/tailor-hero.jpg" 
                alt="ThaiyalPathivu Tailor Mascot" 
                className="w-full h-64 object-cover border-2 border-black"
              />
              <div className="mt-2 text-center font-mono font-black text-xs uppercase bg-[#FFFDE0] p-1.5 border border-black">
                ✂️ BUILT FOR BUSY TAILORS & BOUTIQUES
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ==============================================================
          TRANSPARENT SYSTEM PROCESS FLOW
          ("When a user enters, they should know the whole process behind that")
          ============================================================== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b-3 border-black pb-2">
          <h2 className="text-lg font-black uppercase text-black font-display tracking-tight flex items-center gap-2">
            <span>HOW THAIYALPATHIVU WORKS (THE 3-STEP SYSTEM)</span>
          </h2>
          <span className="text-xs font-bold text-stone-600 font-mono">
            AUTOMATION WORKFLOW
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Step 1 */}
          <div className="brutal-card bg-white p-5 border-3 border-black flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="brutal-badge bg-[#FFE600] text-black px-2.5 py-0.5 text-xs font-mono font-black">
                  STEP 01
                </span>
                <Mic className="w-5 h-5 text-black" />
              </div>
              <h3 className="text-base font-black uppercase text-black mb-1">
                1. You Speak Naturally
              </h3>
              <p className="text-xs font-bold text-stone-700 leading-relaxed">
                Hold the measuring tape and speak at your sewing machine in English, Tamil, or Hindi. Speak customer name, garment, measurements, date, and advance.
              </p>
            </div>
            <div className="mt-4 bg-[#F8F6F0] p-2 border border-black text-[11px] font-mono text-stone-700 italic">
              "Priya Murugan lining blouse chest 36 waist 30 delivery Friday advance 200"
            </div>
          </div>

          {/* Step 2 */}
          <div className="brutal-card bg-white p-5 border-3 border-black flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="brutal-badge bg-[#00E5FF] text-black px-2.5 py-0.5 text-xs font-mono font-black">
                  STEP 02
                </span>
                <Zap className="w-5 h-5 text-black" />
              </div>
              <h3 className="text-base font-black uppercase text-black mb-1">
                2. Real-Time AI Extraction
              </h3>
              <p className="text-xs font-bold text-stone-700 leading-relaxed">
                The parser extracts every detail instantly. If any key field was missed or if it's a new customer, ThaiyalPathivu politely asks before saving.
              </p>
            </div>
            <div className="mt-4 bg-[#00E5FF]/20 p-2 border border-black text-[11px] font-mono text-black font-bold">
              ✓ Garment Identified • ✓ Advance Calculated • ✓ Safeguard Verified
            </div>
          </div>

          {/* Step 3 */}
          <div className="brutal-card bg-white p-5 border-3 border-black flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="brutal-badge bg-[#00F076] text-black px-2.5 py-0.5 text-xs font-mono font-black">
                  STEP 03
                </span>
                <MessageSquare className="w-5 h-5 text-black" />
              </div>
              <h3 className="text-base font-black uppercase text-black mb-1">
                3. Ledger & WhatsApp Sync
              </h3>
              <p className="text-xs font-bold text-stone-700 leading-relaxed">
                Order is registered permanently. Track cutting, stitching, and trial status. Send 1-click polite WhatsApp receipts and balance collection reminders.
              </p>
            </div>
            <div className="mt-4 bg-[#00F076]/20 p-2 border border-black text-[11px] font-mono text-black font-bold">
              📱 1-Click WhatsApp Receipts • 0% Lost Measurements
            </div>
          </div>

        </div>
      </section>

      {/* ==============================================================
          THE CORE VOICE COMMAND STATION (LIVE MIC + TRILINGUAL PARSER)
          ============================================================== */}
      <section ref={voiceSectionRef} className="space-y-6">
        
        <div className="brutal-card-lg bg-white p-6 sm:p-8 border-4 border-black">
          
          {/* Header & Trilingual Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b-3 border-black">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#FF5757] block font-mono">
                INTERACTIVE VOICE ENGINE
              </span>
              <h2 className="text-xl font-black uppercase text-black font-display">
                Tap-to-Speak Order & Measurement Hub
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black uppercase text-stone-600 mr-1">Language:</span>
              <button
                onClick={() => setSpeechLanguage('en-IN')}
                className={`brutal-btn px-3 py-1 text-xs ${speechLanguage === 'en-IN' ? 'bg-[#FFE600] text-black' : 'bg-white text-black'}`}
              >
                English
              </button>
              <button
                onClick={() => setSpeechLanguage('ta-IN')}
                className={`brutal-btn px-3 py-1 text-xs ${speechLanguage === 'ta-IN' ? 'bg-[#FFE600] text-black' : 'bg-white text-black'}`}
              >
                தமிழ்
              </button>
              <button
                onClick={() => setSpeechLanguage('hi-IN')}
                className={`brutal-btn px-3 py-1 text-xs ${speechLanguage === 'hi-IN' ? 'bg-[#FFE600] text-black' : 'bg-white text-black'}`}
              >
                हिंदी
              </button>
            </div>
          </div>

          {/* Central Tap-to-Speak Button */}
          <div className="py-8 flex flex-col items-center justify-center text-center">
            <button
              onClick={toggleListening}
              className={`w-32 h-32 sm:w-40 sm:h-40 brutal-btn rounded-full flex flex-col items-center justify-center transition-all ${
                isListening
                  ? 'bg-[#FF5757] text-white mic-pulse-brutal scale-105 border-4 border-black'
                  : 'bg-[#FFE600] text-black hover:bg-yellow-300 border-4 border-black shadow-[6px_6px_0px_#000]'
              }`}
            >
              <Mic className={`w-14 h-14 sm:w-16 sm:h-16 mb-1 ${isListening ? 'animate-bounce text-white' : 'text-black'}`} />
              <span className="text-xs font-black uppercase tracking-wider">
                {isListening ? 'LISTENING...' : 'TAP TO SPEAK'}
              </span>
              <span className="text-[10px] font-bold opacity-80">
                {isListening ? 'TAP WHEN DONE' : 'SPEAK ORDER'}
              </span>
            </button>

            <p className="mt-4 text-xs sm:text-sm font-black text-black max-w-md">
              {isListening 
                ? 'Listening... Speak customer name, garment, delivery date, measurements, and advance.'
                : 'Tap microphone and speak. No need to touch screens with chalk or fabric in hand.'}
            </p>

            {/* Trilingual Quick Test Simulation Chips */}
            <div className="mt-5 flex flex-wrap justify-center gap-2 max-w-2xl">
              <span className="text-[11px] font-black uppercase text-stone-500 self-center mr-1">
                Try Trilingual Presets:
              </span>
              <button
                onClick={() => {
                  const s = "Order for Keerthana lining blouse delivery Friday advance 200";
                  setTranscript(s);
                  handleAnalyzeTranscript(s);
                }}
                className="brutal-badge bg-white hover:bg-yellow-100 text-black px-2.5 py-1 text-xs"
              >
                🇬🇧 "Keerthana lining blouse..."
              </button>
              <button
                onClick={() => {
                  const s = "பிரியா முருகன் லைனிங் பிளவுஸ் மார்பு 36 இடுப்பு 30 வெள்ளிக்கிழமை டெலிவரி அட்வான்ஸ் 200 ரூபாய்";
                  setTranscript(s);
                  handleAnalyzeTranscript(s);
                }}
                className="brutal-badge bg-white hover:bg-yellow-100 text-black px-2.5 py-1 text-xs"
              >
                🇮🇳 "பிரியா முருகன் பிளவுஸ்..."
              </button>
              <button
                onClick={() => {
                  const s = "कस्टमर सुनीता सलवार सूट चेस्ट 38 वेस्ट 32 डिलीवरी सोमवार एडवांस 300";
                  setTranscript(s);
                  handleAnalyzeTranscript(s);
                }}
                className="brutal-badge bg-white hover:bg-yellow-100 text-black px-2.5 py-1 text-xs"
              >
                🇮🇳 "सुनीता सलवार सूट..."
              </button>
            </div>
          </div>

          {/* Transcript Box */}
          {transcript && (
            <div className="mt-4 brutal-card-sm bg-[#FFFDE0] p-4 border-2 border-black">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-black uppercase text-black font-mono">
                  Captured Voice Audio:
                </span>
                <button
                  onClick={() => handleAnalyzeTranscript(transcript)}
                  className="brutal-btn bg-black text-[#FFE600] px-3 py-1 text-xs"
                >
                  <Zap className="w-3.5 h-3.5 mr-1" />
                  Extract Details
                </button>
              </div>
              <p className="text-xs sm:text-sm font-bold text-black font-mono italic">
                "{transcript}"
              </p>
            </div>
          )}

          {/* Extracted Details & Missing Fields Assistant */}
          {parsedData && (
            <div className="mt-6 brutal-card bg-[#FBF9F5] p-5 sm:p-6 border-3 border-black space-y-4">
              
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-2">
                <div className="flex items-center gap-2">
                  <span className="brutal-badge bg-[#00F076] text-black px-2.5 py-0.5 text-xs font-mono font-bold flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" />
                    EXTRACTED INTELLIGENCE
                  </span>
                  {parsedData.isNewCustomer && (
                    <span className="brutal-badge bg-[#FF5757] text-white px-2 py-0.5 text-xs font-mono font-bold">
                      NEW CUSTOMER
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold text-stone-600">
                  Verify or complete details below
                </span>
              </div>

              {/* Missing Fields Prompts Box */}
              {parsedData.missingFields && parsedData.missingFields.length > 0 && (
                <div className="brutal-card-sm bg-[#FFFDF0] p-4 border-2 border-black space-y-3">
                  <span className="text-xs font-black uppercase text-[#FF5757] flex items-center gap-1.5 font-mono">
                    <AlertCircle className="w-4 h-4" />
                    Missing Information Checklist:
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    
                    {/* New customer phone */}
                    {parsedData.isNewCustomer && (
                      <div>
                        <label className="font-black text-black block mb-1">
                          📞 Phone for new customer "{parsedData.customerName}":
                        </label>
                        <input
                          type="tel"
                          placeholder="e.g. 9840123456"
                          value={phoneInput}
                          onChange={e => setPhoneInput(e.target.value)}
                          className="w-full brutal-input p-2 font-bold"
                        />
                      </div>
                    )}

                    {/* Garment if omitted */}
                    {!parsedData.garmentTitle && (
                      <div>
                        <label className="font-black text-black block mb-1">
                          👗 Garment not specified. What are you stitching?
                        </label>
                        <select
                          value={garmentInput}
                          onChange={e => setGarmentInput(e.target.value)}
                          className="w-full brutal-input p-2 font-bold bg-[#FFE600]/30"
                        >
                          <option value="">-- Choose Garment --</option>
                          {rates.map(r => (
                            <option key={r.id} value={r.name}>{r.name} (₹{r.price})</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Delivery Date if omitted */}
                    {!parsedData.deliveryDate && (
                      <div>
                        <label className="font-black text-black block mb-1">
                          📅 Delivery Date:
                        </label>
                        <input
                          type="date"
                          value={dateInput}
                          onChange={e => setDateInput(e.target.value)}
                          className="w-full brutal-input p-2 font-bold"
                        />
                      </div>
                    )}

                    {/* Advance if 0 */}
                    {parsedData.advancePaid === 0 && (
                      <div>
                        <label className="font-black text-black block mb-1">
                          💰 Advance collected:
                        </label>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAdvanceInput('0')}
                            className={`brutal-btn px-2.5 py-1 text-xs ${advanceInput === '0' || advanceInput === '' ? 'bg-black text-white' : 'bg-white text-black'}`}
                          >
                            ₹0 (None)
                          </button>
                          <button
                            type="button"
                            onClick={() => setAdvanceInput('200')}
                            className={`brutal-btn px-2.5 py-1 text-xs ${advanceInput === '200' ? 'bg-[#FFE600] text-black' : 'bg-white text-black'}`}
                          >
                            ₹200
                          </button>
                          <button
                            type="button"
                            onClick={() => setAdvanceInput('500')}
                            className={`brutal-btn px-2.5 py-1 text-xs ${advanceInput === '500' ? 'bg-[#FFE600] text-black' : 'bg-white text-black'}`}
                          >
                            ₹500
                          </button>
                          <input
                            type="number"
                            placeholder="Other ₹"
                            value={advanceInput}
                            onChange={e => setAdvanceInput(e.target.value)}
                            className="w-20 brutal-input p-1 text-xs font-bold"
                          />
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              )}

              {/* Extraction Chips Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="brutal-card-sm bg-white p-2.5">
                  <span className="text-[10px] font-black uppercase text-stone-500 block">Customer</span>
                  <span className="font-black text-sm text-black">
                    {parsedData.customerName || "Not Identified"}
                  </span>
                </div>
                <div className="brutal-card-sm bg-white p-2.5">
                  <span className="text-[10px] font-black uppercase text-stone-500 block">Garment</span>
                  <span className="font-black text-sm text-[#FF5757]">
                    {garmentInput || parsedData.garmentTitle || "Please choose above"}
                  </span>
                </div>
                <div className="brutal-card-sm bg-white p-2.5">
                  <span className="text-[10px] font-black uppercase text-stone-500 block">Delivery Date</span>
                  <span className="font-black text-sm text-black">
                    {dateInput || parsedData.deliveryDate || "Not Set"}
                  </span>
                </div>
                <div className="brutal-card-sm bg-white p-2.5">
                  <span className="text-[10px] font-black uppercase text-stone-500 block">Advance</span>
                  <span className="font-black text-sm text-emerald-800">
                    ₹{advanceInput !== '' ? advanceInput : parsedData.advancePaid}
                  </span>
                </div>
              </div>

              {/* Extracted Measurements if any */}
              {parsedData.hasMeasurements && (
                <div className="brutal-card-sm bg-[#FFE600]/20 p-3">
                  <span className="text-[11px] font-black uppercase text-black block mb-1">
                    Captured Body Measurements:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(parsedData.measurements).map(([k, v]) => (
                      <span key={k} className="brutal-badge bg-white text-black px-2 py-0.5 font-mono text-xs">
                        {k}: <strong>{v}"</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Commit Action Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setParsedData(null)}
                  className="brutal-btn bg-white text-black px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCommitOrder}
                  disabled={!parsedData.customerName || (!parsedData.garmentTitle && !garmentInput)}
                  className="brutal-btn bg-[#00F076] hover:bg-emerald-400 text-black px-6 py-2.5 text-xs font-black disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check className="w-4 h-4 mr-1.5" />
                  CONFIRM & COMMIT TO LEDGER
                </button>
              </div>

            </div>
          )}

        </div>

      </section>

      {savedSuccessAlert && (
        <div className="brutal-card bg-[#00F076] text-black p-4 font-black text-center text-sm flex items-center justify-center gap-2 border-3 border-black animate-in fade-in">
          <Check className="w-5 h-5" />
          <span>ORDER SAVED TO THAIYALPATHIVU LEDGER! VIEW IN LIVE BOARD BELOW.</span>
        </div>
      )}

      {/* ==============================================================
          LIVE ORDERS BOARD & WHATSAPP DISPATCH STATION
          (ZERO SEED DATA - REAL LIVE ORDERS ONLY)
          ============================================================== */}
      <section className="space-y-4">
        
        <div className="flex items-center justify-between border-b-3 border-black pb-2">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black uppercase text-black font-display tracking-tight">
              Live Tailoring Register
            </h2>
            <span className="brutal-badge bg-black text-white text-xs px-2.5 py-0.5 font-mono">
              {orders.length} ORDERS
            </span>
          </div>

          <span className="text-xs font-bold text-stone-600 font-mono">
            REAL-TIME DATA ONLY
          </span>
        </div>

        {/* Empty State */}
        {orders.length === 0 ? (
          <div className="brutal-card bg-white p-8 sm:p-12 text-center border-4 border-black flex flex-col items-center">
            <Scissors className="w-12 h-12 text-black mb-3 transform -rotate-45" />
            <h3 className="text-lg font-black uppercase text-black mb-1">
              Your Tailoring Book is Clean & Ready
            </h3>
            <p className="text-xs font-bold text-stone-600 max-w-md mb-5">
              Zero fake orders. Tap the yellow <strong>"TAP TO SPEAK"</strong> microphone above to record your first real customer order by voice!
            </p>
            <button
              onClick={() => {
                voiceSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                toggleListening();
              }}
              className="brutal-btn bg-[#FFE600] text-black px-5 py-2.5 text-xs flex items-center gap-2"
            >
              <Mic className="w-4 h-4" />
              SPEAK FIRST ORDER
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {orders.map(order => (
              <div 
                key={order.id} 
                className="brutal-card bg-white p-5 border-3 border-black flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-black bg-black text-[#FFE600] px-2 py-0.5">
                      {order.orderNumber}
                    </span>
                    <span className="brutal-badge bg-[#FFE600] text-black text-xs px-2 py-0.5 font-mono">
                      Due: {order.deliveryDate || 'Normal'}
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-black">
                    {order.customerName}
                  </h3>
                  <p className="text-xs font-extrabold text-[#FF5757] mt-0.5">
                    {order.garmentName}
                  </p>

                  {order.notes && (
                    <p className="text-[11px] font-bold text-stone-500 mt-2 italic font-mono">
                      "{order.notes}"
                    </p>
                  )}

                  <div className="mt-4 brutal-card-sm bg-[#FFFDF0] p-3 flex justify-between items-center text-xs font-mono font-bold">
                    <div>
                      <span className="text-[10px] text-stone-500 block uppercase">Price</span>
                      <span className="text-black font-black">₹{order.stitchingPrice}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-500 block uppercase">Advance</span>
                      <span className="text-emerald-800 font-black">₹{order.advancePaid}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-500 block uppercase">Balance Due</span>
                      <span className="text-[#FF5757] font-black">₹{order.balanceDue}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t-2 border-black flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onUpdateOrderStatus(order.id, order.status === 'ready' ? 'delivered' : 'ready')}
                      className={`brutal-btn px-2.5 py-1 text-[11px] ${order.status === 'ready' ? 'bg-[#00F076] text-black' : 'bg-white text-black'}`}
                    >
                      {order.status === 'ready' ? '✓ READY' : 'MARK READY'}
                    </button>

                    <button
                      onClick={() => setActiveWhatsAppOrder(order)}
                      className="brutal-btn bg-[#00F076] text-black px-2.5 py-1 text-[11px] flex items-center gap-1"
                      title="Open WhatsApp Dispatch Station"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>
                  </div>

                  <button
                    onClick={() => onDeleteOrder(order.id)}
                    className="text-stone-400 hover:text-red-600 p-1"
                    title="Delete order"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </section>

      {/* ==============================================================
          WHATSAPP DISPATCH MODAL (FORMATTED TEMPLATES & 1-CLICK SEND)
          ============================================================== */}
      {activeWhatsAppOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
          <div className="brutal-card-lg bg-white max-w-lg w-full overflow-hidden flex flex-col border-4 border-black">
            
            <div className="bg-[#FFE600] text-black border-b-4 border-black px-5 py-3 flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <MessageSquare className="w-4 h-4" />
                WHATSAPP AUTOMATION DISPATCH
              </span>
              <button
                onClick={() => setActiveWhatsAppOrder(null)}
                className="w-7 h-7 brutal-btn bg-white text-black p-0 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              
              <div>
                <span className="text-[10px] font-black uppercase text-stone-500 block mb-1">
                  Recipient Customer:
                </span>
                <span className="text-base font-black text-black">
                  {activeWhatsAppOrder.customerName} {activeWhatsAppOrder.customerPhone ? `(${activeWhatsAppOrder.customerPhone})` : ''}
                </span>
              </div>

              {/* Template Switcher */}
              <div>
                <span className="text-xs font-black uppercase text-black block mb-1.5 font-mono">
                  Select Message Template:
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setSelectedTemplate('booking')}
                    className={`brutal-btn py-1.5 px-2 text-[11px] ${selectedTemplate === 'booking' ? 'bg-black text-white' : 'bg-white text-black'}`}
                  >
                    1. Booking Receipt
                  </button>
                  <button
                    onClick={() => setSelectedTemplate('ready')}
                    className={`brutal-btn py-1.5 px-2 text-[11px] ${selectedTemplate === 'ready' ? 'bg-[#00F076] text-black' : 'bg-white text-black'}`}
                  >
                    2. Ready for Trial
                  </button>
                  <button
                    onClick={() => setSelectedTemplate('balance')}
                    className={`brutal-btn py-1.5 px-2 text-[11px] ${selectedTemplate === 'balance' ? 'bg-[#FF5757] text-white' : 'bg-white text-black'}`}
                  >
                    3. Due Reminder
                  </button>
                </div>
              </div>

              {/* Message Preview Box */}
              <div className="brutal-card-sm bg-[#DCF8C6]/50 p-4 border-2 border-black font-mono text-xs whitespace-pre-line leading-relaxed">
                {generateWhatsAppMessage(activeWhatsAppOrder, selectedTemplate)}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => copyWhatsAppText(generateWhatsAppMessage(activeWhatsAppOrder, selectedTemplate))}
                  className="flex-1 brutal-btn bg-white text-black py-2.5 text-xs font-bold"
                >
                  {copiedText ? '✓ COPIED TO CLIPBOARD' : 'COPY MESSAGE'}
                </button>

                <a
                  href={`https://api.whatsapp.com/send?phone=${activeWhatsAppOrder.customerPhone ? `91${activeWhatsAppOrder.customerPhone.replace(/\D/g, '')}` : ''}&text=${encodeURIComponent(generateWhatsAppMessage(activeWhatsAppOrder, selectedTemplate))}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 brutal-btn bg-[#00F076] text-black py-2.5 text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>OPEN IN WHATSAPP</span>
                </a>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
