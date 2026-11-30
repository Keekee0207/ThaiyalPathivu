import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, Scissors, Mic, MicOff, Save, Sparkles, User, 
  Calendar, Check, HelpCircle, ArrowRight, Volume2, Eye, 
  RotateCw, Layers, Compass, Info, CheckCircle2
} from 'lucide-react';
import { translations } from '../data/translations';
import { normalizeSpokenNumbers, extractMeasurementsWispr, speakFeedback } from '../utils/voiceParser';

export default function MeasurementBook({ 
  measurements, 
  customers, 
  onSaveMeasurements, 
  lang 
}) {
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [garmentType, setGarmentType] = useState('blouse');
  const [blouseView, setBlouseView] = useState('front'); // 'front' | 'back'
  const [churidarView, setChuridarView] = useState('top'); // 'top' | 'bottom'
  const [activeField, setActiveField] = useState(null); // Key of highlighted/hovered measurement
  const [isListening, setIsListening] = useState(false);
  const [dictationTranscript, setDictationTranscript] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [recentlyFilledKeys, setRecentlyFilledKeys] = useState([]);
  const recognitionRef = useRef(null);
  const inputRefs = useRef({});

  const [measurementForm, setMeasurementForm] = useState({
    length: '14.5',
    chest: '36.0',
    waist: '30.0',
    shoulder: '14.0',
    sleeveLength: '10.5',
    sleeveRound: '11.5',
    frontNeck: '6.5',
    backNeck: '9.0',
    armhole: '15.5',
    apexDot: '9.5',
    topLength: '40.0',
    bottomLength: '38.0',
    bottomWaist: '32.0',
    hip: '40.0',
    thigh: '24.0',
    ankle: '13.0'
  });
  const [notes, setNotes] = useState('');

  // Garment field definitions
  const blouseFields = [
    { key: 'length', label: 'Full Length', labelTa: 'முழு உயரம் (நீளம்)', tip: 'Shoulder peak to bottom hem band', default: '14.5', view: 'both' },
    { key: 'chest', label: 'Chest / Bust', labelTa: 'மார்பு சுற்றளவு', tip: 'Across the fullest part of bust', default: '36.0', view: 'front' },
    { key: 'waist', label: 'Waist / Underbust', labelTa: 'இடுப்பு பட்டி சுற்றளவு', tip: 'Where blouse band sits snugly', default: '30.0', view: 'both' },
    { key: 'shoulder', label: 'Shoulder Width', labelTa: 'தோள் அகலம்', tip: 'Bone to bone across back shoulder', default: '14.0', view: 'both' },
    { key: 'sleeveLength', label: 'Sleeve Length', labelTa: 'கை நீளம்', tip: 'Shoulder point to desired sleeve edge', default: '10.5', view: 'both' },
    { key: 'sleeveRound', label: 'Sleeve Round', labelTa: 'கை சுற்றளவு (Cuff)', tip: 'Circumference around bicep / elbow', default: '11.5', view: 'both' },
    { key: 'armhole', label: 'Armhole', labelTa: 'ஆர்ம்ஹோல் வளைவு', tip: 'Comfortable underarm curve fit', default: '15.5', view: 'both' },
    { key: 'frontNeck', label: 'Front Neck Depth', labelTa: 'முன் கழுத்து இறக்கம்', tip: 'Shoulder seam to front neck dip', default: '6.5', view: 'front' },
    { key: 'backNeck', label: 'Back Neck Depth', labelTa: 'பின் கழுத்து இறக்கம்', tip: 'Shoulder seam down spine to back dip', default: '9.0', view: 'back' },
    { key: 'apexDot', label: 'Bust Dot / Apex', labelTa: 'டாட் பாயிண்ட் (Apex)', tip: 'Shoulder seam down to bust peak', default: '9.5', view: 'front' }
  ];

  const churidarFields = [
    { key: 'topLength', label: 'Top / Kurta Length', labelTa: 'டாப் முழு உயரம்', tip: 'Shoulder to below knee / hem', default: '40.0', view: 'top' },
    { key: 'chest', label: 'Chest Round', labelTa: 'மார்பு சுற்றளவு', tip: 'Full chest circumference with ease', default: '38.0', view: 'top' },
    { key: 'waist', label: 'Waist Round', labelTa: 'இடுப்பு சுற்றளவு', tip: 'Natural waist curve indentation', default: '32.0', view: 'top' },
    { key: 'hip', label: 'Hip Round / Chaak', labelTa: 'சீட் / ஹிப் சுற்றளவு', tip: 'Widest hip line where side slits start', default: '40.0', view: 'top' },
    { key: 'shoulder', label: 'Shoulder Width', labelTa: 'தோள் அகலம்', tip: 'Shoulder tip to tip across back', default: '14.5', view: 'top' },
    { key: 'sleeveLength', label: 'Sleeve Length', labelTa: 'கை நீளம்', tip: '3/4th, elbow, or full sleeve length', default: '16.0', view: 'top' },
    { key: 'bottomLength', label: 'Salwar / Pant Length', labelTa: 'பேண்ட் முழு நீளம்', tip: 'Waist down to ankle bone', default: '38.0', view: 'bottom' },
    { key: 'bottomWaist', label: 'Salwar Waist', labelTa: 'பேண்ட் இடுப்பு', tip: 'Elastic or drawstring waistband', default: '34.0', view: 'bottom' },
    { key: 'thigh', label: 'Thigh Round', labelTa: 'தொடை சுற்றளவு', tip: 'Full upper thigh circumference', default: '24.0', view: 'bottom' },
    { key: 'ankle', label: 'Ankle / Hem (Mori)', labelTa: 'கால் கீழ் சுற்றளவு (மோரி)', tip: 'Ankle opening bottom circumference', default: '13.0', view: 'bottom' }
  ];

  const activeFields = garmentType === 'blouse' ? blouseFields : churidarFields;
  const currentCustomer = customers.find(c => c.id === selectedCustomerId) || customers[0];

  // Tailoring guidance descriptions based on active highlighted field
  const getAnatomyGuidance = () => {
    if (!activeField) {
      return {
        title: lang === 'ta' ? 'தையல் வரைபட வழிகாட்டி' : 'Interactive Garment Blueprint',
        desc: lang === 'ta'
          ? 'மேலே உள்ள வரைபடத்தில் எந்த அளவீட்டையும் கிளிக் செய்தால், அல்லது வலதுபுறம் உள்ள பெட்டியில் உள்ளிட்டால், அந்த அளவு தங்கக் கோடாக ஒளிரும்.'
          : 'Hover or click any dimension line on the mannequin blueprint to focus the input field. Values update in real time with voice or keyboard.'
      };
    }

    const guides = {
      chest: {
        title: lang === 'ta' ? 'மார்பு சுற்றளவு (Chest / Bust)' : 'Chest / Bust Measurement',
        desc: lang === 'ta'
          ? 'மார்பின் மிக உயரமான புள்ளியில் டேப்பை தளர்வாக சுற்றி எடுக்கவும். பிளவுஸுக்கு +0.5" லூஸ் போதுமானது; சுடிதாருக்கு +2" முதல் +3" தளர்வு சேர்க்கவும்.'
          : 'Measure around the fullest part of the bust keeping tape parallel to the floor. Add 0.5" ease for saree blouse and 2–3" ease for kurtis.'
      },
      waist: {
        title: lang === 'ta' ? 'இடுப்பு சுற்றளவு (Waist / Patti)' : 'Waist / Underbust Band',
        desc: lang === 'ta'
          ? 'பிளவுஸ் பட்டி அமரும் கீழ் மார்பு பகுதி. இறுக்கமாக அளவிடவும், அப்போதுதான் பிளவுஸ் மேலே ஏறாமல் சரியாக பிடிக்கும்.'
          : 'For saree blouse: tight underbust line where waist belt (patti) secures. For kurti: natural waist bend curve.'
      },
      length: {
        title: lang === 'ta' ? 'முழு உயரம் (Full Length)' : 'Full Blouse Length',
        desc: lang === 'ta'
          ? 'தோளின் உச்சியில் இருந்து இடுப்பின் கீழ் விளிம்பு வரை உள்ள செங்குத்து நீளம். வழக்கமாக 13.5" முதல் 15.5" வரை.'
          : 'Vertical length from highest shoulder point down over bust point to desired bottom waist hem (standard: 13.5"–15.5").'
      },
      shoulder: {
        title: lang === 'ta' ? 'தோள் அகலம் (Shoulder Width)' : 'Shoulder Tip-to-Tip',
        desc: lang === 'ta'
          ? 'ஒரு தோள் எலும்பிலிருந்து அடுத்த தோள் எலும்பு வரை முதுகின் வழியே எடுக்கவும். டீப் கழுத்துக்கு 0.5" குறைக்கலாம்.'
          : 'Across back bone to bone. Deduct 0.5" for deep back necks to prevent shoulder strap slipping.'
      },
      frontNeck: {
        title: lang === 'ta' ? 'முன் கழுத்து இறக்கம் (Front Neck)' : 'Front Neck Depth',
        desc: lang === 'ta'
          ? 'தோளின் உச்சி தையலில் இருந்து கீழ்நோக்கி செங்குத்தாக அளவிடவும். பொதுவான அளவு 6.0" முதல் 7.0" வரை.'
          : 'Vertical drop from shoulder neck point to front neckline center (standard: 6.0"–7.0").'
      },
      backNeck: {
        title: lang === 'ta' ? 'பின் கழுத்து இறக்கம் (Back Neck)' : 'Back Neck Depth',
        desc: lang === 'ta'
          ? 'முதுகெலும்பு வழியே தோளிலிருந்து கீழ் வரை. 9.5" க்கு மேல் போனால் தோள் நழுவாமல் இருக்க லட்கன் கயிறு (Dori) தைக்கவும்.'
          : 'Vertical drop down the spine. If depth > 9.5", recommend adding dori tassel ties to prevent shoulder drop.'
      },
      apexDot: {
        title: lang === 'ta' ? 'டாட் பாயிண்ட் (Apex / Bust Point)' : 'Apex / Bust Peak Point',
        desc: lang === 'ta'
          ? 'தோள் உச்சியில் இருந்து மார்பின் மையப் புள்ளி வரை. பிரின்சஸ் கட் மற்றும் கப் தையலுக்கு இதுவே மிக முக்கிய அளவு.'
          : 'Shoulder neck point down to the apex of the bust. Critical for princess cut seams and katori shaping.'
      },
      armhole: {
        title: lang === 'ta' ? 'ஆர்ம்ஹோல் வளைவு (Armhole)' : 'Armhole Curve Circumference',
        desc: lang === 'ta'
          ? 'தோள் மற்றும் அக்குளை சுற்றி தளர்வாக அளவிடவும். சுருக்கங்கள் விழாமல் சரியான ஃபிட்டிங் கிடைக்க இது அவசியம்.'
          : 'Around the armpit and over the shoulder bone. Crucial for crease-free armhole curve.'
      },
      sleeveLength: {
        title: lang === 'ta' ? 'கை நீளம் (Sleeve Length)' : 'Sleeve Length',
        desc: lang === 'ta'
          ? 'தோள் முனையிலிருந்து விரும்பும் கை நீளம் வரை (குட்டை கை: 5", முழங்கை வரை: 10.5", முக்கால் கை: 16").'
          : 'From shoulder tip down outer arm: cap (5"), elbow length (10.5"), or 3/4th length (16").'
      },
      sleeveRound: {
        title: lang === 'ta' ? 'கை சுற்றளவு (Sleeve Cuff)' : 'Sleeve Round / Bicep Circumference',
        desc: lang === 'ta'
          ? 'கை முடியும் இடத்தில் சரியான சுற்றளவு. கை அசைக்க போதுமான 1" தையல் தளர்வு சேர்க்கப்படும்.'
          : 'Circumference at sleeve hem. Add 0.75" ease for comfortable arm movement.'
      },
      topLength: {
        title: lang === 'ta' ? 'சுடிதார் டாப் உயரம் (Kurti Length)' : 'Kurti / Top Length',
        desc: lang === 'ta'
          ? 'தோளிலிருந்து முழங்காலுக்கு கீழ் அல்லது கணுக்கால் வரை வாடிக்கையாளரின் விருப்பப்படி.'
          : 'From shoulder straight down over bust to knee/calf according to client style preference.'
      },
      hip: {
        title: lang === 'ta' ? 'சீட் / ஹிப் சுற்றளவு (Hip / Chaak)' : 'Hip & Chaak Opening Line',
        desc: lang === 'ta'
          ? 'இடுப்பின் மிக அகலமான பகுதி. சுடிதார் பக்கவாட்டு ஓபன் (Side Slit / Chaak) தொடங்கும் புள்ளி.'
          : 'Widest circumference over hips. Marks the exact starting point for kurti side slits (chaak).'
      },
      bottomLength: {
        title: lang === 'ta' ? 'பேண்ட் நீளம் (Salwar Length)' : 'Salwar / Pant Length',
        desc: lang === 'ta'
          ? 'இடுப்பு நாடா கட்டும் இடத்திலிருந்து கணுக்கால் எலும்பு வரை. சுடிதாரில் சுருக்கங்களுக்கு +4" சேர்க்கலாம்.'
          : 'From waistband down to ankle bone. For gathered churidar legs, add 4–6" extra for churidar gathers.'
      },
      bottomWaist: {
        title: lang === 'ta' ? 'பேண்ட் இடுப்பு (Salwar Waist)' : 'Salwar Waistband',
        desc: lang === 'ta'
          ? 'இடுப்பு பெல்ட் பகுதி. எலாஸ்டிக் அல்லது நாடா (drawstring) வசதிக்கேற்ப தைக்கப்படும்.'
          : 'Waist circumference for drawstring or elastic waistband.'
      },
      thigh: {
        title: lang === 'ta' ? 'தொடை சுற்றளவு (Thigh Round)' : 'Upper Thigh Circumference',
        desc: lang === 'ta'
          ? 'தொடையின் தடிமனான பகுதியில் எடுக்கப்படும் சுற்றளவு. உட்காரும்போது கிழியாமல் இருக்க +2" சேர்க்கவும்.'
          : 'Widest part of upper thigh. Essential to add 2" ease for comfortable sitting.'
      },
      ankle: {
        title: lang === 'ta' ? 'கால் கீழ் சுற்றளவு (Mori / Ankle)' : 'Bottom Ankle Opening (Mori)',
        desc: lang === 'ta'
          ? 'கால் நுழையும் அடி சுற்றளவு. சுடிதார்/ஸ்ட்ரெய்ட் பேண்ட்டிற்கு 12" முதல் 14" வரை.'
          : 'Opening at pant cuff. Standard is 12"–14" to allow easy foot entry.'
      }
    };

    return guides[activeField] || {
      title: activeField.toUpperCase(),
      desc: 'Selected measurement parameter on the tailoring mannequin.'
    };
  };

  // Setup Web Speech for direct dictation inside Measurement Book
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event) => {
          let text = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            text += event.results[i][0].transcript;
          }
          setDictationTranscript(text);
          handleDirectMeasurementDictation(text);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
    };
  }, [lang]);

  const toggleDictation = () => {
    if (!recognitionRef.current) {
      alert("Microphone recognition is not supported in this browser. You can type numbers directly into the fields.");
      return;
    }

    if (isListening) {
      try { recognitionRef.current.stop(); } catch (e) {}
      setIsListening(false);
    } else {
      setDictationTranscript('');
      setRecentlyFilledKeys([]);
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Dictation start error:", e);
      }
    }
  };

  const handleDirectMeasurementDictation = (spokenText) => {
    if (!spokenText.trim()) return;
    const normalized = normalizeSpokenNumbers(spokenText);
    const extracted = extractMeasurementsWispr(normalized);
    const filledKeys = Object.keys(extracted);

    if (filledKeys.length > 0) {
      setMeasurementForm(prev => ({
        ...prev,
        ...extracted
      }));
      setRecentlyFilledKeys(filledKeys);
      // Auto-highlight the last updated field on the mannequin
      setActiveField(filledKeys[filledKeys.length - 1]);
    }
  };

  const handleCustomerChange = (e) => {
    const custId = e.target.value;
    setSelectedCustomerId(custId);
    const existing = measurements.find(m => m.customerId === custId && m.garmentType === garmentType);
    if (existing && existing.values) {
      setMeasurementForm(prev => ({ ...prev, ...existing.values }));
      setNotes(existing.notes || '');
    }
  };

  const handleSave = () => {
    if (!currentCustomer) return;
    onSaveMeasurements({
      customerId: currentCustomer.id,
      customerName: currentCustomer.name,
      garmentType,
      values: measurementForm,
      notes
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const focusField = (fieldKey) => {
    setActiveField(fieldKey);
    if (inputRefs.current[fieldKey]) {
      inputRefs.current[fieldKey].focus();
      inputRefs.current[fieldKey].select();
    }
  };

  const guidance = getAnatomyGuidance();

  return (
    <div className="space-y-6">
      
      {/* Top Customer & Direct Dictation Bar */}
      <div className="bg-[#FFFDF9] p-5 rounded-3xl border border-[#E8DAC5] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#F0E6D5] border border-[#D4A359]/40 flex items-center justify-center text-[#2A1521]">
            <BookOpen className="w-5 h-5 text-[#C89447]" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#2A1521]">
              {lang === 'ta' ? 'அளவு புத்தகம் (Measurement Register)' : 'Customer Measurement Book'}
            </h2>
            <p className="text-xs text-[#8C7A70]">
              {lang === 'ta' ? 'வாடிக்கையாளரின் உடலளவுகளை வரைபடத்துடன் பதிவு செய்யவும்' : 'Permanent digital fitting records with interactive garment blueprint'}
            </p>
          </div>
        </div>

        {/* Customer Select + Voice Dictation Button */}
        <div className="flex items-center gap-3">
          
          {/* Direct Dictate Button */}
          <button
            onClick={toggleDictation}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer border ${
              isListening
                ? 'bg-[#A0384B] text-white border-[#A0384B] animate-pulse'
                : 'bg-[#2A1521] text-[#D4A359] border-[#D4A359]/50 hover:bg-[#3D1E30]'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>{isListening ? 'Listening...' : 'Dictate Measurements'}</span>
          </button>

          {/* Customer Dropdown */}
          <div className="flex items-center gap-2">
            <select
              value={selectedCustomerId}
              onChange={handleCustomerChange}
              className="bg-[#FAF6EE] border border-[#D4A359]/50 rounded-xl px-3 py-2 text-xs font-bold text-[#2A1521] focus:outline-none focus:ring-2 focus:ring-[#C89447]"
            >
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.nameTamil ? `(${c.nameTamil})` : ''} - {c.phone}
                </option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Dictation Live Feedback Pill */}
      {dictationTranscript && (
        <div className="bg-[#FAF6EE] border border-[#D4A359] p-3 rounded-2xl flex items-center justify-between text-xs text-[#2A1521] animate-in fade-in">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C89447] animate-ping"></span>
            <span className="font-bold">Heard:</span>
            <span className="italic">"{dictationTranscript}"</span>
          </div>
          {recentlyFilledKeys.length > 0 && (
            <span className="text-[11px] font-bold px-2 py-0.5 bg-[#2E7D32]/10 text-[#2E7D32] rounded-full border border-[#2E7D32]/30">
              Updated: {recentlyFilledKeys.join(', ')}
            </span>
          )}
        </div>
      )}

      {/* Main Grid: Visual Guide + Measurements Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Garment Interactive Tailoring Blueprint (5 Cols) */}
        <div className="lg:col-span-5 bg-[#FAF6EE] p-5 sm:p-6 rounded-3xl border border-[#E8DAC5] flex flex-col justify-between shadow-xs">
          <div>
            {/* Header: Title + Garment Switcher + Sub-view Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#C89447]" />
                <span className="text-xs font-black uppercase tracking-wider text-[#2A1521]">
                  {lang === 'ta' ? 'அளவு வரைபடம்' : 'Visual Garment Anatomy'}
                </span>
              </div>
              
              {/* Garment Selector */}
              <div className="flex gap-1 bg-[#FFFDF9] p-1 rounded-xl border border-[#E8DAC5]">
                <button
                  onClick={() => { setGarmentType('blouse'); setActiveField(null); }}
                  className={`px-3 py-1 rounded-lg text-xs font-black transition cursor-pointer ${
                    garmentType === 'blouse' ? 'bg-[#2A1521] text-white shadow-xs' : 'text-[#8C7A70] hover:text-[#2A1521]'
                  }`}
                >
                  {lang === 'ta' ? 'பிளவுஸ்' : 'Blouse'}
                </button>
                <button
                  onClick={() => { setGarmentType('churidar'); setActiveField(null); }}
                  className={`px-3 py-1 rounded-lg text-xs font-black transition cursor-pointer ${
                    garmentType === 'churidar' ? 'bg-[#2A1521] text-white shadow-xs' : 'text-[#8C7A70] hover:text-[#2A1521]'
                  }`}
                >
                  {lang === 'ta' ? 'சுடிதார்' : 'Churidar'}
                </button>
              </div>
            </div>

            {/* Sub-view Toggle Pill (Front/Back for Blouse, Kurti/Salwar for Churidar) */}
            <div className="flex items-center justify-between bg-[#F0E6D5]/60 px-3 py-1.5 rounded-xl border border-[#D4A359]/30 mb-3">
              <span className="text-[11px] font-bold text-[#8C7A70] flex items-center gap-1">
                <RotateCw className="w-3 h-3 text-[#C89447]" />
                {lang === 'ta' ? 'தோற்றம் மாற்றுக:' : 'View Perspective:'}
              </span>

              {garmentType === 'blouse' ? (
                <div className="flex gap-1">
                  <button
                    onClick={() => setBlouseView('front')}
                    className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      blouseView === 'front' 
                        ? 'bg-[#2A1521] text-[#D4A359] shadow-xs' 
                        : 'text-[#2A1521] hover:bg-[#FFFDF9]'
                    }`}
                  >
                    {lang === 'ta' ? 'முன் தோற்றம் (Front)' : 'Front Neck & Apex'}
                  </button>
                  <button
                    onClick={() => setBlouseView('back')}
                    className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      blouseView === 'back' 
                        ? 'bg-[#2A1521] text-[#D4A359] shadow-xs' 
                        : 'text-[#2A1521] hover:bg-[#FFFDF9]'
                    }`}
                  >
                    {lang === 'ta' ? 'பின் தோற்றம் (Back)' : 'Deep Back & Ties'}
                  </button>
                </div>
              ) : (
                <div className="flex gap-1">
                  <button
                    onClick={() => setChuridarView('top')}
                    className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      churidarView === 'top' 
                        ? 'bg-[#2A1521] text-[#D4A359] shadow-xs' 
                        : 'text-[#2A1521] hover:bg-[#FFFDF9]'
                    }`}
                  >
                    {lang === 'ta' ? 'டாப் குர்தி' : 'Kurti Top'}
                  </button>
                  <button
                    onClick={() => setChuridarView('bottom')}
                    className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      churidarView === 'bottom' 
                        ? 'bg-[#2A1521] text-[#D4A359] shadow-xs' 
                        : 'text-[#2A1521] hover:bg-[#FFFDF9]'
                    }`}
                  >
                    {lang === 'ta' ? 'பேண்ட் / சல்வார்' : 'Salwar / Pant'}
                  </button>
                </div>
              )}
            </div>

            {/* High-Fidelity Master Tailoring SVG Mannequin Diagram */}
            <div className="bg-[#FFFDF9] rounded-2xl p-4 border border-[#E8DAC5] flex items-center justify-center relative shadow-inner min-h-[340px] select-none overflow-hidden">
              
              {/* Subtle background tailor grid pattern */}
              <div 
                className="absolute inset-0 opacity-25 pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(#D4A359 0.75px, transparent 0.75px)',
                  backgroundSize: '16px 16px'
                }}
              />

              {/* 1. SAREE BLOUSE: FRONT VIEW */}
              {garmentType === 'blouse' && blouseView === 'front' && (
                <svg className="w-full max-w-[320px] h-72 text-[#2A1521]" viewBox="0 0 240 240" fill="none">
                  <defs>
                    <linearGradient id="blouseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFDF9" />
                      <stop offset="100%" stopColor="#FAF6EE" />
                    </linearGradient>
                    <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#C89447" floodOpacity="0.8" />
                    </filter>
                  </defs>

                  {/* Body Form / Silhouette */}
                  <g className="transition-all duration-300">
                    {/* Main Blouse Pattern Body */}
                    <path 
                      d="M 85 44 C 95 68, 125 68, 135 44 L 175 58 L 195 86 L 178 98 L 165 92 L 158 162 L 62 162 L 55 92 L 42 98 L 25 86 L 45 58 Z" 
                      fill="url(#blouseGrad)" 
                      stroke="#2A1521" 
                      strokeWidth="2.5" 
                      strokeLinejoin="round" 
                      strokeLinecap="round"
                    />

                    {/* Princess Seams / Bust Cup Darts */}
                    <path 
                      d="M 58 84 C 70 102, 78 122, 82 142" 
                      stroke="#D4A359" 
                      strokeWidth="1.75" 
                      strokeDasharray="4,3" 
                    />
                    <path 
                      d="M 162 84 C 150 102, 142 122, 138 142" 
                      stroke="#D4A359" 
                      strokeWidth="1.75" 
                      strokeDasharray="4,3" 
                    />

                    {/* Center Placket / Hook Line */}
                    <line x1="110" y1="65" x2="110" y2="162" stroke="#2A1521" strokeWidth="1.5" strokeDasharray="3,2" opacity="0.6" />

                    {/* Underbust Waist Band (Patti) Seam */}
                    <path 
                      d="M 60 142 Q 110 148 160 142" 
                      stroke="#2A1521" 
                      strokeWidth="1.75" 
                    />

                    {/* Neckline Piping */}
                    <path 
                      d="M 85 44 C 95 68, 125 68, 135 44" 
                      stroke={activeField === 'frontNeck' ? '#C89447' : '#A0384B'} 
                      strokeWidth={activeField === 'frontNeck' ? '3' : '2'} 
                      filter={activeField === 'frontNeck' ? 'url(#goldGlow)' : undefined}
                    />
                  </g>

                  {/* INTERACTIVE MEASUREMENT OVERLAYS */}
                  
                  {/* 1. Shoulder Width */}
                  <g 
                    onClick={() => focusField('shoulder')} 
                    className="cursor-pointer group"
                  >
                    <line 
                      x1="45" y1="36" x2="175" y2="36" 
                      stroke={activeField === 'shoulder' ? '#C89447' : '#8C7A70'} 
                      strokeWidth={activeField === 'shoulder' ? '2.5' : '1.5'} 
                      strokeDasharray={activeField === 'shoulder' ? '0' : '3,2'}
                      filter={activeField === 'shoulder' ? 'url(#goldGlow)' : undefined}
                    />
                    <circle cx="45" cy="36" r="3" fill={activeField === 'shoulder' ? '#C89447' : '#2A1521'} />
                    <circle cx="175" cy="36" r="3" fill={activeField === 'shoulder' ? '#C89447' : '#2A1521'} />
                    <rect x="86" y="24" width="48" height="15" rx="4" fill="#2A1521" />
                    <text x="110" y="35" textAnchor="middle" fill="#D4A359" fontSize="8.5" fontWeight="900" fontFamily="sans-serif">
                      Sh: {measurementForm.shoulder}"
                    </text>
                  </g>

                  {/* 2. Front Neck Depth Drop */}
                  <g 
                    onClick={() => focusField('frontNeck')} 
                    className="cursor-pointer group"
                  >
                    <line 
                      x1="110" y1="44" x2="110" y2="65" 
                      stroke={activeField === 'frontNeck' ? '#C89447' : '#A0384B'} 
                      strokeWidth={activeField === 'frontNeck' ? '3' : '2'} 
                      filter={activeField === 'frontNeck' ? 'url(#goldGlow)' : undefined}
                    />
                    <circle cx="110" cy="44" r="2.5" fill="#A0384B" />
                    <circle cx="110" cy="65" r="2.5" fill="#A0384B" />
                    <rect x="115" y="47" width="46" height="13" rx="3" fill="#A0384B" />
                    <text x="138" y="56.5" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="bold">
                      Fr.Neck: {measurementForm.frontNeck}"
                    </text>
                  </g>

                  {/* 3. Bust Apex Points & Line */}
                  <g 
                    onClick={() => focusField('apexDot')} 
                    className="cursor-pointer group"
                  >
                    <circle 
                      cx="86" cy="110" r={activeField === 'apexDot' ? '5' : '3.5'} 
                      fill="#C89447" 
                      stroke="#2A1521" 
                      strokeWidth="1.5"
                      filter={activeField === 'apexDot' ? 'url(#goldGlow)' : undefined}
                    />
                    <circle 
                      cx="134" cy="110" r={activeField === 'apexDot' ? '5' : '3.5'} 
                      fill="#C89447" 
                      stroke="#2A1521" 
                      strokeWidth="1.5"
                      filter={activeField === 'apexDot' ? 'url(#goldGlow)' : undefined}
                    />
                    <line x1="102" y1="44" x2="86" y2="110" stroke="#C89447" strokeWidth="1.5" strokeDasharray="2,2" />
                    <rect x="74" y="117" width="44" height="12" rx="3" fill="#F0E6D5" stroke="#C89447" />
                    <text x="96" y="125.5" textAnchor="middle" fill="#2A1521" fontSize="7.5" fontWeight="900">
                      Apex: {measurementForm.apexDot}"
                    </text>
                  </g>

                  {/* 4. Chest / Bust Circumference Tape */}
                  <g 
                    onClick={() => focusField('chest')} 
                    className="cursor-pointer group"
                  >
                    <line 
                      x1="55" y1="100" x2="165" y2="100" 
                      stroke={activeField === 'chest' ? '#C89447' : '#A0384B'} 
                      strokeWidth={activeField === 'chest' ? '3' : '2'} 
                      strokeDasharray={activeField === 'chest' ? '0' : '4,2'}
                      filter={activeField === 'chest' ? 'url(#goldGlow)' : undefined}
                    />
                    <rect x="85" y="92" width="50" height="16" rx="4" fill="#2A1521" stroke="#A0384B" strokeWidth="1" />
                    <text x="110" y="103" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">
                      Chest: {measurementForm.chest}"
                    </text>
                  </g>

                  {/* 5. Waist / Patti Circumference */}
                  <g 
                    onClick={() => focusField('waist')} 
                    className="cursor-pointer group"
                  >
                    <line 
                      x1="62" y1="152" x2="158" y2="152" 
                      stroke={activeField === 'waist' ? '#C89447' : '#2A1521'} 
                      strokeWidth={activeField === 'waist' ? '3' : '2'} 
                      strokeDasharray={activeField === 'waist' ? '0' : '4,2'}
                      filter={activeField === 'waist' ? 'url(#goldGlow)' : undefined}
                    />
                    <rect x="84" y="145" width="52" height="15" rx="4" fill="#C89447" />
                    <text x="110" y="155.5" textAnchor="middle" fill="#2A1521" fontSize="8.5" fontWeight="900">
                      Waist: {measurementForm.waist}"
                    </text>
                  </g>

                  {/* 6. Full Blouse Length Vertical Ruler */}
                  <g 
                    onClick={() => focusField('length')} 
                    className="cursor-pointer group"
                  >
                    <line 
                      x1="208" y1="44" x2="208" y2="162" 
                      stroke={activeField === 'length' ? '#C89447' : '#2E7D32'} 
                      strokeWidth={activeField === 'length' ? '3' : '2'} 
                      filter={activeField === 'length' ? 'url(#goldGlow)' : undefined}
                    />
                    <circle cx="208" cy="44" r="2.5" fill="#2E7D32" />
                    <circle cx="208" cy="162" r="2.5" fill="#2E7D32" />
                    {/* Ticks on ruler */}
                    <line x1="204" y1="74" x2="212" y2="74" stroke="#2E7D32" strokeWidth="1" />
                    <line x1="204" y1="104" x2="212" y2="104" stroke="#2E7D32" strokeWidth="1" />
                    <line x1="204" y1="134" x2="212" y2="134" stroke="#2E7D32" strokeWidth="1" />
                    <rect x="180" y="93" width="24" height="16" rx="3" fill="#2E7D32" />
                    <text x="192" y="104" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">
                      {measurementForm.length}"
                    </text>
                    <text x="216" y="105" fill="#2E7D32" fontSize="7" fontWeight="bold">Len</text>
                  </g>

                  {/* 7. Sleeve Length & Sleeve Round (Right Sleeve) */}
                  <g 
                    onClick={() => focusField('sleeveLength')} 
                    className="cursor-pointer group"
                  >
                    <line 
                      x1="175" y1="58" x2="195" y2="86" 
                      stroke={activeField === 'sleeveLength' ? '#C89447' : '#4A6572'} 
                      strokeWidth={activeField === 'sleeveLength' ? '3' : '2'} 
                    />
                    <circle cx="175" cy="58" r="2" fill="#4A6572" />
                    <circle cx="195" cy="86" r="2" fill="#4A6572" />
                    <text x="198" y="70" fill="#4A6572" fontSize="7.5" fontWeight="bold">
                      Slv: {measurementForm.sleeveLength}"
                    </text>
                  </g>

                  <g 
                    onClick={() => focusField('sleeveRound')} 
                    className="cursor-pointer group"
                  >
                    <line 
                      x1="195" y1="86" x2="178" y2="98" 
                      stroke={activeField === 'sleeveRound' ? '#C89447' : '#D4A359'} 
                      strokeWidth={activeField === 'sleeveRound' ? '3' : '2'} 
                      strokeDasharray="2,2"
                    />
                    <text x="200" y="96" fill="#8C7A70" fontSize="7" fontWeight="bold">
                      Cuff: {measurementForm.sleeveRound}"
                    </text>
                  </g>

                  {/* 8. Armhole Curve */}
                  <g 
                    onClick={() => focusField('armhole')} 
                    className="cursor-pointer group"
                  >
                    <path 
                      d="M 45 58 Q 50 82 55 92" 
                      stroke={activeField === 'armhole' ? '#C89447' : '#E06D53'} 
                      strokeWidth={activeField === 'armhole' ? '3' : '2'} 
                      strokeDasharray="3,2"
                    />
                    <text x="18" y="72" fill="#E06D53" fontSize="7" fontWeight="bold">
                      Arm: {measurementForm.armhole}"
                    </text>
                  </g>
                </svg>
              )}

              {/* 2. SAREE BLOUSE: BACK VIEW */}
              {garmentType === 'blouse' && blouseView === 'back' && (
                <svg className="w-full max-w-[320px] h-72 text-[#2A1521]" viewBox="0 0 240 240" fill="none">
                  <defs>
                    <linearGradient id="blouseBackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFDF9" />
                      <stop offset="100%" stopColor="#FAF6EE" />
                    </linearGradient>
                  </defs>

                  {/* Blouse Back Silhouette */}
                  <g className="transition-all duration-300">
                    <path 
                      d="M 85 44 C 90 115, 130 115, 135 44 L 175 58 L 195 86 L 178 98 L 165 92 L 158 162 L 62 162 L 55 92 L 42 98 L 25 86 L 45 58 Z" 
                      fill="url(#blouseBackGrad)" 
                      stroke="#2A1521" 
                      strokeWidth="2.5" 
                      strokeLinejoin="round" 
                      strokeLinecap="round"
                    />

                    {/* Back Deep U-Neck Cutout Border */}
                    <path 
                      d="M 85 44 C 90 115, 130 115, 135 44" 
                      stroke={activeField === 'backNeck' ? '#C89447' : '#A0384B'} 
                      strokeWidth={activeField === 'backNeck' ? '3.5' : '2.5'} 
                      filter={activeField === 'backNeck' ? 'url(#goldGlow)' : undefined}
                    />

                    {/* Dori Tassel Ties with Latkan Bells */}
                    <path d="M 88 50 Q 105 65 110 74" stroke="#C89447" strokeWidth="1.5" />
                    <path d="M 132 50 Q 115 65 110 74" stroke="#C89447" strokeWidth="1.5" />
                    <circle cx="110" cy="74" r="2.5" fill="#C89447" />
                    {/* Latkan bells hanging */}
                    <path d="M 108 76 L 105 88 L 111 88 Z" fill="#C89447" />
                    <path d="M 112 76 L 109 88 L 115 88 Z" fill="#C89447" />

                    {/* Back Shaping Darts (Vertical darts for spine contour) */}
                    <line x1="82" y1="130" x2="82" y2="162" stroke="#8C7A70" strokeWidth="1.5" strokeDasharray="3,2" />
                    <line x1="138" y1="130" x2="138" y2="162" stroke="#8C7A70" strokeWidth="1.5" strokeDasharray="3,2" />

                    {/* Bottom Waist Band */}
                    <path d="M 62 144 L 158 144" stroke="#2A1521" strokeWidth="1.5" />
                  </g>

                  {/* OVERLAYS FOR BACK VIEW */}
                  
                  {/* Back Neck Depth Vertical Tape */}
                  <g 
                    onClick={() => focusField('backNeck')} 
                    className="cursor-pointer group"
                  >
                    <line 
                      x1="110" y1="44" x2="110" y2="115" 
                      stroke={activeField === 'backNeck' ? '#C89447' : '#A0384B'} 
                      strokeWidth={activeField === 'backNeck' ? '3' : '2'} 
                      filter={activeField === 'backNeck' ? 'url(#goldGlow)' : undefined}
                    />
                    <circle cx="110" cy="44" r="3" fill="#A0384B" />
                    <circle cx="110" cy="115" r="3" fill="#A0384B" />
                    <rect x="76" y="94" width="68" height="16" rx="4" fill="#A0384B" />
                    <text x="110" y="105" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">
                      Back Neck: {measurementForm.backNeck}"
                    </text>
                  </g>

                  {/* Shoulder Width (Back) */}
                  <g 
                    onClick={() => focusField('shoulder')} 
                    className="cursor-pointer group"
                  >
                    <line 
                      x1="45" y1="36" x2="175" y2="36" 
                      stroke={activeField === 'shoulder' ? '#C89447' : '#2A1521'} 
                      strokeWidth={activeField === 'shoulder' ? '2.5' : '1.5'} 
                      strokeDasharray="3,2"
                    />
                    <rect x="86" y="24" width="48" height="15" rx="4" fill="#2A1521" />
                    <text x="110" y="35" textAnchor="middle" fill="#D4A359" fontSize="8.5" fontWeight="900">
                      Sh: {measurementForm.shoulder}"
                    </text>
                  </g>

                  {/* Waist (Back) */}
                  <g 
                    onClick={() => focusField('waist')} 
                    className="cursor-pointer group"
                  >
                    <line 
                      x1="62" y1="152" x2="158" y2="152" 
                      stroke={activeField === 'waist' ? '#C89447' : '#C89447'} 
                      strokeWidth={activeField === 'waist' ? '3' : '2'} 
                      strokeDasharray="4,2"
                    />
                    <rect x="84" y="145" width="52" height="15" rx="4" fill="#C89447" />
                    <text x="110" y="155.5" textAnchor="middle" fill="#2A1521" fontSize="8.5" fontWeight="900">
                      Waist: {measurementForm.waist}"
                    </text>
                  </g>

                  {/* Full Length */}
                  <g 
                    onClick={() => focusField('length')} 
                    className="cursor-pointer group"
                  >
                    <line 
                      x1="208" y1="44" x2="208" y2="162" 
                      stroke={activeField === 'length' ? '#C89447' : '#2E7D32'} 
                      strokeWidth={activeField === 'length' ? '3' : '2'} 
                    />
                    <rect x="180" y="93" width="24" height="16" rx="3" fill="#2E7D32" />
                    <text x="192" y="104" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">
                      {measurementForm.length}"
                    </text>
                  </g>
                </svg>
              )}

              {/* 3. CHURIDAR: TOP KURTI VIEW */}
              {garmentType === 'churidar' && churidarView === 'top' && (
                <svg className="w-full max-w-[320px] h-72 text-[#2A1521]" viewBox="0 0 240 240" fill="none">
                  <defs>
                    <linearGradient id="kurtiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFDF9" />
                      <stop offset="100%" stopColor="#FAF6EE" />
                    </linearGradient>
                  </defs>

                  {/* Kurti Body Outline with contoured waist nip and side slits (chaak) */}
                  <g className="transition-all duration-300">
                    <path 
                      d="M 90 28 C 96 42, 124 42, 130 28 L 165 38 L 195 90 L 180 98 L 160 82 L 152 74 C 150 94, 142 108, 146 130 C 148 140, 154 150, 158 206 L 62 206 C 66 150, 72 140, 74 130 C 78 108, 70 94, 68 74 L 60 82 L 40 98 L 25 90 L 55 38 Z" 
                      fill="url(#kurtiGrad)" 
                      stroke="#2A1521" 
                      strokeWidth="2.5" 
                      strokeLinejoin="round" 
                      strokeLinecap="round"
                    />

                    {/* Mandarin Notched Neckline */}
                    <path d="M 90 28 C 96 42, 124 42, 130 28" stroke="#A0384B" strokeWidth="2" />
                    <line x1="110" y1="40" x2="110" y2="58" stroke="#A0384B" strokeWidth="2" />

                    {/* Side Slits (Chaak) Openings */}
                    <line x1="74" y1="130" x2="62" y2="206" stroke="#D4A359" strokeWidth="2" strokeDasharray="4,2" />
                    <line x1="146" y1="130" x2="158" y2="206" stroke="#D4A359" strokeWidth="2" strokeDasharray="4,2" />
                    <circle cx="74" cy="130" r="2.5" fill="#D4A359" />
                    <circle cx="146" cy="130" r="2.5" fill="#D4A359" />
                  </g>

                  {/* KURTI MEASUREMENT OVERLAYS */}

                  {/* 1. Shoulder Width */}
                  <g onClick={() => focusField('shoulder')} className="cursor-pointer group">
                    <line 
                      x1="55" y1="24" x2="165" y2="24" 
                      stroke={activeField === 'shoulder' ? '#C89447' : '#8C7A70'} 
                      strokeWidth={activeField === 'shoulder' ? '2.5' : '1.5'} 
                      strokeDasharray="3,2"
                    />
                    <circle cx="55" cy="24" r="2.5" fill="#2A1521" />
                    <circle cx="165" cy="24" r="2.5" fill="#2A1521" />
                    <rect x="88" y="16" width="44" height="14" rx="3" fill="#2A1521" />
                    <text x="110" y="26.5" textAnchor="middle" fill="#D4A359" fontSize="8" fontWeight="bold">
                      Sh: {measurementForm.shoulder}"
                    </text>
                  </g>

                  {/* 2. Chest Circumference */}
                  <g onClick={() => focusField('chest')} className="cursor-pointer group">
                    <line 
                      x1="66" y1="76" x2="154" y2="76" 
                      stroke={activeField === 'chest' ? '#C89447' : '#A0384B'} 
                      strokeWidth={activeField === 'chest' ? '3' : '2'} 
                      strokeDasharray={activeField === 'chest' ? '0' : '4,2'}
                      filter={activeField === 'chest' ? 'url(#goldGlow)' : undefined}
                    />
                    <rect x="85" y="68" width="50" height="15" rx="4" fill="#2A1521" stroke="#A0384B" strokeWidth="1" />
                    <text x="110" y="78.5" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">
                      Chest: {measurementForm.chest}"
                    </text>
                  </g>

                  {/* 3. Natural Waist Nip */}
                  <g onClick={() => focusField('waist')} className="cursor-pointer group">
                    <line 
                      x1="74" y1="104" x2="146" y2="104" 
                      stroke={activeField === 'waist' ? '#C89447' : '#D4A359'} 
                      strokeWidth={activeField === 'waist' ? '3' : '2'} 
                      strokeDasharray={activeField === 'waist' ? '0' : '4,2'}
                      filter={activeField === 'waist' ? 'url(#goldGlow)' : undefined}
                    />
                    <rect x="86" y="97" width="48" height="14" rx="3" fill="#D4A359" />
                    <text x="110" y="107" textAnchor="middle" fill="#2A1521" fontSize="8" fontWeight="900">
                      Waist: {measurementForm.waist}"
                    </text>
                  </g>

                  {/* 4. Hip / Chaak Line */}
                  <g onClick={() => focusField('hip')} className="cursor-pointer group">
                    <line 
                      x1="74" y1="130" x2="146" y2="130" 
                      stroke={activeField === 'hip' ? '#C89447' : '#C89447'} 
                      strokeWidth={activeField === 'hip' ? '3' : '2'} 
                      filter={activeField === 'hip' ? 'url(#goldGlow)' : undefined}
                    />
                    <rect x="86" y="123" width="48" height="14" rx="3" fill="#C89447" />
                    <text x="110" y="133" textAnchor="middle" fill="#2A1521" fontSize="8" fontWeight="900">
                      Hip: {measurementForm.hip}"
                    </text>
                    <text x="150" y="133" fill="#8C7A70" fontSize="6.5" fontWeight="bold">Chaak</text>
                  </g>

                  {/* 5. Kurti Full Length */}
                  <g onClick={() => focusField('topLength')} className="cursor-pointer group">
                    <line 
                      x1="206" y1="28" x2="206" y2="206" 
                      stroke={activeField === 'topLength' ? '#C89447' : '#2E7D32'} 
                      strokeWidth={activeField === 'topLength' ? '3' : '2'} 
                      filter={activeField === 'topLength' ? 'url(#goldGlow)' : undefined}
                    />
                    <circle cx="206" cy="28" r="2.5" fill="#2E7D32" />
                    <circle cx="206" cy="206" r="2.5" fill="#2E7D32" />
                    <rect x="178" y="112" width="26" height="16" rx="3" fill="#2E7D32" />
                    <text x="191" y="123" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">
                      {measurementForm.topLength}"
                    </text>
                    <text x="212" y="123" fill="#2E7D32" fontSize="7" fontWeight="bold">Top Len</text>
                  </g>

                  {/* 6. Sleeve Length */}
                  <g onClick={() => focusField('sleeveLength')} className="cursor-pointer group">
                    <line 
                      x1="165" y1="38" x2="195" y2="90" 
                      stroke={activeField === 'sleeveLength' ? '#C89447' : '#4A6572'} 
                      strokeWidth={activeField === 'sleeveLength' ? '3' : '2'} 
                    />
                    <text x="198" y="65" fill="#4A6572" fontSize="7.5" fontWeight="bold">
                      Slv: {measurementForm.sleeveLength}"
                    </text>
                  </g>
                </svg>
              )}

              {/* 4. CHURIDAR: SALWAR / PANT BOTTOM VIEW */}
              {garmentType === 'churidar' && churidarView === 'bottom' && (
                <svg className="w-full max-w-[320px] h-72 text-[#2A1521]" viewBox="0 0 240 240" fill="none">
                  <defs>
                    <linearGradient id="salwarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFDF9" />
                      <stop offset="100%" stopColor="#FAF6EE" />
                    </linearGradient>
                  </defs>

                  {/* Salwar Trouser Outline */}
                  <g className="transition-all duration-300">
                    {/* Waistband Box */}
                    <rect 
                      x="70" y="24" width="80" height="20" rx="3" 
                      fill="#F0E6D5" stroke="#2A1521" strokeWidth="2" 
                    />
                    {/* Drawstring loop */}
                    <circle cx="110" cy="34" r="2.5" fill="#C89447" />
                    <path d="M 110 34 L 105 44 M 110 34 L 115 44" stroke="#C89447" strokeWidth="1.5" />

                    {/* Legs Outline (Flaring thigh tapering to ankle) */}
                    <path 
                      d="M 70 44 C 54 80, 56 120, 68 205 L 94 205 C 92 165, 96 118, 110 88 C 124 118, 128 165, 126 205 L 152 205 C 164 120, 166 80, 150 44 Z" 
                      fill="url(#salwarGrad)" 
                      stroke="#2A1521" 
                      strokeWidth="2.5" 
                      strokeLinejoin="round" 
                      strokeLinecap="round"
                    />

                    {/* Inseam Crotch Arc */}
                    <path d="M 94 205 C 92 165, 96 118, 110 88 C 124 118, 128 165, 126 205" stroke="#D4A359" strokeWidth="1.75" strokeDasharray="3,2" />

                    {/* Ankle Cuffs (Mori) Stitch Lines */}
                    <line x1="68" y1="196" x2="94" y2="196" stroke="#2A1521" strokeWidth="1.5" />
                    <line x1="126" y1="196" x2="152" y2="196" stroke="#2A1521" strokeWidth="1.5" />
                  </g>

                  {/* SALWAR MEASUREMENT OVERLAYS */}

                  {/* 1. Salwar Waist */}
                  <g onClick={() => focusField('bottomWaist')} className="cursor-pointer group">
                    <line 
                      x1="70" y1="16" x2="150" y2="16" 
                      stroke={activeField === 'bottomWaist' ? '#C89447' : '#2A1521'} 
                      strokeWidth={activeField === 'bottomWaist' ? '3' : '1.5'} 
                      strokeDasharray="3,2"
                    />
                    <rect x="85" y="8" width="50" height="14" rx="3" fill="#2A1521" />
                    <text x="110" y="18.5" textAnchor="middle" fill="#D4A359" fontSize="8" fontWeight="bold">
                      Waist: {measurementForm.bottomWaist}"
                    </text>
                  </g>

                  {/* 2. Thigh Round */}
                  <g onClick={() => focusField('thigh')} className="cursor-pointer group">
                    <line 
                      x1="58" y1="105" x2="108" y2="105" 
                      stroke={activeField === 'thigh' ? '#C89447' : '#A0384B'} 
                      strokeWidth={activeField === 'thigh' ? '3' : '2'} 
                      strokeDasharray={activeField === 'thigh' ? '0' : '3,2'}
                      filter={activeField === 'thigh' ? 'url(#goldGlow)' : undefined}
                    />
                    <rect x="62" y="98" width="42" height="14" rx="3" fill="#A0384B" />
                    <text x="83" y="108.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">
                      Thigh: {measurementForm.thigh}"
                    </text>
                  </g>

                  {/* 3. Salwar Full Length */}
                  <g onClick={() => focusField('bottomLength')} className="cursor-pointer group">
                    <line 
                      x1="184" y1="24" x2="184" y2="205" 
                      stroke={activeField === 'bottomLength' ? '#C89447' : '#2E7D32'} 
                      strokeWidth={activeField === 'bottomLength' ? '3' : '2'} 
                      filter={activeField === 'bottomLength' ? 'url(#goldGlow)' : undefined}
                    />
                    <circle cx="184" cy="24" r="2.5" fill="#2E7D32" />
                    <circle cx="184" cy="205" r="2.5" fill="#2E7D32" />
                    <rect x="156" y="112" width="26" height="16" rx="3" fill="#2E7D32" />
                    <text x="169" y="123" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">
                      {measurementForm.bottomLength}"
                    </text>
                    <text x="190" y="123" fill="#2E7D32" fontSize="7" fontWeight="bold">Len</text>
                  </g>

                  {/* 4. Ankle / Mori Opening */}
                  <g onClick={() => focusField('ankle')} className="cursor-pointer group">
                    <line 
                      x1="68" y1="214" x2="94" y2="214" 
                      stroke={activeField === 'ankle' ? '#C89447' : '#C89447'} 
                      strokeWidth={activeField === 'ankle' ? '3' : '2'} 
                      filter={activeField === 'ankle' ? 'url(#goldGlow)' : undefined}
                    />
                    <rect x="64" y="218" width="46" height="14" rx="3" fill="#C89447" />
                    <text x="87" y="228" textAnchor="middle" fill="#2A1521" fontSize="7.5" fontWeight="900">
                      Mori: {measurementForm.ankle}"
                    </text>
                  </g>
                </svg>
              )}

              {/* Interactive Help Hint inside Diagram */}
              <div className="absolute bottom-2 right-2 bg-[#FFFDF9]/90 backdrop-blur-xs px-2 py-1 rounded-lg border border-[#E8DAC5] text-[10px] text-[#8C7A70] flex items-center gap-1 shadow-2xs pointer-events-none">
                <Sparkles className="w-2.5 h-2.5 text-[#C89447]" />
                <span>Tap any line to focus</span>
              </div>
            </div>

            {/* Contextual Master Tailor Guidance Card */}
            <div className="mt-3.5 bg-[#FFFDF9] p-3.5 rounded-2xl border border-[#D4A359]/40 shadow-xs transition-all duration-200">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#C89447]"></span>
                <span className="text-xs font-black text-[#2A1521] uppercase tracking-wide">
                  {guidance.title}
                </span>
              </div>
              <p className="text-[11px] text-[#5A4A42] leading-relaxed">
                {guidance.desc}
              </p>
            </div>
          </div>

          {/* Tailoring Standard Notice */}
          <div className="mt-4 bg-[#F0E6D5]/60 p-3 rounded-2xl border border-[#D4A359]/30 text-xs text-[#2A1521] font-medium flex items-center gap-2">
            <Scissors className="w-4 h-4 text-[#C89447] shrink-0" />
            <div className="text-[11px]">
              <span className="font-bold text-[#2A1521]">Tailoring Rule: </span>
              {lang === 'ta' 
                ? 'அனைத்து அளவுகளும் இன்ச் (Inches) அளவில் உள்ளன. 1.5–2 இன்ச் உள் மார்ஜின் தையலுக்கு வைக்கவும்.' 
                : 'All measurements recorded in inches. Always leave 1.5–2" inner seam allowance for alterations.'}
            </div>
          </div>
        </div>

        {/* Right Side: Measurements Form Fields (7 Cols) */}
        <div className="lg:col-span-7 bg-[#FFFDF9] p-6 rounded-3xl border border-[#E8DAC5] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8DAC5]/70">
              <div>
                <span className="text-xs font-bold text-[#C89447] block uppercase tracking-wider">
                  {currentCustomer.name} {currentCustomer.nameTamil ? `• ${currentCustomer.nameTamil}` : ''}
                </span>
                <h3 className="text-sm font-black text-[#2A1521]">
                  {lang === 'ta' ? 'அளவுகள் அட்டவணை (Inches)' : 'Measurement Parameter Inputs (Inches)'}
                </h3>
              </div>

              {saveSuccess && (
                <div className="bg-[#2E7D32]/10 text-[#2E7D32] text-xs font-bold px-3 py-1 rounded-xl flex items-center gap-1 animate-in fade-in border border-[#2E7D32]/30">
                  <Check className="w-3.5 h-3.5" />
                  <span>{lang === 'ta' ? 'சேமிக்கப்பட்டது!' : 'Saved to Book!'}</span>
                </div>
              )}
            </div>

            {/* Input Grid with Interactive Mannequin Highlighting */}
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-3.5">
              {activeFields.map((field) => {
                const isRecentlyUpdated = recentlyFilledKeys.includes(field.key);
                const isSelected = activeField === field.key;

                return (
                  <div 
                    key={field.key} 
                    onMouseEnter={() => setActiveField(field.key)}
                    onMouseLeave={() => setActiveField(null)}
                    className={`p-2.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#C89447]/20 border-[#C89447] ring-2 ring-[#C89447]/30 shadow-xs'
                        : isRecentlyUpdated 
                          ? 'bg-[#C89447]/10 border-[#C89447]' 
                          : 'bg-[#FAF6EE]/60 border-[#E8DAC5] hover:border-[#D4A359]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <label 
                        onClick={() => focusField(field.key)}
                        className="text-xs font-black text-[#2A1521] flex items-center gap-1"
                      >
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[#C89447] animate-ping" />}
                        {lang === 'ta' ? field.labelTa : field.label}
                      </label>
                      {field.view === 'back' && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 bg-[#A0384B]/10 text-[#A0384B] rounded-md">
                          Back
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        ref={el => inputRefs.current[field.key] = el}
                        type="text"
                        value={measurementForm[field.key] || ''}
                        onFocus={() => {
                          setActiveField(field.key);
                          if (field.view === 'back' && blouseView !== 'back') setBlouseView('back');
                          if (field.view === 'front' && blouseView !== 'front') setBlouseView('front');
                          if (field.view === 'bottom' && churidarView !== 'bottom') setChuridarView('bottom');
                          if (field.view === 'top' && churidarView !== 'top') setChuridarView('top');
                        }}
                        onBlur={() => setActiveField(null)}
                        onChange={(e) => setMeasurementForm({ ...measurementForm, [field.key]: e.target.value })}
                        placeholder={field.default}
                        className={`w-full font-mono font-black text-[#2A1521] text-sm px-3 py-1.5 rounded-xl border focus:outline-none transition ${
                          isSelected 
                            ? 'bg-[#FFFDF9] border-[#C89447] ring-1 ring-[#C89447]' 
                            : 'bg-[#FFFDF9] border-[#D4A359]/60'
                        }`}
                      />
                      <span className="text-xs font-bold text-[#8C7A70]">"</span>
                    </div>
                    <span className="text-[10px] text-[#8C7A70] block mt-1 truncate">
                      {field.tip}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Custom Notes */}
            <div className="mt-4">
              <label className="text-xs font-bold text-[#2A1521] block mb-1">
                {lang === 'ta' ? 'தையல் வடிவமைப்பு குறிப்புகள்:' : 'Specific Fitting & Design Notes:'}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={lang === 'ta' ? 'எ.கா: டீப் கழுத்து, முனையில் கோல்டன் பைப்பிங், லட்கன் கயிறு, பிரின்சஸ் கட்...' : 'e.g., Deep back neck, gold piping on edges, latkan tassels, princess cut pads...'}
                className="w-full bg-[#FAF6EE] border border-[#E8DAC5] rounded-2xl p-3 text-xs text-[#2A1521] focus:outline-none focus:ring-2 focus:ring-[#C89447]"
              />
            </div>
          </div>

          {/* Save Button */}
          <div className="mt-6 pt-4 border-t border-[#E8DAC5]/70 flex items-center justify-between">
            <span className="text-xs text-[#8C7A70] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32]" />
              {lang === 'ta' ? '10 முக்கிய அளவீடுகள்' : 'Comprehensive 10-point fit record'}
            </span>
            <button
              onClick={handleSave}
              className="bg-[#2A1521] hover:bg-[#3D1E30] text-[#D4A359] border border-[#D4A359]/50 font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center gap-2 text-sm transition transform active:scale-95 cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#D4A359]" />
              <span className="text-white">{lang === 'ta' ? 'அளவுகளை சேமிக்கவும்' : 'Save Measurements to Book'}</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
