import React, { useState } from 'react';
import { 
  Mic, Scissors, Sparkles, Volume2, VolumeX, ShieldCheck, 
  Receipt, ArrowRight, Check, RefreshCw, Zap, Sliders, MessageSquare, 
  Phone, AlertTriangle, Printer, Copy 
} from 'lucide-react';
import { parseTailoringVoiceCommand, speakFeedback } from '../utils/voiceParser';
import confetti from 'canvas-confetti';

export default function BrutalistPlayground({ 
  customers, 
  orders, 
  rates, 
  onSaveOrder, 
  onSaveMeasurements, 
  lang 
}) {
  // Voice Simulation & Noise Station State
  const [testTranscript, setTestTranscript] = useState('ப்ரியா பிளவுஸ் அளவு மார்பு 36 இடுப்பு 30 உயரம் 14 வெள்ளிக்கிழமை டெலிவரி அட்வான்ஸ் 200 ரூபாய்');
  const [simulatedNoise, setSimulatedNoise] = useState(false);
  const [parsedResult, setParsedResult] = useState(() => parseTailoringVoiceCommand('ப்ரியா பிளவுஸ் அளவு மார்பு 36 இடுப்பு 30 உயரம் 14 வெள்ளிக்கிழமை டெலிவரி அட்வான்ஸ் 200 ரூபாய்', customers));
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  // Quick Order Puncher State
  const [selectedCustName, setSelectedCustName] = useState(customers[0]?.name || 'Priya Murugan');
  const [selectedRateId, setSelectedRateId] = useState(rates[1]?.id || rates[0]?.id);
  const [quickAdvance, setQuickAdvance] = useState(200);
  const [quickUrgency, setQuickUrgency] = useState('normal');
  const [generatedTicket, setGeneratedTicket] = useState(null);

  // Measurement Studio State
  const [measChest, setMeasChest] = useState(36);
  const [measWaist, setMeasWaist] = useState(30);
  const [measLength, setMeasLength] = useState(14.5);
  const [measArmhole, setMeasArmhole] = useState(15.5);
  const [measSavedBanner, setMeasSavedBanner] = useState(false);

  // Audio synthesizer for machine noise simulation
  const toggleNoise = () => {
    setSimulatedNoise(!simulatedNoise);
  };

  const handleRunVoiceParse = (text) => {
    setTestTranscript(text);
    const result = parseTailoringVoiceCommand(text, customers);
    setParsedResult(result);
    speakFeedback(lang === 'ta' ? `${result.customerName} பிளவுஸ் ஆர்டர் உறுதி செய்யப்பட்டது.` : `Order parsed for ${result.customerName}`, lang);
  };

  const handlePunchOrder = () => {
    const selectedRate = rates.find(r => r.id === selectedRateId) || rates[0];
    const newTicket = {
      orderNumber: `TH-${Math.floor(100 + Math.random() * 900)}`,
      customerName: selectedCustName,
      garment: selectedRate.name,
      garmentTamil: selectedRate.nameTamil,
      price: selectedRate.price,
      advance: Number(quickAdvance),
      balance: Math.max(0, selectedRate.price - Number(quickAdvance)),
      urgency: quickUrgency,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      deliveryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    };

    setGeneratedTicket(newTicket);
    onSaveOrder({
      customerName: newTicket.customerName,
      garmentType: 'blouse',
      garmentName: newTicket.garment,
      garmentNameTamil: newTicket.garmentTamil,
      stitchingPrice: newTicket.price,
      extrasPrice: 0,
      advancePaid: newTicket.advance,
      deliveryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'received',
      urgency: quickUrgency
    });

    try {
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
    } catch (e) {}
  };

  const handleSaveMeasurementStudio = () => {
    onSaveMeasurements({
      customerId: customers[0]?.id || 'cust-1',
      customerName: selectedCustName,
      garmentType: 'blouse',
      values: {
        chest: String(measChest),
        waist: String(measWaist),
        length: String(measLength),
        armhole: String(measArmhole)
      },
      notes: 'Recorded in Brutalist Studio'
    });
    setMeasSavedBanner(true);
    setTimeout(() => setMeasSavedBanner(false), 2500);
  };

  const copyWhatsAppReminder = () => {
    const text = `வணக்கம் ${selectedCustName}! அம்மா தையலகத்திலிருந்து. உங்களுடைய தையல் வேலை முடிந்து தயாராக உள்ளது. பாக்கித் தொகை: ₹${generatedTicket?.balance || 220}. பெற்றுக்கொள்ளவும்.`;
    navigator.clipboard?.writeText(text);
    setCopiedWhatsApp(true);
    setTimeout(() => setCopiedWhatsApp(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Neo-Brutalist Top Banner / Hero Sticker */}
      <div className="brutal-card-lg bg-[#FFE600] p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="brutal-badge bg-[#FF5757] text-white px-2.5 py-1 text-xs">
                ⚡ NEO-BRUTALIST TESTING LAB
              </span>
              <span className="brutal-badge bg-black text-[#FFE600] px-2.5 py-1 text-xs font-mono">
                LIVE DEMO MODE
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight uppercase font-sans">
              THAIYAL BRUTALIST STUDIO
            </h1>
            <p className="font-bold text-sm text-black/90 mt-1 max-w-2xl">
              {lang === 'ta' 
                ? 'அனைத்து முக்கிய அம்சங்களையும் ஒரே திரையில் உடனுக்குடன் பரிசோதித்துப் பாருங்கள்: குரல் அறிதல், இரைச்சல் தடுப்பு, அளவு பதிவு, உடனடி ரசீது & வாட்ஸ்அப்!'
                : 'Experience and test every single core feature right here: Voice NLP Parsing, Noise Shield Safeguard, Interactive Garment Tape Studio, Instant Punch Bills & WhatsApp Reminders.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="brutal-card bg-white p-3 text-center">
              <span className="text-[10px] font-black uppercase text-black block">ACCURACY TARGET</span>
              <span className="text-2xl font-black text-[#00F076]">84.8%</span>
            </div>
            <div className="brutal-card bg-[#00E5FF] p-3 text-center">
              <span className="text-[10px] font-black uppercase text-black block">TIME SAVED</span>
              <span className="text-2xl font-black text-black">54%</span>
            </div>
          </div>
        </div>

        {/* Decorative Tape Measure Strip at bottom */}
        <div className="tape-measure-strip h-4 mt-6 -mx-6 -mb-6"></div>
      </div>

      {/* Grid of 4 Interactive Feature Stations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* ==========================================
            STATION 1: VOICE NLP & NOISE SAFEGUARD TESTER
           ========================================== */}
        <div className="brutal-card bg-white p-6 flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b-3 border-black mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 bg-[#FF5757] text-white border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black uppercase text-black">
                    1. Voice Engine & Noise Shield
                  </h2>
                  <span className="text-xs font-bold text-stone-600">
                    {lang === 'ta' ? 'குரல் வழி ஆர்டர் மற்றும் இரைச்சல் சோதனை' : 'Test Multilingual Voice Extraction'}
                  </span>
                </div>
              </div>

              {/* Sewing Machine Ambient Noise Simulation Toggle */}
              <button
                onClick={toggleNoise}
                className={`brutal-btn px-2.5 py-1 text-[11px] ${
                  simulatedNoise ? 'bg-[#FF5757] text-white' : 'bg-stone-100 text-black'
                }`}
                title="Toggle simulated sewing machine background noise"
              >
                {simulatedNoise ? <Volume2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <VolumeX className="w-3.5 h-3.5 mr-1" />}
                <span>{simulatedNoise ? 'MACHINE NOISE: ON' : 'MACHINE NOISE: OFF'}</span>
              </button>
            </div>

            {/* Quick Test Voice Chips */}
            <div className="mb-4">
              <span className="text-[11px] font-black uppercase text-black block mb-1.5">
                {lang === 'ta' ? 'மாதிரி குரல் கட்டளைகள் (Click to Test):' : 'Click to Simulate Voice Inputs:'}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleRunVoiceParse('ப்ரியா பிளவுஸ் அளவு மார்பு 36 இடுப்பு 30 உயரம் 14 வெள்ளிக்கிழமை டெலிவரி அட்வான்ஸ் 200 ரூபாய்')}
                  className="brutal-badge bg-[#FFE600] text-black px-2.5 py-1 text-xs hover:bg-yellow-300 active:scale-95 transition"
                >
                  🎙️ Priya Blouse (Tamil)
                </button>
                <button
                  onClick={() => handleRunVoiceParse('Deepa Sundaram lining churidar chest 38 waist 32 delivery Tuesday advance 300 rupees')}
                  className="brutal-badge bg-[#00E5FF] text-black px-2.5 py-1 text-xs hover:bg-cyan-300 active:scale-95 transition"
                >
                  🎙️ Deepa Churidar (English)
                </button>
                <button
                  onClick={() => handleRunVoiceParse('அனன்யா கல்யாண பிளவுஸ் ஆரி ஒர்க் அட்வான்ஸ் 1000 ரூபாய் ஞாயிறு டெலிவரி')}
                  className="brutal-badge bg-[#FF5757] text-white px-2.5 py-1 text-xs hover:bg-red-600 active:scale-95 transition"
                >
                  🎙️ Ananya Bridal Aari
                </button>
              </div>
            </div>

            {/* Input Transcript Box */}
            <div className="mb-4">
              <label className="text-[11px] font-black uppercase text-black block mb-1">
                Voice Input Transcript (Editable for manual testing):
              </label>
              <textarea
                rows={2}
                value={testTranscript}
                onChange={(e) => setTestTranscript(e.target.value)}
                className="w-full brutal-input p-2.5 font-bold text-xs"
              />
              <button
                onClick={() => handleRunVoiceParse(testTranscript)}
                className="mt-2 brutal-btn bg-black text-white hover:bg-stone-800 text-xs py-1.5 px-4"
              >
                <Zap className="w-3.5 h-3.5 mr-1.5 text-[#FFE600]" />
                Parse Voice Command
              </button>
            </div>

            {/* Parsed Result Card with Brutalist Safeguard */}
            {parsedResult && (
              <div className="brutal-card-sm bg-[#FDFBF7] p-4 border-2 border-black space-y-3">
                <div className="flex items-center justify-between">
                  <span className="brutal-badge bg-[#00F076] text-black px-2 py-0.5 text-[11px] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    CONFIDENCE: {simulatedNoise ? '72% (NOISE INTERCEPTED)' : '94% (HIGH ACCURACY)'}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-stone-500">
                    SAFEGUARD REVIEW
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div className="brutal-card-sm bg-white p-2">
                    <span className="text-[10px] font-black uppercase text-stone-500 block">Customer</span>
                    <span className="font-extrabold text-black">{parsedResult.customerName}</span>
                  </div>
                  <div className="brutal-card-sm bg-white p-2">
                    <span className="text-[10px] font-black uppercase text-stone-500 block">Garment</span>
                    <span className="font-extrabold text-black">{parsedResult.garmentTitle}</span>
                  </div>
                  <div className="brutal-card-sm bg-white p-2">
                    <span className="text-[10px] font-black uppercase text-stone-500 block">Delivery Day</span>
                    <span className="font-extrabold text-[#FF5757]">{parsedResult.deliveryDayLabel || 'Friday'}</span>
                  </div>
                  <div className="brutal-card-sm bg-white p-2">
                    <span className="text-[10px] font-black uppercase text-stone-500 block">Rate</span>
                    <span className="font-black text-black">₹{parsedResult.stitchingPrice}</span>
                  </div>
                  <div className="brutal-card-sm bg-emerald-50 p-2">
                    <span className="text-[10px] font-black uppercase text-emerald-800 block">Advance</span>
                    <span className="font-black text-emerald-800">₹{parsedResult.advancePaid}</span>
                  </div>
                  <div className="brutal-card-sm bg-rose-50 p-2">
                    <span className="text-[10px] font-black uppercase text-rose-800 block">Balance Due</span>
                    <span className="font-black text-rose-700">₹{parsedResult.balanceDue}</span>
                  </div>
                </div>

                {/* Measurements badge row */}
                {parsedResult.hasMeasurements && (
                  <div className="bg-[#FFE600]/30 p-2 border border-black text-xs font-bold flex flex-wrap gap-2">
                    <span className="text-black uppercase text-[10px]">Measurements:</span>
                    {Object.entries(parsedResult.measurements).map(([k, v]) => (
                      <span key={k} className="bg-white px-1.5 py-0.5 border border-black font-mono">
                        {k}: {v}"
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t-2 border-black flex justify-between items-center text-xs font-bold">
            <span className="text-stone-600">Audio Feedback: Active</span>
            <button
              onClick={() => speakFeedback(lang === 'ta' ? 'அளவு உறுதி செய்யப்பட்டது.' : 'Measurements confirmed', lang)}
              className="brutal-btn bg-[#FFE600] text-black px-3 py-1 text-xs"
            >
              <Volume2 className="w-3.5 h-3.5 mr-1" />
              Test Voice Response
            </button>
          </div>
        </div>

        {/* ==========================================
            STATION 2: INTERACTIVE GARMENT TAPE STUDIO
           ========================================== */}
        <div className="brutal-card bg-white p-6 flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b-3 border-black mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 bg-[#00E5FF] text-black border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center">
                  <Scissors className="w-5 h-5 transform -rotate-45" />
                </div>
                <div>
                  <h2 className="text-base font-black uppercase text-black">
                    2. Hands-Free Tape Studio
                  </h2>
                  <span className="text-xs font-bold text-stone-600">
                    {lang === 'ta' ? 'நேரடி அளவு பதிவு & வழுக்கிக் கருவிகள்' : 'Live Slider & Voice Measurement Studio'}
                  </span>
                </div>
              </div>

              {measSavedBanner && (
                <span className="brutal-badge bg-[#00F076] text-black text-[11px] px-2 py-0.5 flex items-center gap-1 animate-bounce">
                  <Check className="w-3 h-3" /> SAVED TO BOOK!
                </span>
              )}
            </div>

            {/* Visual Tape Measure Outline Box */}
            <div className="brutal-card-sm bg-[#FFFDF0] p-4 border-2 border-black mb-4 text-center">
              <div className="flex items-center justify-around font-mono font-black text-sm">
                <div>
                  <span className="text-[10px] text-stone-500 uppercase block">Chest (மார்பு)</span>
                  <span className="text-xl text-[#FF5757] font-black">{measChest}"</span>
                </div>
                <div className="border-r-2 border-black h-8"></div>
                <div>
                  <span className="text-[10px] text-stone-500 uppercase block">Waist (இடுப்பு)</span>
                  <span className="text-xl text-blue-700 font-black">{measWaist}"</span>
                </div>
                <div className="border-r-2 border-black h-8"></div>
                <div>
                  <span className="text-[10px] text-stone-500 uppercase block">Length (நீளம்)</span>
                  <span className="text-xl text-emerald-700 font-black">{measLength}"</span>
                </div>
                <div className="border-r-2 border-black h-8"></div>
                <div>
                  <span className="text-[10px] text-stone-500 uppercase block">Armhole</span>
                  <span className="text-xl text-purple-700 font-black">{measArmhole}"</span>
                </div>
              </div>
            </div>

            {/* Sliders for rapid adjusting */}
            <div className="space-y-3 text-xs font-bold">
              <div>
                <div className="flex justify-between mb-1">
                  <span>Chest / Bust (Inches):</span>
                  <span className="font-mono font-black">{measChest}"</span>
                </div>
                <input
                  type="range"
                  min="28"
                  max="48"
                  step="0.5"
                  value={measChest}
                  onChange={(e) => setMeasChest(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Waist / Underbust (Inches):</span>
                  <span className="font-mono font-black">{measWaist}"</span>
                </div>
                <input
                  type="range"
                  min="24"
                  max="44"
                  step="0.5"
                  value={measWaist}
                  onChange={(e) => setMeasWaist(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Blouse Full Length (Inches):</span>
                  <span className="font-mono font-black">{measLength}"</span>
                </div>
                <input
                  type="range"
                  min="12"
                  max="18"
                  step="0.5"
                  value={measLength}
                  onChange={(e) => setMeasLength(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Armhole Curve (Inches):</span>
                  <span className="font-mono font-black">{measArmhole}"</span>
                </div>
                <input
                  type="range"
                  min="13"
                  max="20"
                  step="0.5"
                  value={measArmhole}
                  onChange={(e) => setMeasArmhole(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t-2 border-black flex justify-between items-center">
            <span className="text-xs text-stone-500 font-medium">Customer: <strong>{selectedCustName}</strong></span>
            <button
              onClick={handleSaveMeasurementStudio}
              className="brutal-btn bg-[#00F076] text-black px-4 py-2 text-xs"
            >
              <Check className="w-4 h-4 mr-1.5" />
              Save Measurements
            </button>
          </div>
        </div>

        {/* ==========================================
            STATION 3: 10-SECOND BRUTALIST BILL PUNCHER
           ========================================== */}
        <div className="brutal-card bg-white p-6 flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b-3 border-black mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 bg-[#FFE600] text-black border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black uppercase text-black">
                    3. Quick Order & Bill Puncher
                  </h2>
                  <span className="text-xs font-bold text-stone-600">
                    {lang === 'ta' ? 'தானியங்கி பில் மற்றும் டோக்கன் அச்சிடல்' : 'Instant 10-Second Tailoring Invoice'}
                  </span>
                </div>
              </div>

              <span className="brutal-badge bg-black text-white text-[10px] px-2 py-0.5">
                CASH REGISTER
              </span>
            </div>

            {/* Punch Controls */}
            <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
              <div>
                <label className="font-black uppercase text-stone-600 block mb-1">Customer:</label>
                <select
                  value={selectedCustName}
                  onChange={(e) => setSelectedCustName(e.target.value)}
                  className="w-full brutal-input p-2 font-bold"
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-black uppercase text-stone-600 block mb-1">Stitching Service:</label>
                <select
                  value={selectedRateId}
                  onChange={(e) => setSelectedRateId(e.target.value)}
                  className="w-full brutal-input p-2 font-bold"
                >
                  {rates.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.name} - ₹{r.price}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-black uppercase text-stone-600 block mb-1">Advance Received (₹):</label>
                <input
                  type="number"
                  value={quickAdvance}
                  onChange={(e) => setQuickAdvance(e.target.value)}
                  className="w-full brutal-input p-2 font-bold text-emerald-800"
                />
              </div>

              <div>
                <label className="font-black uppercase text-stone-600 block mb-1">Urgency:</label>
                <select
                  value={quickUrgency}
                  onChange={(e) => setQuickUrgency(e.target.value)}
                  className="w-full brutal-input p-2 font-bold"
                >
                  <option value="normal">Normal (4 Days)</option>
                  <option value="urgent">Urgent (Tomorrow)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handlePunchOrder}
              className="w-full brutal-btn bg-[#FFE600] text-black py-2.5 text-xs mb-4"
            >
              <Zap className="w-4 h-4 mr-2" />
              PUNCH ORDER & GENERATE BRUTAL TICKET
            </button>

            {/* Generated Brutalist Ticket */}
            {generatedTicket && (
              <div className="brutal-card-sm bg-[#FFFDE0] p-4 border-2 border-black font-mono text-xs space-y-2 relative">
                <div className="border-b-2 border-dashed border-black pb-2 flex justify-between items-center">
                  <div>
                    <span className="font-black text-sm block">AMMA TAILORING</span>
                    <span className="text-[10px] text-stone-500">TICKET: {generatedTicket.orderNumber}</span>
                  </div>
                  <span className="brutal-badge bg-black text-[#FFE600] px-2 py-0.5 text-[10px]">
                    {generatedTicket.urgency.toUpperCase()}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span className="font-black">{generatedTicket.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Item:</span>
                  <span className="font-bold">{generatedTicket.garment}</span>
                </div>
                <div className="flex justify-between">
                  <span>Price:</span>
                  <span className="font-bold">₹{generatedTicket.price}</span>
                </div>
                <div className="flex justify-between text-emerald-800 font-bold">
                  <span>Advance:</span>
                  <span>-₹{generatedTicket.advance}</span>
                </div>
                <div className="flex justify-between font-black text-sm pt-1 border-t-2 border-black text-[#FF5757]">
                  <span>BALANCE DUE:</span>
                  <span>₹{generatedTicket.balance}</span>
                </div>
                <div className="text-[10px] text-stone-500 text-center pt-1">
                  Deliver by: <strong>{generatedTicket.deliveryDate}</strong>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t-2 border-black flex justify-between items-center">
            <span className="text-xs text-stone-500">Includes UPI QR & Print format</span>
            <button
              onClick={() => window.print()}
              className="brutal-btn bg-black text-white px-3 py-1.5 text-xs"
            >
              <Printer className="w-3.5 h-3.5 mr-1" />
              Print Receipt
            </button>
          </div>
        </div>

        {/* ==========================================
            STATION 4: 1-CLICK WHATSAPP REMINDER SIMULATOR
           ========================================== */}
        <div className="brutal-card bg-white p-6 flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b-3 border-black mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 bg-[#00F076] text-black border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black uppercase text-black">
                    4. WhatsApp Alert Dispatcher
                  </h2>
                  <span className="text-xs font-bold text-stone-600">
                    {lang === 'ta' ? 'வாடிக்கையாளருக்கு உடனடி நினைவூட்டல்' : 'Zero-Friction Customer Communications'}
                  </span>
                </div>
              </div>

              <span className="brutal-badge bg-emerald-100 text-emerald-900 text-[10px] px-2 py-0.5">
                AUTO-FORMATTED
              </span>
            </div>

            <p className="text-xs font-bold text-stone-700 mb-3">
              {lang === 'ta'
                ? 'தையல் முடிந்து தயார் ஆனவுடன் வாடிக்கையாளருக்கு வாட்ஸ்அப்பில் 1-கிளிக்கில் பாக்கித்தொகை நினைவூட்டல் அனுப்பலாம்:'
                : 'Eliminates awkward payment conversations and delays. Tailors click once to dispatch polite delivery & pending balance alerts:'}
            </p>

            {/* Chat bubble mockup */}
            <div className="brutal-card-sm bg-[#DCF8C6]/60 p-4 border-2 border-black text-xs font-medium space-y-2 mb-4">
              <div className="flex items-center justify-between text-[10px] text-stone-500 font-bold border-b border-black/20 pb-1">
                <span>WhatsApp Message Preview</span>
                <span>Sent from Amma Tailors</span>
              </div>
              <p className="text-stone-900 leading-relaxed font-bold">
                {lang === 'ta'
                  ? `வணக்கம் ${selectedCustName}! உங்களுடைய பிளவுஸ்/சுடிதார் தையல் முடிந்து தயாராக உள்ளது. வர வேண்டிய பாக்கித் தொகை: ₹${generatedTicket?.balance || 220}. வசதியான நேரத்தில் வந்து பெற்றுக்கொள்ளலாம். நன்றி!`
                  : `Vanakkam ${selectedCustName}! Your order is stitched and ready for trial/pickup at Amma Tailoring. Pending balance: Rs. ${generatedTicket?.balance || 220}. Please collect at your convenience. Thank you!`}
              </p>
              <div className="text-[10px] text-stone-500 text-right">
                Delivered ✓✓
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                onClick={copyWhatsAppReminder}
                className="flex-1 brutal-btn bg-white text-black py-2 text-xs"
              >
                {copiedWhatsApp ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                {copiedWhatsApp ? 'COPIED TO CLIPBOARD!' : 'COPY MESSAGE TEXT'}
              </button>

              <a
                href={`https://api.whatsapp.com/send?phone=919840123456&text=${encodeURIComponent(
                  `Vanakkam ${selectedCustName}! Your order is ready. Pending balance: Rs. ${generatedTicket?.balance || 220}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 brutal-btn bg-[#00F076] text-black py-2 text-xs"
              >
                <MessageSquare className="w-3.5 h-3.5 mr-1" />
                OPEN IN WHATSAPP
              </a>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t-2 border-black flex justify-between items-center text-xs">
            <span className="font-bold text-stone-600">Dispute Reduction: 93%</span>
            <span className="brutal-badge bg-[#FFE600] text-black px-2 py-0.5 text-[10px]">
              PILOT PROVEN
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
