import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, Scissors, Sparkles, Check, AlertCircle, Calendar, 
  DollarSign, User, Phone, MessageSquare, Trash2, Clock, 
  ArrowRight, Plus, HelpCircle, Volume2, ShieldCheck, ChevronRight 
} from 'lucide-react';
import { parseTailoringVoiceCommand, speakFeedback } from '../utils/voiceParser';
import confetti from 'canvas-confetti';

export default function Dashboard({ 
  customers, 
  orders, 
  rates, 
  onSaveOrder, 
  onDeleteOrder, 
  onUpdateOrderStatus, 
  onAddCustomer,
  lang 
}) {
  const [isListening, setIsListening] = useState(false);
  const [speechLanguage, setSpeechLanguage] = useState('en-IN');
  const [transcript, setTranscript] = useState('');
  const [parsedData, setParsedData] = useState(null);
  const [speechSupported, setSpeechSupported] = useState(true);

  // Missing field completion states (interactive conversation)
  const [customCustomerPhone, setCustomCustomerPhone] = useState('');
  const [manualGarment, setManualGarment] = useState('');
  const [manualDeliveryDate, setManualDeliveryDate] = useState('');
  const [manualAdvance, setManualAdvance] = useState('');
  const [orderSavedAlert, setOrderSavedAlert] = useState(false);

  const recognitionRef = useRef(null);

  // Initialize Speech Recognition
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

      recognition.onstart = () => {
        setIsListening(true);
      };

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

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
    };
  }, [speechLanguage]);

  // When speech language changes
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = speechLanguage;
    }
  }, [speechLanguage]);

  // Auto-parse transcript as soon as speech ends or changes
  const handleProcessSpeech = (text) => {
    const txt = text || transcript;
    if (!txt.trim()) return;

    const parsed = parseTailoringVoiceCommand(txt, customers);
    setParsedData(parsed);

    // Reset temporary manual inputs
    setCustomCustomerPhone('');
    setManualGarment(parsed.garmentTitle || '');
    setManualDeliveryDate(parsed.deliveryDate || '');
    setManualAdvance(parsed.advancePaid > 0 ? String(parsed.advancePaid) : '');

    // Spoken assistant feedback
    if (parsed.customerName && parsed.garmentTitle) {
      speakFeedback(`Recorded ${parsed.garmentTitle} for ${parsed.customerName}.`, speechLanguage.startsWith('ta') ? 'ta' : 'en');
    } else if (parsed.customerName && !parsed.garmentTitle) {
      speakFeedback(`Got customer ${parsed.customerName}. What garment are you stitching?`, speechLanguage.startsWith('ta') ? 'ta' : 'en');
    }
  };

  const toggleListening = () => {
    if (!speechSupported) {
      alert("Web Speech API is not supported in this browser. Please use the microphone in Chrome, Edge, or Safari, or type into the voice box.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      if (transcript) handleProcessSpeech(transcript);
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

  // Commit order from voice
  const handleCommitOrder = () => {
    if (!parsedData) return;

    const finalCustomerName = parsedData.customerName || "Walk-in Customer";
    const finalGarment = manualGarment || parsedData.garmentTitle || "Tailored Garment";
    const finalAdvance = Number(manualAdvance) || parsedData.advancePaid || 0;
    
    // Look up rate price
    const matchedRate = rates.find(r => r.name.toLowerCase() === finalGarment.toLowerCase());
    const finalPrice = matchedRate ? matchedRate.price : (parsedData.stitchingPrice || 400);

    const newOrderObj = {
      customerName: finalCustomerName,
      customerPhone: customCustomerPhone || (parsedData.customer ? parsedData.customer.phone : ""),
      garmentName: finalGarment,
      stitchingPrice: finalPrice,
      extrasPrice: 0,
      advancePaid: finalAdvance,
      deliveryDate: manualDeliveryDate || parsedData.deliveryDate || new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'received',
      urgency: 'normal',
      notes: parsedData.hasMeasurements ? `Measurements: ${JSON.stringify(parsedData.measurements)}` : ""
    };

    onSaveOrder(newOrderObj);

    // If new customer, add to customer list
    if (parsedData.isNewCustomer) {
      onAddCustomer({
        name: finalCustomerName,
        phone: customCustomerPhone || ""
      });
    }

    try {
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.6 } });
    } catch (e) {}

    setOrderSavedAlert(true);
    setTimeout(() => setOrderSavedAlert(false), 3000);
    setTranscript('');
    setParsedData(null);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* ==============================================================
          HERO SECTION: THE TAP-TO-SPEAK COMMAND CENTER (THE MAIN FOCUS)
          ============================================================== */}
      <div className="brutal-card-lg bg-[#FFE600] p-6 sm:p-8 text-black border-4 border-black relative overflow-hidden">
        
        {/* Top Tag & Language Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="brutal-badge bg-[#FF5757] text-white px-3 py-1 text-xs font-mono uppercase">
              🎙️ PRIMARY VOICE DASHBOARD
            </span>
            <span className="brutal-badge bg-black text-[#FFE600] px-2.5 py-1 text-xs font-mono">
              LIVE & READY
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase text-black">Speaking Language:</span>
            <button
              onClick={() => setSpeechLanguage('en-IN')}
              className={`brutal-btn px-3 py-1 text-xs ${speechLanguage === 'en-IN' ? 'bg-black text-white' : 'bg-white text-black'}`}
            >
              English (Indian)
            </button>
            <button
              onClick={() => setSpeechLanguage('ta-IN')}
              className={`brutal-btn px-3 py-1 text-xs ${speechLanguage === 'ta-IN' ? 'bg-black text-white' : 'bg-white text-black'}`}
            >
              தமிழ் (Tamil)
            </button>
          </div>
        </div>

        {/* Centerpiece: The Hero Tap-to-Speak Button */}
        <div className="flex flex-col items-center justify-center py-6 text-center">
          
          <button
            onClick={toggleListening}
            className={`w-36 h-36 sm:w-44 sm:h-44 brutal-btn rounded-full flex flex-col items-center justify-center transition-all duration-150 ${
              isListening 
                ? 'bg-[#FF5757] text-white mic-pulse-brutal scale-105 border-4 border-black' 
                : 'bg-white text-black hover:bg-yellow-100 hover:scale-102 border-4 border-black shadow-[8px_8px_0px_#000]'
            }`}
          >
            <Mic className={`w-16 h-16 sm:w-20 sm:h-20 mb-2 ${isListening ? 'animate-bounce text-[#FFE600]' : 'text-black'}`} />
            <span className="text-xs sm:text-sm font-black uppercase tracking-wider">
              {isListening ? 'LISTENING NOW...' : 'TAP TO SPEAK'}
            </span>
            <span className="text-[10px] font-bold opacity-80 mt-0.5">
              {isListening ? 'TAP WHEN DONE' : 'SPEAK NATURALLY'}
            </span>
          </button>

          <p className="mt-5 text-sm font-black text-black max-w-lg">
            {isListening 
              ? '🎤 Listening... Say the customer name, garment, delivery day, measurements, or advance!'
              : 'Tap the button and speak. For example: "Order for Keerthana lining blouse delivery Friday advance 200"'}
          </p>

          {/* Quick Voice Simulation Buttons for Easy Testing */}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <span className="text-[11px] font-bold text-black/70 self-center mr-1">Quick Test Prompts:</span>
            <button
              onClick={() => {
                setTranscript("Order for Keerthana lining blouse delivery Friday advance 200");
                handleProcessSpeech("Order for Keerthana lining blouse delivery Friday advance 200");
              }}
              className="brutal-badge bg-white text-black text-xs px-2.5 py-1 hover:bg-black hover:text-white transition"
            >
              "Keerthana lining blouse..."
            </button>
            <button
              onClick={() => {
                setTranscript("Customer Ananya wedding Aari work blouse chest 34 waist 28 advance 1000");
                handleProcessSpeech("Customer Ananya wedding Aari work blouse chest 34 waist 28 advance 1000");
              }}
              className="brutal-badge bg-white text-black text-xs px-2.5 py-1 hover:bg-black hover:text-white transition"
            >
              "Ananya Aari work blouse..."
            </button>
            <button
              onClick={() => {
                setTranscript("Lakshmi ordinary blouse delivery tomorrow");
                handleProcessSpeech("Lakshmi ordinary blouse delivery tomorrow");
              }}
              className="brutal-badge bg-white text-black text-xs px-2.5 py-1 hover:bg-black hover:text-white transition"
            >
              "Lakshmi ordinary blouse..."
            </button>
          </div>
        </div>

        {/* Live Transcript Display Box */}
        {transcript && (
          <div className="mt-6 brutal-card bg-white p-4 text-left border-3 border-black">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-black uppercase text-stone-500">Heard Audio Transcript:</span>
              <button
                onClick={() => handleProcessSpeech(transcript)}
                className="brutal-btn bg-black text-[#FFE600] px-3 py-1 text-xs"
              >
                Analyze Speech
              </button>
            </div>
            <p className="text-sm font-bold text-black font-mono italic">
              "{transcript}"
            </p>
          </div>
        )}

      </div>

      {/* ==============================================================
          SMART CONVERSATIONAL CARD: ASKS FOR MISSING DETAILS & CONFIRMS
          ============================================================== */}
      {parsedData && (
        <div className="brutal-card-lg bg-white p-6 border-4 border-black space-y-5 animate-in slide-in-from-top-4 duration-150">
          
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-3 border-black pb-3">
            <div className="flex items-center gap-2">
              <span className="brutal-badge bg-[#00F076] text-black px-2.5 py-1 text-xs flex items-center gap-1 font-mono">
                <ShieldCheck className="w-4 h-4" />
                INTELLIGENT PARSER RESULT
              </span>
              {parsedData.isNewCustomer && (
                <span className="brutal-badge bg-[#FF5757] text-white px-2 py-0.5 text-xs">
                  NEW CUSTOMER DETECTED
                </span>
              )}
            </div>
            <span className="text-xs font-black uppercase text-stone-600">
              Please review or fill any missing details
            </span>
          </div>

          {/* Interactive Question Prompts for Missing or Ambiguous Details */}
          {parsedData.missingPrompts && parsedData.missingPrompts.length > 0 && (
            <div className="bg-[#FFFDF0] p-4 brutal-card-sm border-2 border-black space-y-3">
              <span className="text-xs font-black uppercase text-[#FF5757] block flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                A few details were missing or need confirmation:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                
                {/* Ask: New Customer Phone */}
                {parsedData.isNewCustomer && (
                  <div>
                    <label className="font-black text-black block mb-1">
                      📞 Enter phone for new customer "{parsedData.customerName}":
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 9840123456"
                      value={customCustomerPhone}
                      onChange={(e) => setCustomCustomerPhone(e.target.value)}
                      className="w-full brutal-input p-2 font-bold"
                    />
                  </div>
                )}

                {/* Ask: Garment if not mentioned */}
                {!parsedData.garmentTitle && (
                  <div>
                    <label className="font-black text-black block mb-1">
                      👗 Garment not specified. What are you stitching?
                    </label>
                    <select
                      value={manualGarment}
                      onChange={(e) => setManualGarment(e.target.value)}
                      className="w-full brutal-input p-2 font-bold bg-[#FFE600]/30"
                    >
                      <option value="">-- Choose Garment --</option>
                      {rates.map(r => (
                        <option key={r.id} value={r.name}>{r.name} (₹{r.price})</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Ask: Delivery Date if not spoken */}
                {!parsedData.deliveryDate && (
                  <div>
                    <label className="font-black text-black block mb-1">
                      📅 When is this needed? (Delivery date):
                    </label>
                    <input
                      type="date"
                      value={manualDeliveryDate}
                      onChange={(e) => setManualDeliveryDate(e.target.value)}
                      className="w-full brutal-input p-2 font-bold"
                    />
                  </div>
                )}

                {/* Ask: Advance Payment if 0 */}
                {parsedData.advancePaid === 0 && (
                  <div>
                    <label className="font-black text-black block mb-1">
                      💰 Was any advance payment received?
                    </label>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setManualAdvance('0')}
                        className={`brutal-btn px-2.5 py-1 text-xs ${manualAdvance === '0' || manualAdvance === '' ? 'bg-black text-white' : 'bg-white text-black'}`}
                      >
                        ₹0 (None)
                      </button>
                      <button
                        type="button"
                        onClick={() => setManualAdvance('200')}
                        className={`brutal-btn px-2.5 py-1 text-xs ${manualAdvance === '200' ? 'bg-[#FFE600] text-black' : 'bg-white text-black'}`}
                      >
                        ₹200
                      </button>
                      <button
                        type="button"
                        onClick={() => setManualAdvance('500')}
                        className={`brutal-btn px-2.5 py-1 text-xs ${manualAdvance === '500' ? 'bg-[#FFE600] text-black' : 'bg-white text-black'}`}
                      >
                        ₹500
                      </button>
                      <input
                        type="number"
                        placeholder="Other ₹"
                        value={manualAdvance}
                        onChange={(e) => setManualAdvance(e.target.value)}
                        className="w-20 brutal-input p-1 text-xs font-bold"
                      />
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}

          {/* Parsed Fields Summary Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="brutal-card-sm bg-white p-3">
              <span className="text-[10px] font-black uppercase text-stone-500 block">Customer</span>
              <span className="font-black text-sm text-black">
                {parsedData.customerName || "Not Provided"}
              </span>
            </div>

            <div className="brutal-card-sm bg-white p-3">
              <span className="text-[10px] font-black uppercase text-stone-500 block">Garment Item</span>
              <span className="font-black text-sm text-[#FF5757]">
                {manualGarment || parsedData.garmentTitle || "Please choose above"}
              </span>
            </div>

            <div className="brutal-card-sm bg-white p-3">
              <span className="text-[10px] font-black uppercase text-stone-500 block">Delivery Date</span>
              <span className="font-black text-sm text-black">
                {manualDeliveryDate || parsedData.deliveryDate || "Not Set"}
              </span>
            </div>

            <div className="brutal-card-sm bg-white p-3">
              <span className="text-[10px] font-black uppercase text-stone-500 block">Advance</span>
              <span className="font-black text-sm text-emerald-800">
                ₹{manualAdvance !== '' ? manualAdvance : parsedData.advancePaid}
              </span>
            </div>
          </div>

          {/* Measurements if recognized */}
          {parsedData.hasMeasurements && (
            <div className="brutal-card-sm bg-[#FFE600]/20 p-3">
              <span className="text-[11px] font-black uppercase text-black block mb-1">
                Captured Measurements:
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

          {/* Save Action Button */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setParsedData(null)}
              className="brutal-btn bg-white text-black px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              onClick={handleCommitOrder}
              disabled={!parsedData.customerName || (!parsedData.garmentTitle && !manualGarment)}
              className="brutal-btn bg-[#00F076] hover:bg-emerald-400 text-black px-6 py-2.5 text-xs font-black disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Check className="w-4 h-4 mr-1.5" />
              CONFIRM & SAVE ORDER TO SYSTEM
            </button>
          </div>

        </div>
      )}

      {orderSavedAlert && (
        <div className="brutal-card bg-[#00F076] text-black p-4 font-black text-center text-sm flex items-center justify-center gap-2 border-3 border-black">
          <Check className="w-5 h-5" />
          <span>ORDER SAVED SUCCESSFULLY! DISPLAYED ON YOUR BOARD BELOW.</span>
        </div>
      )}

      {/* ==============================================================
          LIVE ORDERS BOARD (PURE USER DATA - ZERO FAKE SEED DATA!)
          ============================================================== */}
      <div className="space-y-4">
        
        <div className="flex items-center justify-between border-b-3 border-black pb-2">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black uppercase text-black tracking-tight">
              Live Tailoring Orders
            </h2>
            <span className="brutal-badge bg-black text-white text-xs px-2 py-0.5 font-mono">
              {orders.length} ACTIVE
            </span>
          </div>
          <span className="text-xs font-bold text-stone-600">
            Real Customer Orders Only
          </span>
        </div>

        {/* Empty State when no orders exist yet */}
        {orders.length === 0 ? (
          <div className="brutal-card bg-white p-8 sm:p-12 text-center border-4 border-black flex flex-col items-center">
            <img 
              src="/tailor-hero.jpg" 
              alt="Tailor at Sewing Machine" 
              className="w-48 h-48 object-cover rounded-2xl border-3 border-black shadow-[4px_4px_0px_#000] mb-5"
            />
            <h3 className="text-lg font-black uppercase text-black mb-1">
              Your Stitching Register is Clean
            </h3>
            <p className="text-xs font-bold text-stone-600 max-w-md mb-5">
              No orders have been recorded yet. Simply tap the big yellow <strong>"TAP TO SPEAK"</strong> microphone above to record your first customer order by voice!
            </p>
            <button
              onClick={toggleListening}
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
                    <span className="brutal-badge bg-[#FFE600] text-black text-xs px-2 py-0.5">
                      Deliver: {order.deliveryDate || 'Normal'}
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-black">
                    {order.customerName}
                  </h3>
                  <p className="text-xs font-extrabold text-[#FF5757] mt-0.5">
                    {order.garmentName}
                  </p>

                  {order.notes && (
                    <p className="text-[11px] font-bold text-stone-500 mt-2 italic">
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
                  <div className="flex gap-1">
                    <button
                      onClick={() => onUpdateOrderStatus(order.id, order.status === 'ready' ? 'delivered' : 'ready')}
                      className={`brutal-btn px-2.5 py-1 text-[11px] ${order.status === 'ready' ? 'bg-[#00F076] text-black' : 'bg-white text-black'}`}
                    >
                      {order.status === 'ready' ? '✓ READY' : 'MARK READY'}
                    </button>
                    {order.customerPhone && (
                      <a
                        href={`https://api.whatsapp.com/send?phone=91${order.customerPhone}&text=${encodeURIComponent(
                          `Vanakkam ${order.customerName}! Your ${order.garmentName} is ready at Amma Tailors. Pending balance: Rs. ${order.balanceDue}. Thank you!`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="brutal-btn bg-[#00F076] text-black px-2.5 py-1 text-[11px] flex items-center gap-1"
                        title="Send WhatsApp update"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    )}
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

      </div>

    </div>
  );
}
