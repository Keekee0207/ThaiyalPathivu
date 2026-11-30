import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, Scissors, Check, AlertCircle, Calendar, 
  DollarSign, User, Phone, MessageSquare, Trash2, Clock, 
  ArrowRight, Plus, HelpCircle, Volume2, ShieldCheck, 
  Zap, Copy, Printer, CheckCircle2, UserCheck, UserPlus, 
  RefreshCw, RotateCcw, Sparkles 
} from 'lucide-react';
import { parseTailoringVoiceCommand, speakFeedback } from '../utils/voiceParser';
import confetti from 'canvas-confetti';

export default function VoiceHome({ 
  customers, 
  orders, 
  measurements,
  rates, 
  onSaveOrder, 
  onAddCustomer, 
  onSaveMeasurements,
  onNavigateTo 
}) {
  const [speechLanguage, setSpeechLanguage] = useState('en-IN');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsedData, setParsedData] = useState(null);
  const [speechSupported, setSpeechSupported] = useState(true);

  // Auto-filled Measurements State (Filled automatically through voice)
  const [autoMeasurements, setAutoMeasurements] = useState({
    chest: '',
    waist: '',
    length: '',
    shoulder: '',
    sleeveLength: '',
    armhole: '',
    frontNeck: '',
    backNeck: '',
    hip: ''
  });

  // Conversational verification states for existing customers
  const [matchedExistingCustomer, setMatchedExistingCustomer] = useState(null);
  const [samePersonConfirmed, setSamePersonConfirmed] = useState(null); // true, false, or null
  const [measurementSourceChoice, setMeasurementSourceChoice] = useState('spoken'); // 'spoken' or 'previous'

  // New Customer details
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerAddress, setNewCustomerAddress] = useState('');

  // Garment & Order fields
  const [orderGarment, setOrderGarment] = useState('');
  const [orderDeliveryDate, setOrderDeliveryDate] = useState('');
  const [orderAdvance, setOrderAdvance] = useState('');

  const [orderSavedToast, setOrderSavedToast] = useState(false);
  const recognitionRef = useRef(null);

  // Setup Web Speech API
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
      alert("Microphone is not supported in this browser. Please use Chrome/Edge or click a quick test example below.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      if (transcript) handleProcessVoice(transcript);
    } else {
      setTranscript('');
      setParsedData(null);
      setMatchedExistingCustomer(null);
      setSamePersonConfirmed(null);
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Mic start failed:", err);
      }
    }
  };

  // AUTO-PARSE VOICE AND POPULATE EVERY FIELD AUTOMATICALLY
  const handleProcessVoice = (text) => {
    const raw = text || transcript;
    if (!raw.trim()) return;

    const parsed = parseTailoringVoiceCommand(raw, customers);
    setParsedData(parsed);

    // AUTO-FILL ALL DETECTED MEASUREMENTS DIRECTLY INTO SPACES
    setAutoMeasurements(prev => ({
      ...prev,
      ...(parsed.measurements || {})
    }));

    // Auto-fill Garment, Delivery, Advance
    setOrderGarment(parsed.garmentTitle || '');
    setOrderDeliveryDate(parsed.deliveryDate || '');
    setOrderAdvance(parsed.advancePaid > 0 ? String(parsed.advancePaid) : '');

    // CHECK IF CUSTOMER EXISTS IN DATABASE
    const existing = customers.find(c => 
      c.name.toLowerCase() === parsed.customerName.toLowerCase() ||
      (c.phone && raw.includes(c.phone))
    );

    if (existing) {
      setMatchedExistingCustomer(existing);
      setSamePersonConfirmed(null); // Ask conversationally!
      
      const prevOrder = orders.find(o => o.customerId === existing.id || o.customerName.toLowerCase() === existing.name.toLowerCase());
      const prevMeas = measurements.find(m => m.customerId === existing.id || m.customerName.toLowerCase() === existing.name.toLowerCase());
      
      speakFeedback(
        `Found ${existing.name} in your register. Is this the same customer you are talking about?`, 
        speechLanguage.slice(0, 2)
      );
    } else {
      setMatchedExistingCustomer(null);
      setSamePersonConfirmed(true);
      setNewCustomerPhone('');
      setNewCustomerAddress('');

      if (parsed.customerName) {
        speakFeedback(
          `New customer ${parsed.customerName} recognized. All spoken measurements have been filled.`, 
          speechLanguage.slice(0, 2)
        );
      }
    }
  };

  // Switch to previous measurements if customer confirmed
  const handleUsePreviousMeasurements = () => {
    if (!matchedExistingCustomer) return;
    const prev = measurements.find(m => m.customerId === matchedExistingCustomer.id || m.customerName.toLowerCase() === matchedExistingCustomer.name.toLowerCase());
    if (prev && prev.values) {
      setAutoMeasurements(prev.values);
      setMeasurementSourceChoice('previous');
      speakFeedback(`Loaded previous saved measurements for ${matchedExistingCustomer.name}.`, speechLanguage.slice(0, 2));
    } else {
      alert("No previous measurements on file for this customer.");
    }
  };

  // Commit Order & Save
  const handleSaveAll = () => {
    if (!parsedData) return;

    let finalCustomerId = "";
    let finalCustomerName = parsedData.customerName || "Customer";
    let finalCustomerPhone = "";

    if (matchedExistingCustomer && samePersonConfirmed === true) {
      finalCustomerId = matchedExistingCustomer.id;
      finalCustomerName = matchedExistingCustomer.name;
      finalCustomerPhone = matchedExistingCustomer.phone;
    } else {
      finalCustomerId = `cust-${Date.now()}`;
      finalCustomerPhone = newCustomerPhone || "";
      // Add new customer to database
      onAddCustomer({
        id: finalCustomerId,
        name: finalCustomerName,
        phone: finalCustomerPhone,
        address: newCustomerAddress || "",
        notes: `Registered via voice on ${new Date().toLocaleDateString()}`
      });
    }

    const finalGarment = orderGarment || parsedData.garmentTitle || "Tailored Garment";
    const finalAdvance = Number(orderAdvance) || parsedData.advancePaid || 0;
    
    const matchedRate = rates.find(r => r.name.toLowerCase() === finalGarment.toLowerCase());
    const finalPrice = matchedRate ? matchedRate.price : (parsedData.stitchingPrice || 400);

    // Save order
    const orderPayload = {
      customerId: finalCustomerId,
      customerName: finalCustomerName,
      customerPhone: finalCustomerPhone,
      garmentName: finalGarment,
      stitchingPrice: finalPrice,
      extrasPrice: 0,
      advancePaid: finalAdvance,
      balanceDue: Math.max(0, finalPrice - finalAdvance),
      deliveryDate: orderDeliveryDate || parsedData.deliveryDate || new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'received',
      urgency: 'normal',
      notes: Object.keys(autoMeasurements).some(k => autoMeasurements[k]) ? `Measurements: ${JSON.stringify(autoMeasurements)}` : ""
    };

    onSaveOrder(orderPayload);

    // Save measurements
    if (Object.keys(autoMeasurements).some(k => autoMeasurements[k])) {
      onSaveMeasurements({
        customerId: finalCustomerId,
        customerName: finalCustomerName,
        garmentType: finalGarment.toLowerCase().includes('churidar') ? 'churidar' : 'blouse',
        values: autoMeasurements,
        notes: `Recorded on ${new Date().toLocaleDateString()}`
      });
    }

    try {
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
    } catch (e) {}

    setOrderSavedToast(true);
    setTimeout(() => setOrderSavedToast(false), 3500);

    // Reset for next voice order
    setTranscript('');
    setParsedData(null);
    setMatchedExistingCustomer(null);
    setSamePersonConfirmed(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* ==============================================================
          HERO BRANDING: LOGO & APP NAME (FIRST THING VISIBLE)
          ============================================================== */}
      <div className="text-center pt-2 pb-2">
        <div className="inline-block p-1 bg-white border-4 border-black shadow-[5px_5px_0px_#000] rounded-3xl mb-3">
          <img 
            src="/thaiyalpathivu-logo.jpg" 
            alt="ThaiyalPathivu Logo" 
            className="w-32 h-32 sm:w-40 sm:h-40 object-contain mx-auto rounded-2xl"
          />
        </div>
        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-black font-['Space_Grotesk'] leading-none">
          THAIYALPATHIVU
        </h1>
        <div className="flex items-center justify-center gap-2 mt-2">
          <span className="brutal-badge bg-[#FFE500] text-black px-3 py-0.5 text-xs font-mono font-bold">
            தையல் பதிவு
          </span>
          <span className="brutal-badge bg-black text-white px-2.5 py-0.5 text-xs font-mono">
            VOICE TAILORING SYSTEM
          </span>
        </div>
      </div>

      {/* ==============================================================
          THE TAP-TO-SPEAK HERO STATION (CENTERPIECE)
          ============================================================== */}
      <div className="brutal-card-lg bg-[#FFE500] p-6 sm:p-8 text-center border-4 border-black shadow-[6px_6px_0px_#000]">
        
        {/* Language Switcher */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="text-xs font-black uppercase text-black font-['Space_Grotesk']">
            Language:
          </span>
          <div className="flex gap-1.5 bg-white p-1 border-2 border-black">
            <button
              onClick={() => setSpeechLanguage('en-IN')}
              className={`px-3 py-1 text-xs font-bold font-mono transition ${speechLanguage === 'en-IN' ? 'bg-black text-[#FFE500]' : 'text-black'}`}
            >
              English
            </button>
            <button
              onClick={() => setSpeechLanguage('ta-IN')}
              className={`px-3 py-1 text-xs font-bold font-mono transition ${speechLanguage === 'ta-IN' ? 'bg-black text-[#FFE500]' : 'text-black'}`}
            >
              தமிழ்
            </button>
            <button
              onClick={() => setSpeechLanguage('hi-IN')}
              className={`px-3 py-1 text-xs font-bold font-mono transition ${speechLanguage === 'hi-IN' ? 'bg-black text-[#FFE500]' : 'text-black'}`}
            >
              हिंदी
            </button>
          </div>
        </div>

        {/* Big Brutalist Mic Button */}
        <div className="flex flex-col items-center justify-center">
          <button
            onClick={toggleListening}
            className={`w-36 h-36 sm:w-44 sm:h-44 brutal-btn rounded-full flex flex-col items-center justify-center transition-all ${
              isListening
                ? 'bg-[#FF5555] text-white mic-pulse-brutal scale-105 border-4 border-black'
                : 'bg-black text-white hover:bg-stone-900 border-4 border-black shadow-[8px_8px_0px_#000]'
            }`}
          >
            <Mic className={`w-14 h-14 sm:w-16 sm:h-16 mb-1 ${isListening ? 'animate-bounce text-[#FFE500]' : 'text-[#FFE500]'}`} />
            <span className="text-xs sm:text-sm font-black uppercase tracking-wider font-['Space_Grotesk']">
              {isListening ? 'Listening...' : 'TAP TO SPEAK'}
            </span>
            <span className="text-[10px] font-bold text-stone-300 font-mono">
              {isListening ? 'Tap when done' : 'Speak order & sizes'}
            </span>
          </button>

          <p className="mt-5 text-sm sm:text-base font-black text-black max-w-lg font-['Space_Grotesk']">
            {isListening
              ? '🎤 Listening now... Say customer name, garment, all measurements (chest, waist, length, sleeve), delivery date, and advance.'
              : 'Tap to speak. All measurements, customer details, and stitching items are extracted and filled automatically.'}
          </p>

          {/* Quick Voice Simulation Buttons */}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <span className="text-[11px] font-black uppercase text-black/70 self-center font-mono">Try Example:</span>
            <button
              onClick={() => {
                const s = "Order for Keerthana lining blouse chest 36 waist 30 length 14.5 shoulder 14 sleeve 10.5 armhole 15.5 delivery Friday advance 200";
                setTranscript(s);
                handleProcessVoice(s);
              }}
              className="brutal-badge bg-white text-black px-2.5 py-1 text-xs hover:bg-stone-100 font-mono"
            >
              "Keerthana blouse chest 36 waist 30 length 14.5..."
            </button>
            <button
              onClick={() => {
                const s = "Customer Ananya Aari work blouse chest 34 waist 28 length 14 advance 1000 delivery tomorrow";
                setTranscript(s);
                handleProcessVoice(s);
              }}
              className="brutal-badge bg-white text-black px-2.5 py-1 text-xs hover:bg-stone-100 font-mono"
            >
              "Ananya Aari blouse chest 34 waist 28..."
            </button>
          </div>
        </div>

        {/* Live Audio Transcript */}
        {transcript && (
          <div className="mt-5 brutal-card bg-white p-3.5 text-left border-3 border-black">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-black uppercase text-stone-500 font-mono">Heard Speech:</span>
              <button
                onClick={() => handleProcessVoice(transcript)}
                className="brutal-btn bg-black text-[#FFE500] px-2.5 py-0.5 text-xs font-mono"
              >
                Extract All
              </button>
            </div>
            <p className="text-xs sm:text-sm font-bold text-black font-mono italic">
              "{transcript}"
            </p>
          </div>
        )}

      </div>

      {/* ==============================================================
          AUTO-FILLED MEASUREMENTS HUD (FILLS AUTOMATICALLY IN THE SPACES)
          ============================================================== */}
      <div className="brutal-card bg-white p-5 sm:p-6 border-4 border-black shadow-[5px_5px_0px_#000] space-y-4">
        
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-3 border-black pb-3">
          <div className="flex items-center gap-2">
            <Scissors className="w-5 h-5 text-black transform -rotate-45" />
            <h2 className="text-base font-black uppercase text-black font-['Space_Grotesk']">
              Body Measurements (Auto-Filled Through Voice)
            </h2>
          </div>
          <span className="brutal-badge bg-[#FFE500] text-black px-2 py-0.5 text-xs font-mono font-bold">
            INCHES (")
          </span>
        </div>

        {/* Visual Measurement Input Slots Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          
          {/* Chest */}
          <div className={`p-2.5 border-3 border-black ${autoMeasurements.chest ? 'bg-[#FFE500]/30 shadow-[3px_3px_0px_#000]' : 'bg-[#FFFDF5]'}`}>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] font-black uppercase text-black font-['Space_Grotesk']">Chest / Bust</label>
              {autoMeasurements.chest && <span className="text-[9px] font-bold bg-[#00E070] px-1 text-black font-mono">VOICE ✓</span>}
            </div>
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder='e.g. 36"'
                value={autoMeasurements.chest}
                onChange={e => setAutoMeasurements({ ...autoMeasurements, chest: e.target.value })}
                className="w-full bg-white font-['Space_Mono'] font-black text-sm p-1.5 border-2 border-black"
              />
              <span className="font-mono font-bold text-xs">"</span>
            </div>
          </div>

          {/* Waist */}
          <div className={`p-2.5 border-3 border-black ${autoMeasurements.waist ? 'bg-[#FFE500]/30 shadow-[3px_3px_0px_#000]' : 'bg-[#FFFDF5]'}`}>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] font-black uppercase text-black font-['Space_Grotesk']">Waist / Band</label>
              {autoMeasurements.waist && <span className="text-[9px] font-bold bg-[#00E070] px-1 text-black font-mono">VOICE ✓</span>}
            </div>
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder='e.g. 30"'
                value={autoMeasurements.waist}
                onChange={e => setAutoMeasurements({ ...autoMeasurements, waist: e.target.value })}
                className="w-full bg-white font-['Space_Mono'] font-black text-sm p-1.5 border-2 border-black"
              />
              <span className="font-mono font-bold text-xs">"</span>
            </div>
          </div>

          {/* Length */}
          <div className={`p-2.5 border-3 border-black ${autoMeasurements.length ? 'bg-[#FFE500]/30 shadow-[3px_3px_0px_#000]' : 'bg-[#FFFDF5]'}`}>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] font-black uppercase text-black font-['Space_Grotesk']">Full Length</label>
              {autoMeasurements.length && <span className="text-[9px] font-bold bg-[#00E070] px-1 text-black font-mono">VOICE ✓</span>}
            </div>
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder='e.g. 14.5"'
                value={autoMeasurements.length}
                onChange={e => setAutoMeasurements({ ...autoMeasurements, length: e.target.value })}
                className="w-full bg-white font-['Space_Mono'] font-black text-sm p-1.5 border-2 border-black"
              />
              <span className="font-mono font-bold text-xs">"</span>
            </div>
          </div>

          {/* Shoulder */}
          <div className={`p-2.5 border-3 border-black ${autoMeasurements.shoulder ? 'bg-[#FFE500]/30 shadow-[3px_3px_0px_#000]' : 'bg-[#FFFDF5]'}`}>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] font-black uppercase text-black font-['Space_Grotesk']">Shoulder</label>
              {autoMeasurements.shoulder && <span className="text-[9px] font-bold bg-[#00E070] px-1 text-black font-mono">VOICE ✓</span>}
            </div>
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder='e.g. 14"'
                value={autoMeasurements.shoulder}
                onChange={e => setAutoMeasurements({ ...autoMeasurements, shoulder: e.target.value })}
                className="w-full bg-white font-['Space_Mono'] font-black text-sm p-1.5 border-2 border-black"
              />
              <span className="font-mono font-bold text-xs">"</span>
            </div>
          </div>

          {/* Sleeve Length */}
          <div className={`p-2.5 border-3 border-black ${autoMeasurements.sleeveLength ? 'bg-[#FFE500]/30 shadow-[3px_3px_0px_#000]' : 'bg-[#FFFDF5]'}`}>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] font-black uppercase text-black font-['Space_Grotesk']">Sleeve Length</label>
              {autoMeasurements.sleeveLength && <span className="text-[9px] font-bold bg-[#00E070] px-1 text-black font-mono">VOICE ✓</span>}
            </div>
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder='e.g. 10.5"'
                value={autoMeasurements.sleeveLength}
                onChange={e => setAutoMeasurements({ ...autoMeasurements, sleeveLength: e.target.value })}
                className="w-full bg-white font-['Space_Mono'] font-black text-sm p-1.5 border-2 border-black"
              />
              <span className="font-mono font-bold text-xs">"</span>
            </div>
          </div>

          {/* Armhole */}
          <div className={`p-2.5 border-3 border-black ${autoMeasurements.armhole ? 'bg-[#FFE500]/30 shadow-[3px_3px_0px_#000]' : 'bg-[#FFFDF5]'}`}>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] font-black uppercase text-black font-['Space_Grotesk']">Armhole</label>
              {autoMeasurements.armhole && <span className="text-[9px] font-bold bg-[#00E070] px-1 text-black font-mono">VOICE ✓</span>}
            </div>
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder='e.g. 15.5"'
                value={autoMeasurements.armhole}
                onChange={e => setAutoMeasurements({ ...autoMeasurements, armhole: e.target.value })}
                className="w-full bg-white font-['Space_Mono'] font-black text-sm p-1.5 border-2 border-black"
              />
              <span className="font-mono font-bold text-xs">"</span>
            </div>
          </div>

          {/* Front Neck */}
          <div className={`p-2.5 border-3 border-black ${autoMeasurements.frontNeck ? 'bg-[#FFE500]/30 shadow-[3px_3px_0px_#000]' : 'bg-[#FFFDF5]'}`}>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] font-black uppercase text-black font-['Space_Grotesk']">Front Neck</label>
              {autoMeasurements.frontNeck && <span className="text-[9px] font-bold bg-[#00E070] px-1 text-black font-mono">VOICE ✓</span>}
            </div>
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder='e.g. 6.5"'
                value={autoMeasurements.frontNeck}
                onChange={e => setAutoMeasurements({ ...autoMeasurements, frontNeck: e.target.value })}
                className="w-full bg-white font-['Space_Mono'] font-black text-sm p-1.5 border-2 border-black"
              />
              <span className="font-mono font-bold text-xs">"</span>
            </div>
          </div>

          {/* Back Neck */}
          <div className={`p-2.5 border-3 border-black ${autoMeasurements.backNeck ? 'bg-[#FFE500]/30 shadow-[3px_3px_0px_#000]' : 'bg-[#FFFDF5]'}`}>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] font-black uppercase text-black font-['Space_Grotesk']">Back Neck</label>
              {autoMeasurements.backNeck && <span className="text-[9px] font-bold bg-[#00E070] px-1 text-black font-mono">VOICE ✓</span>}
            </div>
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder='e.g. 9"'
                value={autoMeasurements.backNeck}
                onChange={e => setAutoMeasurements({ ...autoMeasurements, backNeck: e.target.value })}
                className="w-full bg-white font-['Space_Mono'] font-black text-sm p-1.5 border-2 border-black"
              />
              <span className="font-mono font-bold text-xs">"</span>
            </div>
          </div>

        </div>
      </div>

      {/* ==============================================================
          CONVERSATIONAL ASSISTANT & DETAIL VERIFICATION
          (Checks if customer exists, asks more often, fills database)
          ============================================================== */}
      {parsedData && (
        <div className="brutal-card-lg bg-white p-6 border-4 border-black space-y-5 animate-in slide-in-from-top-3">
          
          <div className="flex items-center justify-between border-b-3 border-black pb-3">
            <span className="brutal-badge bg-black text-[#FFE500] px-3 py-1 text-xs font-mono font-black">
              ⚡ ORDER EXTRACTION REVIEW
            </span>
            <button
              onClick={() => setParsedData(null)}
              className="text-xs font-bold text-stone-600 hover:text-black font-mono"
            >
              Cancel
            </button>
          </div>

          {/* 1. CONVERSATIONAL CHECK: EXISTING CUSTOMER VS NEW CUSTOMER */}
          <div className="brutal-card bg-[#FFFDF0] p-4 border-3 border-black space-y-3">
            
            {matchedExistingCustomer ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-black font-black text-sm font-['Space_Grotesk']">
                  <UserCheck className="w-5 h-5 text-[#00E070] shrink-0" />
                  <span>Existing Customer Found in Register: "{matchedExistingCustomer.name}"</span>
                </div>

                <p className="text-xs font-bold text-stone-700 font-mono">
                  Phone: <strong>{matchedExistingCustomer.phone || "No phone saved"}</strong> • {matchedExistingCustomer.address || "Address on record"}
                </p>

                {/* The conversational question: whether this person whom we are talking about is like that */}
                <div className="p-3 bg-white border-2 border-black space-y-2">
                  <span className="text-xs font-black text-black block font-['Space_Grotesk']">
                    💬 Is this the same "{matchedExistingCustomer.name}" you are taking an order for?
                  </span>
                  
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setSamePersonConfirmed(true)}
                      className={`brutal-btn px-3 py-1 text-xs font-mono ${
                        samePersonConfirmed === true ? 'bg-[#00E070] text-black' : 'bg-white text-black'
                      }`}
                    >
                      ✓ Yes, Same Customer
                    </button>
                    <button
                      onClick={() => {
                        setSamePersonConfirmed(false);
                        setMatchedExistingCustomer(null);
                      }}
                      className={`brutal-btn px-3 py-1 text-xs font-mono ${
                        samePersonConfirmed === false ? 'bg-[#FF5555] text-white' : 'bg-white text-black'
                      }`}
                    >
                      ✕ No, Different Person with Same Name
                    </button>
                  </div>

                  {samePersonConfirmed === true && (
                    <div className="pt-2 border-t border-black/20 flex flex-wrap gap-2 items-center">
                      <span className="text-[11px] font-bold text-black">Measurement source:</span>
                      <button
                        onClick={() => {
                          setMeasurementSourceChoice('spoken');
                          setAutoMeasurements(parsedData.measurements || {});
                        }}
                        className={`px-2.5 py-1 text-xs font-bold border-2 border-black ${measurementSourceChoice === 'spoken' ? 'bg-[#FFE500]' : 'bg-white'}`}
                      >
                        Use Spoken Today
                      </button>
                      <button
                        onClick={handleUsePreviousMeasurements}
                        className={`px-2.5 py-1 text-xs font-bold border-2 border-black ${measurementSourceChoice === 'previous' ? 'bg-[#FFE500]' : 'bg-white'}`}
                      >
                        Auto-Fill From Previous Order
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-black font-black text-sm font-['Space_Grotesk']">
                  <UserPlus className="w-5 h-5 text-[#FF5555] shrink-0" />
                  <span>New Customer Detected: "{parsedData.customerName || 'Customer'}"</span>
                </div>
                
                <p className="text-xs font-bold text-stone-700">
                  This person is not in your customer register yet. Enter their contact details to automatically save them to your database:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-black uppercase text-[10px] block mb-1">WhatsApp Phone Number:</label>
                    <input
                      type="tel"
                      placeholder="e.g. 9840123456"
                      value={newCustomerPhone}
                      onChange={e => setNewCustomerPhone(e.target.value)}
                      className="w-full brutal-input p-2 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-black uppercase text-[10px] block mb-1">Area / Address (Optional):</label>
                    <input
                      type="text"
                      placeholder="e.g. Mylapore, Chennai"
                      value={newCustomerAddress}
                      onChange={e => setNewCustomerAddress(e.target.value)}
                      className="w-full brutal-input p-2 font-bold"
                    />
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* 2. GARMENT SELECTION (STITCHING ITEM) */}
          <div className="space-y-1.5">
            <label className="font-black uppercase text-xs text-black font-['Space_Grotesk'] block">
              What are they stitching?
            </label>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              {[
                { name: "Lining Blouse", price: 420 },
                { name: "Ordinary Simple Blouse", price: 220 },
                { name: "Princess Cut Blouse", price: 650 },
                { name: "Aari Work Designer Blouse", price: 1500 },
                { name: "Churidar / Salwar", price: 380 },
                { name: "Lining Churidar Set", price: 580 },
                { name: "Kurti / Top", price: 300 },
                { name: "Saree Fall & Pico", price: 90 }
              ].map(g => (
                <button
                  key={g.name}
                  onClick={() => setOrderGarment(g.name)}
                  className={`px-3 py-1.5 border-2 border-black transition ${
                    (orderGarment || parsedData.garmentTitle) === g.name
                      ? 'bg-black text-[#FFE500] font-black shadow-[3px_3px_0px_#FFE500]'
                      : 'bg-white text-black hover:bg-stone-100'
                  }`}
                >
                  {g.name} (₹{g.price})
                </button>
              ))}
            </div>
          </div>

          {/* 3. DELIVERY DATE & ADVANCE PAYMENT */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold">
            <div>
              <label className="font-black uppercase text-[10px] block mb-1">Promised Delivery Date:</label>
              <input
                type="date"
                value={orderDeliveryDate || parsedData.deliveryDate || ''}
                onChange={e => setOrderDeliveryDate(e.target.value)}
                className="w-full brutal-input p-2 font-mono font-bold"
              />
            </div>
            <div>
              <label className="font-black uppercase text-[10px] block mb-1">Advance Payment Received (₹):</label>
              <input
                type="number"
                placeholder="e.g. 200"
                value={orderAdvance !== '' ? orderAdvance : parsedData.advancePaid}
                onChange={e => setOrderAdvance(e.target.value)}
                className="w-full brutal-input p-2 font-mono font-black text-emerald-800"
              />
            </div>
          </div>

          {/* Commit & Save Button */}
          <div className="pt-3 border-t-3 border-black flex justify-end gap-3">
            <button
              onClick={() => setParsedData(null)}
              className="brutal-btn bg-white text-black px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAll}
              className="brutal-btn bg-[#00E070] text-black px-6 py-2.5 text-xs font-black shadow-[4px_4px_0px_#000]"
            >
              <Check className="w-4 h-4 mr-1.5" />
              CONFIRM & SAVE TO DATABASE
            </button>
          </div>

        </div>
      )}

      {/* Saved Toast Notification */}
      {orderSavedToast && (
        <div className="brutal-card bg-[#00E070] text-black p-4 text-center font-black text-sm flex items-center justify-center gap-2 border-3 border-black shadow-[4px_4px_0px_#000] animate-in fade-in">
          <CheckCircle2 className="w-5 h-5" />
          <span>ORDER & MEASUREMENTS SAVED SUCCESSFULLY TO DATABASE!</span>
        </div>
      )}

      {/* Quick Summary Pill at Bottom */}
      <div className="brutal-card-sm bg-white p-4 border-3 border-black shadow-[3px_3px_0px_#000] flex items-center justify-between text-xs font-mono font-black">
        <div>
          <span className="text-stone-500 block uppercase text-[10px]">Customers in DB</span>
          <span className="text-lg text-black">{customers.length}</span>
        </div>
        <div className="border-r-2 border-black h-8"></div>
        <div>
          <span className="text-stone-500 block uppercase text-[10px]">Active Orders</span>
          <span className="text-lg text-[#FF5555]">{orders.length}</span>
        </div>
        <div className="border-r-2 border-black h-8"></div>
        <div>
          <span className="text-stone-500 block uppercase text-[10px]">Measurements</span>
          <span className="text-lg text-black">{measurements.length}</span>
        </div>
      </div>

    </div>
  );
}
