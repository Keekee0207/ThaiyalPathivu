// WisprFlow-Style Omnilingual Tailoring Dictation Engine for ThaiyalPathivu (தையல் பதிவு)
// Handles natural speech in English, Tamil, Hindi, Tanglish, and Hinglish

export function normalizeSpokenNumbers(text) {
  if (!text) return '';
  let str = text.toLowerCase();

  // Normalize punctuation and hyphens
  str = str.replace(/[,;:]/g, ' ');
  str = str.replace(/(\d+)\s*-\s*(\d+)/g, '$1 $2');
  str = str.replace(/\s+/g, ' ');

  // Fractional spoken numbers
  str = str.replace(/(\d+)\s+(?:and\s+)?a?\s*half\b/gi, '$1.5');
  str = str.replace(/(\d+)\s+(?:and\s+)?a?\s*quarter\b/gi, '$1.25');
  str = str.replace(/(\d+)\s+(?:and\s+)?three\s*quarters?\b/gi, '$1.75');
  str = str.replace(/point\s+five\b/gi, '.5');
  str = str.replace(/point\s+(\d)\b/gi, '.$1');

  // Fractions in Tamil & Hindi
  str = str.replace(/(\d+)\s*(?:and)?\s*arai\b/gi, '$1.5');
  str = str.replace(/(\d+)\s*(?:and)?\s*aadha\b/gi, '$1.5');
  str = str.replace(/(\d+)\s*(?:and)?\s*kaal\b/gi, '$1.25');
  str = str.replace(/(\d+)\s*(?:and)?\s*paao\b/gi, '$1.25');
  str = str.replace(/(\d+)\s*(?:and)?\s*mukkal\b/gi, '$1.75');

  // Number words mapping
  const multiWordNumbers = [
    // Thousands & Hundreds
    { pattern: /\b(?:two\s+thousand|do\s+hazaar|rendu\s+aayiram)\b/gi, val: '2000' },
    { pattern: /\b(?:one\s+thousand|ek\s+hazaar|hazaar|oru\s+aayiram|aayiram)\b/gi, val: '1000' },
    { pattern: /\b(?:five\s+hundred|paanch\s+sau|ainooru)\b/gi, val: '500' },
    { pattern: /\b(?:four\s+hundred|chaar\s+sau|naanooru)\b/gi, val: '400' },
    { pattern: /\b(?:three\s+hundred|teen\s+sau|munnooru)\b/gi, val: '300' },
    { pattern: /\b(?:two\s+hundred|do\s+sau|irunooru)\b/gi, val: '200' },
    { pattern: /\b(?:one\s+hundred|ek\s+sau|sau|oru\s+nooru|nooru)\b/gi, val: '100' },

    // Fifties
    { pattern: /\bfifty\s+two\b/gi, val: '52' },
    { pattern: /\bfifty\b/gi, val: '50' },

    // Forties
    { pattern: /\bforty\s+eight\b/gi, val: '48' },
    { pattern: /\bforty\s+six\b/gi, val: '46' },
    { pattern: /\bforty\s+five\b/gi, val: '45' },
    { pattern: /\bforty\s+four\b/gi, val: '44' },
    { pattern: /\bforty\s+two\b/gi, val: '42' },
    { pattern: /\bforty\s+one\b/gi, val: '41' },
    { pattern: /\bforty\b/gi, val: '40' },
    { pattern: /\bnaapathu\b/gi, val: '40' },
    { pattern: /\bchaalis\b/gi, val: '40' },

    // Thirties
    { pattern: /\bthirty\s+nine\b/gi, val: '39' },
    { pattern: /\bthirty\s+eight\b/gi, val: '38' },
    { pattern: /\bthirty\s+seven\b/gi, val: '37' },
    { pattern: /\bthirty\s+six\b/gi, val: '36' },
    { pattern: /\bthirty\s+five\b/gi, val: '35' },
    { pattern: /\bthirty\s+four\b/gi, val: '34' },
    { pattern: /\bthirty\s+three\b/gi, val: '33' },
    { pattern: /\bthirty\s+two\b/gi, val: '32' },
    { pattern: /\bthirty\s+one\b/gi, val: '31' },
    { pattern: /\bthirty\b/gi, val: '30' },

    // Twenties
    { pattern: /\btwenty\s+nine\b/gi, val: '29' },
    { pattern: /\btwenty\s+eight\b/gi, val: '28' },
    { pattern: /\btwenty\s+seven\b/gi, val: '27' },
    { pattern: /\btwenty\s+six\b/gi, val: '26' },
    { pattern: /\btwenty\s+five\b/gi, val: '25' },
    { pattern: /\btwenty\s+four\b/gi, val: '24' },
    { pattern: /\btwenty\s+three\b/gi, val: '23' },
    { pattern: /\btwenty\s+two\b/gi, val: '22' },
    { pattern: /\btwenty\s+one\b/gi, val: '21' },
    { pattern: /\btwenty\b/gi, val: '20' },

    // Teens
    { pattern: /\bnineteen\b/gi, val: '19' },
    { pattern: /\beighteen\b/gi, val: '18' },
    { pattern: /\bseventeen\b/gi, val: '17' },
    { pattern: /\bsixteen\b/gi, val: '16' },
    { pattern: /\bfifteen\b/gi, val: '15' },
    { pattern: /\bfourteen\b/gi, val: '14' },
    { pattern: /\bthirteen\b/gi, val: '13' },
    { pattern: /\btwelve\b/gi, val: '12' },
    { pattern: /\beleven\b/gi, val: '11' },
    { pattern: /\bten\b/gi, val: '10' },

    // Units
    { pattern: /\bnine\b/gi, val: '9' },
    { pattern: /\beight\b/gi, val: '8' },
    { pattern: /\bseven\b/gi, val: '7' },
    { pattern: /\bsix\b/gi, val: '6' },
    { pattern: /\bfive\b/gi, val: '5' },
    { pattern: /\bfour\b/gi, val: '4' },
    { pattern: /\bthree\b/gi, val: '3' },
    { pattern: /\btwo\b/gi, val: '2' },
    { pattern: /\bone\b/gi, val: '1' },

    // Tanglish phonetic numbers
    { pattern: /\bmuppathi\s*aaru\b/gi, val: '36' },
    { pattern: /\bmuppathi\s*ettu\b/gi, val: '38' },
    { pattern: /\bmuppathi\s*naalu\b/gi, val: '34' },
    { pattern: /\bmuppathi\s*rendu\b/gi, val: '32' },
    { pattern: /\bmuppathu\b/gi, val: '30' },
    { pattern: /\bmuppadhu\b/gi, val: '30' },
    { pattern: /\birupathi\s*ettu\b/gi, val: '28' },
    { pattern: /\birupathi\s*aaru\b/gi, val: '26' },
    { pattern: /\birupathi\s*ainthu\b/gi, val: '25' },
    { pattern: /\bpathinaalu\b/gi, val: '14' },
    { pattern: /\bpathinen\b/gi, val: '18' },
    { pattern: /\bpathinaaru\b/gi, val: '16' },
    { pattern: /\bpathinanchu\b/gi, val: '15' },
    { pattern: /\bpathu\b/gi, val: '10' },

    // Hinglish phonetic numbers
    { pattern: /\bchhattis\b/gi, val: '36' },
    { pattern: /\bchhattees\b/gi, val: '36' },
    { pattern: /\baththees\b/gi, val: '38' },
    { pattern: /\bchautees\b/gi, val: '34' },
    { pattern: /\battis\b/gi, val: '32' },
    { pattern: /\btees\b/gi, val: '30' },
    { pattern: /\batthaiis\b/gi, val: '28' },
    { pattern: /\batthais\b/gi, val: '28' },
    { pattern: /\bchaudah\b/gi, val: '14' },
    { pattern: /\bpandrah\b/gi, val: '15' },
    { pattern: /\bsolah\b/gi, val: '16' },
    { pattern: /\bdas\b/gi, val: '10' }
  ];

  for (const { pattern, val } of multiWordNumbers) {
    str = str.replace(pattern, val);
  }

  // Remove inch word padding
  str = str.replace(/\b(?:inches|inch|in)\b/gi, '');
  str = str.replace(/\s+/g, ' ').trim();

  return str;
}

export function detectLanguageMode(text) {
  if (!text) return 'English';
  if (text.match(/[\u0B80-\u0BFF]/)) return 'Tamil (தமிழ்)';
  if (text.match(/[\u0900-\u097F]/)) return 'Hindi (हिंदी)';

  const lower = text.toLowerCase();
  const tanglishMarkers = ['maarbu', 'iduppu', 'uyaram', 'neelam', 'velli', 'vellikilamai', 'rooba', 'kaigal', 'kazhuthu', 'thol', 'alavu', 'naalai', 'indru'];
  const hinglishMarkers = ['kamar', 'lambai', 'shukrawar', 'somwar', 'mangalwar', 'rupaye', 'chhati', 'gala', 'aasteen', 'bazu', 'naap', 'aadha', 'kal', 'aaj'];

  if (tanglishMarkers.some(m => lower.includes(m))) return 'Tanglish (தமிழ்/English)';
  if (hinglishMarkers.some(m => lower.includes(m))) return 'Hinglish (हिंदी/English)';

  return 'English';
}

const MEASUREMENT_SPECS = [
  {
    key: 'chest',
    syns: ['chest', 'bust', 'maarbu', 'marbu', 'chhati', 'மார்பு', 'மார்', 'चेस्ट', 'सीना'],
    min: 24, max: 56
  },
  {
    key: 'waist',
    syns: ['waist', 'underbust', 'iduppu', 'idupu', 'kamar', 'இடுப்பு', 'कमर', 'वेस्ट'],
    min: 20, max: 50
  },
  {
    key: 'length',
    syns: ['length', 'full length', 'height', 'uyaram', 'neelam', 'lambai', 'lambaai', 'உயரம்', 'நீளம்', 'लंबाई'],
    min: 10, max: 56
  },
  {
    key: 'shoulder',
    syns: ['shoulder', 'thol', 'thozh', 'kandha', 'தோள்', 'கந்தா', 'कंधा', 'शोल्डर'],
    min: 10, max: 22
  },
  {
    key: 'sleeveLength',
    syns: ['sleeve length', 'sleeve', 'kai neelam', 'kai', 'கை நீளம்', 'கை', 'आस्तीन', 'बाजू'],
    min: 3, max: 30
  },
  {
    key: 'sleeveRound',
    syns: ['sleeve round', 'kai suttru', 'kai round', 'கை சுற்றளவு', 'மோஹரி', 'मोहरी'],
    min: 7, max: 24
  },
  {
    key: 'armhole',
    syns: ['armhole', 'mudukku', 'ஆர்ம்ஹோல்', 'ஆர்ம்கோல்', 'आर्महोल'],
    min: 10, max: 26
  },
  {
    key: 'frontNeck',
    syns: ['front neck', 'mun kazhuthu', 'முன் கழுத்து', 'आगे का गला'],
    min: 4, max: 12
  },
  {
    key: 'backNeck',
    syns: ['back neck', 'pin kazhuthu', 'பின் கழுத்து', 'पीछे का गला'],
    min: 4, max: 15
  },
  {
    key: 'apexDot',
    syns: ['apex', 'dot point', 'bust point', 'டாட்', 'डाट'],
    min: 7, max: 15
  },
  {
    key: 'hip',
    syns: ['hip', 'seat', 'seatu', 'சீட்', 'हिप'],
    min: 26, max: 60
  }
];

export function extractMeasurementsWispr(normalizedText) {
  const norm = normalizedText.toLowerCase().replace(/[,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const tokens = norm.split(' ').filter(Boolean);
  const allSyns = new Set(MEASUREMENT_SPECS.flatMap(s => s.syns));

  // Determine whether the speaker is using Suffix (e.g. "36 chest 30 waist") or Prefix (e.g. "chest 36 waist 30")
  let style = 'prefix';
  for (let i = 0; i < tokens.length - 1; i++) {
    const isNum = /^\d+(?:\.\d+)?$/.test(tokens[i]);
    const isSyn = allSyns.has(tokens[i]) || allSyns.has(tokens[i] + ' ' + tokens[i+1]);
    const nextIsNum = /^\d+(?:\.\d+)?$/.test(tokens[i+1]);
    const nextIsSyn = allSyns.has(tokens[i+1]);

    if (isNum && nextIsSyn) { style = 'suffix'; break; }
    if (isSyn && nextIsNum) { style = 'prefix'; break; }
  }

  const measurements = {};
  const usedTokens = new Set();

  for (let i = 0; i < tokens.length; i++) {
    const single = tokens[i];
    const double = i < tokens.length - 1 ? tokens[i] + ' ' + tokens[i+1] : '';

    for (const spec of MEASUREMENT_SPECS) {
      if (measurements[spec.key]) continue;

      let matched = false;
      let advance = 0;
      if (double && spec.syns.includes(double)) {
        matched = true;
        advance = 1;
      } else if (spec.syns.includes(single)) {
        matched = true;
        advance = 0;
      }

      if (matched) {
        if (style === 'suffix') {
          // Look behind
          const prevTok = i > 0 ? tokens[i - 1] : null;
          if (prevTok && /^\d+(?:\.\d+)?$/.test(prevTok) && !usedTokens.has(i - 1)) {
            const val = parseFloat(prevTok);
            if (val >= spec.min && val <= spec.max) {
              measurements[spec.key] = prevTok;
              usedTokens.add(i - 1);
              i += advance;
              break;
            }
          }
        } else {
          // Look ahead
          const nextTok = tokens[i + 1 + advance];
          if (nextTok && /^\d+(?:\.\d+)?$/.test(nextTok) && !usedTokens.has(i + 1 + advance)) {
            const val = parseFloat(nextTok);
            if (val >= spec.min && val <= spec.max) {
              measurements[spec.key] = nextTok;
              usedTokens.add(i + 1 + advance);
              i += advance;
              break;
            }
          }
        }
      }
    }
  }

  // Fallback: If tailor simply dictates numbers in sequence e.g. "14.5 36 30 14 10.5"
  if (Object.keys(measurements).length === 0) {
    const pureNumbers = tokens.filter(t => /^\d+(?:\.\d+)?$/.test(t));
    if (pureNumbers.length >= 3) {
      const standardOrder = ['length', 'chest', 'waist', 'shoulder', 'sleeveLength', 'armhole'];
      pureNumbers.slice(0, standardOrder.length).forEach((num, idx) => {
        measurements[standardOrder[idx]] = num;
      });
    }
  }

  return measurements;
}

export function parseTailoringVoiceCommand(transcript, existingCustomers = []) {
  if (!transcript || typeof transcript !== 'string') return null;

  const raw = transcript.trim();
  const normalized = normalizeSpokenNumbers(raw);
  const lower = normalized.toLowerCase();
  const detectedLanguage = detectLanguageMode(raw);

  // 1. EXTRACT MEASUREMENTS
  const measurements = extractMeasurementsWispr(normalized);

  // 2. EXTRACT CUSTOMER NAME
  let extractedCustomerName = "";
  let matchedCustomer = null;

  const stopWords = new Set([
    'new', 'order', 'a', 'the', 'lining', 'simple', 'blouse', 'blows', 
    'blow', 'blouses', 'customer', 'delivery', 'advance', 'measurements', 
    'measurement', 'chest', 'waist', 'length', 'chhati', 'kamar', 'maarbu', 
    'iduppu', 'today', 'tomorrow', 'friday', 'saturday', 'sunday', 'monday', 
    'tuesday', 'wednesday', 'thursday', 'thirty', 'twenty', 'fourteen', 
    'sixteen', 'inch', 'inches', 'அளவு', 'ஆர்டர்', 'ब्लाउज', 'डिलीवरी', 'एडवांस'
  ]);

  if (Array.isArray(existingCustomers)) {
    for (const c of existingCustomers) {
      if (c.name && lower.includes(c.name.toLowerCase())) {
        extractedCustomerName = c.name;
        matchedCustomer = c;
        break;
      }
      if (c.nameTamil && raw.includes(c.nameTamil)) {
        extractedCustomerName = c.name;
        matchedCustomer = c;
        break;
      }
    }
  }

  if (!extractedCustomerName) {
    const prefixMatch = raw.match(/(?:customer|order\s+for|for|name\s+is|கஸ்டமர்|பெயர்|कस्टमर|ग्राहक)\s+([A-Za-z\u0B80-\u0BFF\u0900-\u097F]+(?:\s+[A-Za-z\u0B80-\u0BFF\u0900-\u097F]+)?)/i);
    if (prefixMatch && prefixMatch[1]) {
      const cand = prefixMatch[1].trim();
      if (!stopWords.has(cand.toLowerCase()) && cand.length >= 2) {
        extractedCustomerName = cand;
      }
    }
  }

  if (!extractedCustomerName) {
    const words = raw.split(/\s+/);
    for (const w of words) {
      const clean = w.replace(/[^a-zA-Z\u0B80-\u0BFF\u0900-\u097F]/g, '');
      if (clean.length >= 3 && !stopWords.has(clean.toLowerCase()) && isNaN(clean)) {
        extractedCustomerName = clean.charAt(0).toUpperCase() + clean.slice(1);
        break;
      }
    }
  }

  // 3. DETECT ALL TYPES OF GARMENTS & STITCHING
  let garmentTitle = "Lining Blouse";
  let garmentTitleTamil = "லைனிங் பிளவுஸ்";
  let defaultPrice = 420;

  const isLining = lower.includes("lining") || lower.includes("லைனிங்") || lower.includes("लाइनिंग");
  const isAari = lower.includes("aari") || lower.includes("embroidery") || lower.includes("designer") || lower.includes("ஆரி") || lower.includes("maggam");
  const isPrincess = lower.includes("princess") || lower.includes("பிரின்சஸ்");
  const isKatori = lower.includes("katori") || lower.includes("கட்டோரி");
  const isCollar = lower.includes("collar") || lower.includes("high neck") || lower.includes("காலர்");
  const isBoatNeck = lower.includes("boat neck") || lower.includes("போட் நெக்");
  const isBlouse = lower.includes("blouse") || lower.includes("blows") || lower.includes("blow") || lower.includes("பிளவுஸ்") || lower.includes("ब्लाउज");

  const isAnarkali = lower.includes("anarkali") || lower.includes("umbrella") || lower.includes("அனார்கலி");
  const isPatiala = lower.includes("patiala") || lower.includes("dhoti") || lower.includes("பாட்டியாலா");
  const isPalazzo = lower.includes("palazzo") || lower.includes("பலாஸோ");
  const isKurti = lower.includes("kurti") || lower.includes("kurta") || lower.includes("குர்த்தி");
  const isChuridar = lower.includes("churidar") || lower.includes("salwar") || lower.includes("suit") || lower.includes("சுடிதார்") || lower.includes("சல்வார்");

  const isLehenga = lower.includes("lehenga") || lower.includes("ghagra") || lower.includes("லெஹெங்கா");
  const isDhavani = lower.includes("dhavani") || lower.includes("half saree") || lower.includes("தாவணி");
  const isPavadai = lower.includes("pavadai") || lower.includes("pattu pavadai") || lower.includes("பாவாடை");
  const isGown = lower.includes("gown") || lower.includes("frock") || lower.includes("பிராக்") || lower.includes("கவுன்");

  const isSareeKuchu = lower.includes("kuchu") || lower.includes("tassel") || lower.includes("குச்சு");
  const isSareeFall = lower.includes("fall") || lower.includes("pico") || lower.includes("பால்ஸ்") || lower.includes("பிகோ");
  const isInskirt = lower.includes("inskirt") || lower.includes("petticoat") || lower.includes("உள்பாவாடை");

  const isShirt = lower.includes("shirt") || lower.includes("சட்டை");
  const isPant = lower.includes("pant") || lower.includes("trouser") || lower.includes("பேண்ட்");
  const isAlteration = lower.includes("alter") || lower.includes("tight") || lower.includes("loose") || lower.includes("அல்ட்ரேஷன்");

  // Priority Matching
  if (isLehenga) {
    garmentTitle = "Lehenga Choli / Ghagra";
    garmentTitleTamil = "லெஹெங்கா சோளி தையல்";
    defaultPrice = 1200;
  } else if (isDhavani) {
    garmentTitle = "Half Saree / Dhavani Set";
    garmentTitleTamil = "தாவணி பாவாடை பிளவுஸ்";
    defaultPrice = 950;
  } else if (isPavadai) {
    garmentTitle = "Pattu Pavadai Sattai (Kids)";
    garmentTitleTamil = "பட்டு பாவாடை சட்டை";
    defaultPrice = 450;
  } else if (isGown) {
    garmentTitle = "Western Long Gown / Frock";
    garmentTitleTamil = "நீள கவுன் / பிராக்";
    defaultPrice = 850;
  } else if (isAari && (isBlouse || lower.includes("work"))) {
    garmentTitle = "Bridal Aari Work Blouse";
    garmentTitleTamil = "ஆரி ஒர்க் பிரைடல் பிளவுஸ்";
    defaultPrice = 1500;
  } else if (isPrincess && isBlouse) {
    garmentTitle = "Princess Cut Blouse";
    garmentTitleTamil = "பிரின்சஸ் கட் பிளவுஸ்";
    defaultPrice = 650;
  } else if (isCollar && isBlouse) {
    garmentTitle = "Collar Neck Blouse";
    garmentTitleTamil = "காலர் நெக் பிளவுஸ்";
    defaultPrice = 500;
  } else if (isBoatNeck && isBlouse) {
    garmentTitle = "Boat Neck Blouse";
    garmentTitleTamil = "போட் நெக் பிளவுஸ்";
    defaultPrice = 480;
  } else if (isKatori && isBlouse) {
    garmentTitle = "Katori Cut Blouse";
    garmentTitleTamil = "கட்டோரி கட் பிளவுஸ்";
    defaultPrice = 350;
  } else if (isLining && isBlouse) {
    garmentTitle = "Lining Blouse (Double Stitch)";
    garmentTitleTamil = "லைனிங் பிளவுஸ்";
    defaultPrice = 420;
  } else if (isBlouse) {
    garmentTitle = "Ordinary Simple Blouse";
    garmentTitleTamil = "சாதாரண பிளவுஸ்";
    defaultPrice = 220;
  } else if (isAnarkali) {
    garmentTitle = "Anarkali Suit / Umbrella Flare";
    garmentTitleTamil = "அனார்கலி சுடிதார்";
    defaultPrice = 850;
  } else if (isPatiala) {
    garmentTitle = "Patiala / Dhoti Salwar Suit";
    garmentTitleTamil = "பாட்டியாலா சல்வார் செட்";
    defaultPrice = 600;
  } else if (isPalazzo) {
    garmentTitle = "Palazzo Pant Suit";
    garmentTitleTamil = "பலாஸோ பேண்ட் சுடிதார்";
    defaultPrice = 550;
  } else if (isKurti) {
    garmentTitle = "Designer Kurti / Kurta";
    garmentTitleTamil = "டிசைனர் குர்த்தி டாப்";
    defaultPrice = 320;
  } else if (isChuridar) {
    garmentTitle = isLining ? "Lining Churidar Set" : "Ordinary Plain Churidar";
    garmentTitleTamil = isLining ? "லைனிங் சுடிதார் செட்" : "சாதாரண சுடிதார்";
    defaultPrice = isLining ? 580 : 380;
  } else if (isSareeKuchu) {
    garmentTitle = "Silk Thread Saree Kuchu";
    garmentTitleTamil = "சேலை குச்சு / டசல்ஸ்";
    defaultPrice = 250;
  } else if (isSareeFall) {
    garmentTitle = "Saree Fall & Pico Stitches";
    garmentTitleTamil = "சேலை பால்ஸ் & பிகோ";
    defaultPrice = 90;
  } else if (isInskirt) {
    garmentTitle = "Cotton Inskirt / Petticoat";
    garmentTitleTamil = "உள்பாவாடை / இன்ஸ்கர்ட்";
    defaultPrice = 140;
  } else if (isShirt) {
    garmentTitle = "Men's Formal / Casual Shirt";
    garmentTitleTamil = "ஆண்கள் சட்டை";
    defaultPrice = 350;
  } else if (isPant) {
    garmentTitle = "Formal Trousers / Pant";
    garmentTitleTamil = "பேண்ட் தையல்";
    defaultPrice = 450;
  } else if (isAlteration) {
    garmentTitle = "Garment Alteration / Tightening";
    garmentTitleTamil = "அல்ட்ரேஷன் / சரிசெய்தல்";
    defaultPrice = 60;
  }

  // 4. ADVANCE PAYMENT
  let advanceAmount = 0;
  const advPatterns = [
    /(?:advance|paid|pay|அட்வான்ஸ்|முன்தொகை|एडवांस|पेशगी|rooba|rupees|rs|ரூபாய்|रुपये)\s*[:=]?\s*(\d{2,5})/i,
    /(\d{2,5})\s*(?:advance|அட்வான்ஸ்|एडवांस|rupees|rooba|roopay|rs|ரூபாய்|रुपये)/i
  ];
  for (const pat of advPatterns) {
    const m = lower.match(pat);
    if (m && m[1]) {
      const num = parseInt(m[1], 10);
      if (num >= 50) {
        advanceAmount = num;
        break;
      }
    }
  }

  // 5. DELIVERY DATE
  const today = new Date();
  let deliveryDate = new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  let deliveryDayLabel = "4 days";

  if (lower.includes("friday") || lower.includes("velli") || lower.includes("வெள்ளி") || lower.includes("shukrawar") || lower.includes("शुक्रवार")) {
    deliveryDate = getNextDay(5);
    deliveryDayLabel = "Friday";
  } else if (lower.includes("saturday") || lower.includes("sani") || lower.includes("சனி") || lower.includes("shanivar") || lower.includes("शनिवार")) {
    deliveryDate = getNextDay(6);
    deliveryDayLabel = "Saturday";
  } else if (lower.includes("sunday") || lower.includes("gnayiru") || lower.includes("ஞாயிறு") || lower.includes("raviwar") || lower.includes("itwar")) {
    deliveryDate = getNextDay(0);
    deliveryDayLabel = "Sunday";
  } else if (lower.includes("monday") || lower.includes("thingal") || lower.includes("திங்கள்") || lower.includes("somwar")) {
    deliveryDate = getNextDay(1);
    deliveryDayLabel = "Monday";
  } else if (lower.includes("tuesday") || lower.includes("sevvai") || lower.includes("செவ்வாய்") || lower.includes("mangalwar")) {
    deliveryDate = getNextDay(2);
    deliveryDayLabel = "Tuesday";
  } else if (lower.includes("wednesday") || lower.includes("budhan") || lower.includes("புதன்") || lower.includes("budhwar")) {
    deliveryDate = getNextDay(3);
    deliveryDayLabel = "Wednesday";
  } else if (lower.includes("thursday") || lower.includes("vyazhan") || lower.includes("வியாழன்") || lower.includes("guruwar")) {
    deliveryDate = getNextDay(4);
    deliveryDayLabel = "Thursday";
  } else if (lower.includes("tomorrow") || lower.includes("naalai") || lower.includes("நாளை") || lower.includes("kal")) {
    deliveryDate = new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    deliveryDayLabel = "Tomorrow";
  } else if (lower.includes("today") || lower.includes("indru") || lower.includes("இன்று") || lower.includes("aaj")) {
    deliveryDate = today.toISOString().split('T')[0];
    deliveryDayLabel = "Today";
  }

  return {
    rawTranscript: transcript,
    normalizedText: normalized,
    detectedLanguage,
    customerName: extractedCustomerName || "Customer",
    matchedCustomer,
    garmentType: isChuridar ? 'churidar' : 'blouse',
    garmentTitle,
    garmentTitleTamil,
    stitchingPrice: defaultPrice,
    advancePaid: advanceAmount,
    balanceDue: Math.max(0, defaultPrice - advanceAmount),
    deliveryDate,
    deliveryDayLabel,
    measurements,
    hasMeasurements: Object.keys(measurements).length > 0,
    confidence: Object.keys(measurements).length > 0 ? 98 : 88
  };
}

function getNextDay(targetDay) {
  const d = new Date();
  const day = d.getDay();
  let diff = targetDay - day;
  if (diff <= 0) diff += 7;
  d.setDate(d.getDate() + diff);
  return d.toISOString().split('T')[0];
}

export function speakFeedback(text, language = 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    const voices = window.speechSynthesis.getVoices();
    if (language === 'ta' || text.match(/[\u0B80-\u0BFF]/)) {
      const taVoice = voices.find(v => v.lang.startsWith('ta') || v.name.toLowerCase().includes('tamil'));
      if (taVoice) utterance.voice = taVoice;
      utterance.lang = 'ta-IN';
    } else {
      const enVoice = voices.find(v => v.lang === 'en-IN' || v.name.includes('India') || v.lang.startsWith('en'));
      if (enVoice) utterance.voice = enVoice;
      utterance.lang = 'en-IN';
    }
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn("Speech synthesis unavailable:", err);
  }
}
