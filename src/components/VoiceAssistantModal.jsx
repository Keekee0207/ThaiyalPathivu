import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, X, Volume2, CheckCircle2, AlertTriangle, 
  Sparkles, Calendar, DollarSign, User, ShieldCheck, 
  RotateCcw, ArrowRight, Edit3, HelpCircle, Check, Scissors, Radio 
} from 'lucide-react';
import { parseTailoringVoiceCommand, speakFeedback, detectLanguageMode } from '../utils/voiceParser';
import confetti from 'canvas-confetti';

export default function VoiceAssistantModal({
  isOpen,
  onClose,
  customers,
  onSaveOrder,
  onSaveMeasurements,
  lang
}) {
  const [isListening, setIsListening] = useState(false);
  const [speechLanguage, setSpeechLanguage] = useState('en-IN');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [parsedData, setParsedData] = useState(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0);

  const recognitionRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setSpeechSupported(false);
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = speechLanguage;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let finalTx = '';
        let interimTx = '';

        for (let i = 0; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTx += event.results[i][0].transcript + ' ';
          } else {
            interimTx += event.results[i][0].transcript;
          }
        }

        const combined = (finalTx + interimTx).trim();
        setTranscript(combined);
        setInterimTranscript(interimTx);
      };

      recognition.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        if (event.error !== 'no-speech') {
          setIsListening(false);
          stopAudioVisualizer();
        }
      };

      recognition.onend = () => {
        // Will be restarted if user hasn't explicitly stopped, or user stops
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
      stopAudioVisualizer();
    };
  }, [speechLanguage]);

  // Real-Time Audio Frequency Visualizer using Web Audio API
  const startAudioVisualizer = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioContext = new AudioCtx();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const drawWave = () => {
        if (!canvasRef.current || !analyserRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        analyserRef.current.getByteFrequencyData(dataArray);

        // Calculate average volume level
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw animated golden/plum equalizer bars
        const barCount = 20;
        const barWidth = Math.max(3, (canvas.width / barCount) - 3);
        const centerX = canvas.width / 2;

        for (let i = 0; i < barCount; i++) {
          const dataIndex = Math.floor((i / barCount) * bufferLength);
          const rawVal = dataArray[dataIndex] || 0;
          // Scale bar height to canvas
          const barHeight = Math.max(4, (rawVal / 255) * (canvas.height - 8));
          const x = i * (barWidth + 3);
          const y = (canvas.height - barHeight) / 2;

          // Gradient: antique gold to deep wine
          const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
          grad.addColorStop(0, '#C89447');
          grad.addColorStop(0.5, '#D4A359');
          grad.addColorStop(1, '#A0384B');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, 3);
          ctx.fill();
        }

        animationFrameRef.current = requestAnimationFrame(drawWave);
      };

      drawWave();
    } catch (err) {
      console.warn("Audio visualizer microphone access failed or denied:", err);
    }
  };

  const stopAudioVisualizer = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try { audioContextRef.current.close(); } catch (e) {}
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  };

  const toggleListening = () => {
    if (!speechSupported) {
      alert("Microphone speech recognition is not supported in this browser. Please type directly into the form.");
      return;
    }

    if (isListening) {
      // User tapped Stop
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      stopAudioVisualizer();
      setIsListening(false);

      if (transcript.trim()) {
        handleProcessTranscript(transcript);
      }
    } else {
      // User tapped Start
      setTranscript('');
      setInterimTranscript('');
      setParsedData(null);
      setIsReviewing(false);

      try {
        recognitionRef.current.start();
        startAudioVisualizer();
      } catch (err) {
        console.error("Failed to start speech recognition:", err);
      }
    }
  };

  const handleProcessTranscript = (textToProcess) => {
    const text = textToProcess || transcript;
    if (!text.trim()) return;

    const parsed = parseTailoringVoiceCommand(text, customers);
    setParsedData(parsed);
    setIsReviewing(true);

    const feedbackTamil = `${parsed.customerName} அவர்களின் ${parsed.garmentTitleTamil} பதிவு செய்யப்பட்டது. அட்வான்ஸ் ${parsed.advancePaid} ரூபாய்.`;
    const feedbackEn = `Order parsed for ${parsed.customerName}, ${parsed.garmentTitle}. Advance rupees ${parsed.advancePaid}.`;
    speakFeedback(lang === 'ta' ? feedbackTamil : feedbackEn, lang);
  };

  const handleUpdateMeasurement = (key, val) => {
    if (!parsedData) return;
    setParsedData({
      ...parsedData,
      measurements: {
        ...parsedData.measurements,
        [key]: val
      }
    });
  };

  const handleConfirmAndSave = () => {
    if (!parsedData) return;

    try {
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
    } catch (e) {}

    const orderPayload = {
      customerId: parsedData.matchedCustomer ? parsedData.matchedCustomer.id : `cust-${Date.now()}`,
      customerName: parsedData.customerName,
      customerPhone: parsedData.matchedCustomer ? parsedData.matchedCustomer.phone : "9840123456",
      garmentType: parsedData.garmentType,
      garmentName: parsedData.garmentTitle,
      garmentNameTamil: parsedData.garmentTitleTamil,
      stitchingPrice: parsedData.stitchingPrice,
      extrasPrice: 0,
      advancePaid: parsedData.advancePaid,
      balanceDue: parsedData.balanceDue,
      deliveryDate: parsedData.deliveryDate,
      status: 'received',
      urgency: parsedData.deliveryDayLabel.toLowerCase().includes('tomorrow') ? 'urgent' : 'normal',
      notes: `Voice registered [${parsedData.detectedLanguage}]. Measurements: ${JSON.stringify(parsedData.measurements)}`
    };

    onSaveOrder(orderPayload);

    if (parsedData.hasMeasurements) {
      onSaveMeasurements({
        customerId: orderPayload.customerId,
        customerName: orderPayload.customerName,
        garmentType: parsedData.garmentType,
        values: parsedData.measurements,
        notes: `Recorded via voice [${parsedData.detectedLanguage}].`
      });
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#2A1521]/75 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[#FFFDF9] rounded-3xl max-w-xl w-full max-h-[92vh] flex flex-col shadow-2xl border-2 border-[#D4A359] overflow-hidden">
        
        {/* Header */}
        <div className="bg-[#2A1521] text-white p-4 sm:p-5 flex items-center justify-between border-b border-[#D4A359]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FFFDF9] p-0.5 border border-[#D4A359] flex items-center justify-center overflow-hidden">
              <img 
                src="/thaiyalpathivu-logo.jpg" 
                alt="Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2 text-white">
                <span>{lang === 'ta' ? 'குரல் பதிவு' : 'Voice Dictation'}</span>
                {isListening && (
                  <span className="bg-[#2E7D32] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                    RECEIVING AUDIO
                  </span>
                )}
              </h2>
              <p className="text-xs text-[#E8DAC5] font-medium">
                {lang === 'ta' 
                  ? 'வாடிக்கையாளர் பெயர், அளவு மற்றும் தேதியை இயல்பாக பேசவும்' 
                  : 'Speak customer name, garment, measurements and date naturally'}
              </p>
            </div>
          </div>
          <button 
            onClick={() => {
              if (isListening) toggleListening();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Listening Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 bg-[#FAF6EE]">
          
          {/* Central Live Mic & Waveform Card */}
          <div className="bg-[#FFFDF9] rounded-3xl p-6 border border-[#E8DAC5] shadow-xs flex flex-col items-center text-center">
            
            {/* Live Audio Waves Visualizer Canvas */}
            <div className="w-full max-w-xs h-16 mb-4 flex items-center justify-center bg-[#FAF6EE] rounded-2xl border border-[#D4A359]/30 p-2">
              {isListening ? (
                <canvas 
                  ref={canvasRef} 
                  width={280} 
                  height={50} 
                  className="w-full h-full"
                />
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-[#8C7A70] font-medium">
                  <Radio className="w-4 h-4 text-[#C89447]" />
                  <span>Microphone ready. Tap button below to start.</span>
                </div>
              )}
            </div>

            {/* Prominent Mic Button */}
            <div className="relative mb-3">
              <button
                onClick={toggleListening}
                className={`w-24 h-24 rounded-full flex flex-col items-center justify-center shadow-xl transition transform active:scale-95 cursor-pointer border-4 ${
                  isListening 
                    ? 'bg-[#A0384B] border-[#FFFDF9] text-white animate-pulse shadow-[#A0384B]/40' 
                    : 'bg-[#2A1521] border-[#D4A359] text-[#D4A359] hover:bg-[#3D1E30]'
                }`}
              >
                {isListening ? (
                  <MicOff className="w-10 h-10 text-white" />
                ) : (
                  <Mic className="w-10 h-10 text-[#D4A359]" />
                )}
              </button>
              {isListening && (
                <span className="absolute -bottom-2.5 left-1/2 transform -translate-x-1/2 bg-[#A0384B] text-white text-[10px] font-extrabold px-3 py-0.5 rounded-full shadow-md whitespace-nowrap animate-bounce">
                  TAP TO FINISH
                </span>
              )}
            </div>

            <p className="text-sm font-bold text-[#2A1521] mt-3">
              {isListening 
                ? (lang === 'ta' ? 'குரல் கேட்கிறது... பேசி முடித்ததும் பொத்தானை அழுத்தவும்' : 'Hearing your voice... Tap button when done speaking')
                : (lang === 'ta' ? 'பேசத் தொடங்க பொத்தானை அழுத்தவும்' : 'Tap to start speaking')}
            </p>

            {/* Dialect Toggle */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs">
              <button
                onClick={() => setSpeechLanguage('en-IN')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                  speechLanguage === 'en-IN' ? 'bg-[#2A1521] text-[#D4A359] border border-[#D4A359]' : 'bg-[#FAF6EE] text-[#5A453A] border border-[#E8DAC5]'
                }`}
              >
                English / Mixed (en-IN)
              </button>
              <button
                onClick={() => setSpeechLanguage('ta-IN')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                  speechLanguage === 'ta-IN' ? 'bg-[#2A1521] text-[#D4A359] border border-[#D4A359]' : 'bg-[#FAF6EE] text-[#5A453A] border border-[#E8DAC5]'
                }`}
              >
                தமிழ் (ta-IN)
              </button>
              <button
                onClick={() => setSpeechLanguage('hi-IN')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                  speechLanguage === 'hi-IN' ? 'bg-[#2A1521] text-[#D4A359] border border-[#D4A359]' : 'bg-[#FAF6EE] text-[#5A453A] border border-[#E8DAC5]'
                }`}
              >
                हिंदी (hi-IN)
              </button>
            </div>

            {/* Real-Time Live Transcript Stream */}
            <div className="mt-4 w-full bg-[#FAF6EE] border-2 border-[#D4A359] rounded-2xl p-4 text-left min-h-[90px] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-[#2A1521] mb-1.5">
                  <span className="flex items-center gap-1.5 text-[#C89447]">
                    <Volume2 className="w-3.5 h-3.5" />
                    LIVE SPEECH STREAM:
                  </span>
                  {transcript && (
                    <span className="bg-[#D4A359]/30 text-[#2A1521] px-2 py-0.5 rounded-full font-bold text-[10px]">
                      {detectLanguageMode(transcript)}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#2A1521] font-semibold leading-relaxed">
                  {transcript ? (
                    <>
                      <span>"{transcript}"</span>
                      {isListening && (
                        <span className="inline-block w-2 h-4 ml-1 bg-[#C89447] animate-pulse align-middle"></span>
                      )}
                    </>
                  ) : (
                    <span className="text-[#8C7A70] italic">
                      {isListening 
                        ? 'Listening to microphone... Start speaking your order or measurements.' 
                        : 'Your spoken words will appear here in real-time as you speak...'}
                    </span>
                  )}
                </p>
              </div>

              {/* Process Button if user is done speaking */}
              {transcript.trim().length > 0 && !isReviewing && !isListening && (
                <div className="mt-3 pt-2 border-t border-[#E8DAC5] flex justify-end">
                  <button
                    onClick={() => handleProcessTranscript(transcript)}
                    className="px-4 py-1.5 bg-[#2A1521] hover:bg-[#3D1E30] text-[#D4A359] border border-[#D4A359]/50 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Structure Details →
                  </button>
                </div>
              )}
            </div>

          </div>

          {/* Structured Confirmation View */}
          {isReviewing && parsedData && (
            <div className="bg-[#FFFDF9] rounded-3xl p-5 border-2 border-[#D4A359] shadow-md space-y-4 animate-in fade-in">
              
              {/* Status Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#E8DAC5]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#2E7D32]" />
                  <span className="text-sm font-bold text-[#2A1521]">
                    Extracted Details (Please Confirm)
                  </span>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 bg-[#FAF6EE] text-[#2A1521] rounded-full border border-[#D4A359]/60">
                  {parsedData.detectedLanguage}
                </span>
              </div>

              {/* Parsed Fields Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-[#FAF6EE] p-2.5 rounded-xl border border-[#E8DAC5]">
                  <span className="text-[10px] font-bold text-[#8C7A70] block">CUSTOMER</span>
                  <span className="text-sm font-extrabold text-[#2A1521]">
                    {parsedData.customerName}
                  </span>
                  {parsedData.matchedCustomer ? (
                    <span className="text-[9px] block text-[#2E7D32] font-semibold">Existing Profile</span>
                  ) : (
                    <span className="text-[9px] block text-[#C89447] font-semibold">New Profile</span>
                  )}
                </div>

                <div className="bg-[#FAF6EE] p-2.5 rounded-xl border border-[#E8DAC5]">
                  <span className="text-[10px] font-bold text-[#8C7A70] block">GARMENT</span>
                  <span className="text-sm font-extrabold text-[#2A1521]">
                    {parsedData.garmentTitle}
                  </span>
                  <span className="text-[10px] block text-[#785E50] font-['Anek_Tamil']">
                    {parsedData.garmentTitleTamil}
                  </span>
                </div>

                <div className="bg-[#FAF6EE] p-2.5 rounded-xl border border-[#E8DAC5]">
                  <span className="text-[10px] font-bold text-[#8C7A70] block">DELIVERY</span>
                  <span className="text-sm font-extrabold text-[#2A1521]">
                    {parsedData.deliveryDayLabel}
                  </span>
                  <span className="text-[10px] block text-[#8C7A70]">
                    {parsedData.deliveryDate}
                  </span>
                </div>

                <div className="bg-[#FAF6EE] p-2.5 rounded-xl border border-[#E8DAC5]">
                  <span className="text-[10px] font-bold text-[#8C7A70] block">PAYMENT</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-extrabold text-[#2E7D32]">
                      ₹{parsedData.advancePaid}
                    </span>
                    <span className="text-[10px] text-[#8C7A70]">
                      / ₹{parsedData.stitchingPrice}
                    </span>
                  </div>
                  <span className="text-[10px] block text-[#A0384B] font-semibold">
                    Due: ₹{parsedData.balanceDue}
                  </span>
                </div>
              </div>

              {/* Extracted Body Measurements */}
              {parsedData.hasMeasurements ? (
                <div className="bg-[#FAF6EE] p-3.5 rounded-2xl border border-[#D4A359]/60">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#2A1521] flex items-center gap-1.5">
                      <Scissors className="w-3.5 h-3.5 text-[#C89447]" />
                      <span>Extracted Measurements (Inches):</span>
                    </span>
                    <span className="text-[10px] text-[#8C7A70]">Tap number to edit</span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {Object.entries(parsedData.measurements).map(([mKey, mVal]) => (
                      <div 
                        key={mKey}
                        className="bg-[#FFFDF9] p-2 rounded-xl border border-[#E8DAC5] text-center shadow-2xs"
                      >
                        <span className="text-[10px] uppercase font-bold text-[#8C7A70] block truncate">
                          {mKey}
                        </span>
                        <input
                          type="text"
                          value={mVal}
                          onChange={(e) => handleUpdateMeasurement(mKey, e.target.value)}
                          className="w-full text-center text-sm font-black text-[#2A1521] bg-transparent focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-[#FAF6EE] p-3 rounded-2xl border border-[#D4A359]/40 flex items-center gap-2 text-xs text-[#2A1521]">
                  <AlertTriangle className="w-4 h-4 text-[#C89447] shrink-0" />
                  <span>No measurements detected in voice command. Default garment size will be recorded.</span>
                </div>
              )}

              {/* Confirm / Save Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setIsReviewing(false);
                    setTranscript('');
                    setParsedData(null);
                  }}
                  className="px-4 py-2.5 rounded-2xl border border-[#E8DAC5] text-[#2A1521] hover:bg-[#FAF6EE] text-xs font-bold transition cursor-pointer"
                >
                  Speak Again
                </button>
                <button
                  onClick={handleConfirmAndSave}
                  className="flex-1 py-3 px-5 bg-[#2A1521] hover:bg-[#3D1E30] text-[#D4A359] border border-[#D4A359]/50 font-bold rounded-2xl text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition transform active:scale-95 cursor-pointer"
                >
                  <Check className="w-4 h-4 text-[#D4A359]" />
                  <span className="text-white">Confirm & Save to Register</span>
                </button>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
