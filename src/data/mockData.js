export const initialCustomers = [
  {
    id: "cust-1",
    name: "Priya Murugan",
    nameTamil: "பிரியா முருகன்",
    phone: "9840123456",
    address: "12, Sannathi Street, Mylapore, Chennai",
    createdAt: "2026-11-10T10:30:00Z",
    notes: "Prefers deep U-back neck with matching rope & latkan. Regular customer."
  },
  {
    id: "cust-2",
    name: "Deepa Sundaram",
    nameTamil: "தீபா சுந்தரம்",
    phone: "9841287654",
    address: "45, Gandhi Road, Tambaram, Chennai",
    createdAt: "2026-11-14T14:15:00Z",
    notes: "Churidar bottom should be semi-patiala style, loose around ankles."
  },
  {
    id: "cust-3",
    name: "Ananya Vignesh",
    nameTamil: "அனன்யா விக்னேஷ்",
    phone: "9790811223",
    address: "8, Cross Street, T. Nagar, Chennai",
    createdAt: "2026-11-18T16:45:00Z",
    notes: "Bridal sister blouse with full grand Aari work, urgent delivery needed."
  },
  {
    id: "cust-4",
    name: "Lakshmi Narayanan",
    nameTamil: "லட்சுமி நாராயணன்",
    phone: "9444099887",
    address: "21, South Mada Street, Triplicane, Chennai",
    createdAt: "2026-11-20T11:00:00Z",
    notes: "Provides pure cotton lining cloth along with saree bit."
  },
  {
    id: "cust-5",
    name: "Kausalya Ramesh",
    nameTamil: "கௌசல்யா ரமேஷ்",
    phone: "9884455667",
    address: "3B, Rose Apartments, Velachery, Chennai",
    createdAt: "2026-11-22T09:20:00Z",
    notes: "Princess cut blouse specialist requirement. Front boat neck."
  }
];

export const initialMeasurements = [
  {
    id: "meas-1",
    customerId: "cust-1",
    customerName: "Priya Murugan",
    garmentType: "blouse",
    updatedAt: "2026-11-20T12:00:00Z",
    values: {
      length: "14.5",
      chest: "36.0",
      waist: "30.0",
      shoulder: "14.0",
      sleeveLength: "10.5",
      sleeveRound: "11.5",
      frontNeck: "6.5",
      backNeck: "9.0",
      armhole: "15.5",
      apexDot: "9.5"
    },
    notes: "Needs 1.5 inch extra seam allowance inside for future alterations."
  },
  {
    id: "meas-2",
    customerId: "cust-2",
    customerName: "Deepa Sundaram",
    garmentType: "churidar",
    updatedAt: "2026-11-22T15:30:00Z",
    values: {
      topLength: "42.0",
      chest: "38.0",
      waist: "32.0",
      hip: "40.0",
      shoulder: "14.5",
      sleeveLength: "16.0",
      bottomLength: "38.0",
      bottomWaist: "34.0",
      thigh: "24.0",
      ankle: "13.0"
    },
    notes: "3/4th sleeve length. Semi-patiala salwar pleats."
  }
];

export const initialOrders = [
  {
    id: "ord-101",
    orderNumber: "TH-101",
    customerId: "cust-1",
    customerName: "Priya Murugan",
    customerPhone: "9840123456",
    garmentType: "blouse",
    garmentName: "Lining Blouse (Double Stitch)",
    garmentNameTamil: "லைனிங் பிளவுஸ் (இரட்டை தையல்)",
    quantity: 1,
    status: "stitching",
    orderDate: "2026-11-25",
    deliveryDate: "2026-12-04",
    stitchingPrice: 420,
    extrasPrice: 80,
    totalPrice: 500,
    advancePaid: 200,
    balanceDue: 300,
    paymentStatus: "partial",
    urgency: "urgent",
    notes: "Deep round back neck with gold piping & handmade rope latkan."
  },
  {
    id: "ord-102",
    orderNumber: "TH-102",
    customerId: "cust-2",
    customerName: "Deepa Sundaram",
    customerPhone: "9841287654",
    garmentType: "churidar",
    garmentName: "Lining Churidar Set",
    garmentNameTamil: "லைனிங் சுடிதார் செட்",
    quantity: 1,
    status: "cutting",
    orderDate: "2026-11-26",
    deliveryDate: "2026-12-05",
    stitchingPrice: 580,
    extrasPrice: 0,
    totalPrice: 580,
    advancePaid: 300,
    balanceDue: 280,
    paymentStatus: "partial",
    urgency: "normal",
    notes: "Side slit kurti with semi-patiala pant."
  },
  {
    id: "ord-103",
    orderNumber: "TH-103",
    customerId: "cust-3",
    customerName: "Ananya Vignesh",
    customerPhone: "9790811223",
    garmentType: "blouse",
    garmentName: "Bridal Aari Work Blouse",
    garmentNameTamil: "ஆரி ஒர்க் பிரைடல் பிளவுஸ்",
    quantity: 1,
    status: "ready",
    orderDate: "2026-11-22",
    deliveryDate: "2026-12-02",
    stitchingPrice: 1500,
    extrasPrice: 0,
    totalPrice: 1500,
    advancePaid: 1000,
    balanceDue: 500,
    paymentStatus: "partial",
    urgency: "urgent",
    notes: "Grand bridal zari & stone aari work on sleeves & back neck."
  },
  {
    id: "ord-104",
    orderNumber: "TH-104",
    customerId: "cust-4",
    customerName: "Lakshmi Narayanan",
    customerPhone: "9444099887",
    garmentType: "blouse",
    garmentName: "Ordinary Simple Blouse (Set of 2)",
    garmentNameTamil: "சாதாரண பிளவுஸ் (2 எண்ணிக்கை)",
    quantity: 2,
    status: "received",
    orderDate: "2026-11-28",
    deliveryDate: "2026-12-06",
    stitchingPrice: 440,
    extrasPrice: 0,
    totalPrice: 440,
    advancePaid: 100,
    balanceDue: 340,
    paymentStatus: "partial",
    urgency: "normal",
    notes: "Cloth already washed and ironed by customer."
  }
];

// Comprehensive catalogue covering all types of Indian tailoring & cloth stitching
export const initialRates = [
  // 1. Blouses (பிளவுஸ் வகைகள்)
  { id: "rate-1", name: "Ordinary Simple Blouse", nameTamil: "சாதாரண பிளவுஸ் (Normal Cut)", price: 220, category: "Blouse" },
  { id: "rate-2", name: "Lining Blouse (Double Stitch)", nameTamil: "லைனிங் பிளவுஸ் (Double Stitch)", price: 420, category: "Blouse" },
  { id: "rate-3", name: "Princess Cut Blouse with Pads", nameTamil: "பிரின்சஸ் கட் பிளவுஸ் (Padded)", price: 650, category: "Blouse" },
  { id: "rate-4", name: "Designer / Aari Embroidery Blouse", nameTamil: "ஆரி ஒர்க் டிசைனர் பிளவுஸ்", price: 1500, category: "Blouse" },
  { id: "rate-5", name: "Katori Cut Blouse", nameTamil: "கட்டோரி கட் பிளவுஸ்", price: 350, category: "Blouse" },
  { id: "rate-6", name: "High Neck / Collar Neck Blouse", nameTamil: "காலர் நெக் / ஹை நெக் பிளவுஸ்", price: 500, category: "Blouse" },
  { id: "rate-7", name: "Boat Neck Designer Blouse", nameTamil: "போட் நெக் பிளவுஸ்", price: 480, category: "Blouse" },
  { id: "rate-8", name: "Sleeveless Blouse with Piping", nameTamil: "ஸ்லீவ்லெஸ் பிளவுஸ் (பைப்பிங்)", price: 380, category: "Blouse" },
  { id: "rate-9", name: "Potli Button / Back Open Blouse", nameTamil: "பாட்லி பட்டன் டிசைன் பிளவுஸ்", price: 550, category: "Blouse" },

  // 2. Churidar & Salwar (சுடிதார் & சல்வார் வகைகள்)
  { id: "rate-10", name: "Ordinary Plain Churidar / Salwar", nameTamil: "சாதாரண சுடிதார் செட்", price: 380, category: "Churidar" },
  { id: "rate-11", name: "Lining Churidar Set", nameTamil: "லைனிங் சுடிதார் செட்", price: 580, category: "Churidar" },
  { id: "rate-12", name: "Anarkali Suit / Umbrella Flare", nameTamil: "அனார்கலி சுடிதார் (அம்ப்ரெல்லா)", price: 850, category: "Churidar" },
  { id: "rate-13", name: "Patiala / Dhoti Salwar Suit", nameTamil: "பாட்டியாலா சல்வார் செட்", price: 600, category: "Churidar" },
  { id: "rate-14", name: "Palazzo / Straight Pant Suit", nameTamil: "பலாஸோ பேண்ட் சுடிதார்", price: 550, category: "Churidar" },
  { id: "rate-15", name: "Designer Kurti / Kurta Top", nameTamil: "டிசைனர் குர்த்தி டாப்", price: 320, category: "Churidar" },
  { id: "rate-16", name: "Feeding Kurti with Side Zippers", nameTamil: "ஃபீடிங் குர்த்தி (ஜிப் வைத்து)", price: 400, category: "Churidar" },
  { id: "rate-17", name: "A-Line Long Kurti with Slits", nameTamil: "ஏ-லைன் லாங் குர்த்தி", price: 350, category: "Churidar" },

  // 3. Traditional & Festive Wear (பாரம்பரிய & விசேஷ ஆடைகள்)
  { id: "rate-18", name: "Pattu Pavadai Sattai (Kids)", nameTamil: "பட்டு பாவாடை சட்டை (குழந்தைகள்)", price: 450, category: "Traditional" },
  { id: "rate-19", name: "Half Saree / Dhavani Set", nameTamil: "தாவணி பாவாடை & பிளவுஸ்", price: 950, category: "Traditional" },
  { id: "rate-20", name: "Lehenga Choli / Ghagra Stitching", nameTamil: "லெஹெங்கா சோளி தையல்", price: 1200, category: "Traditional" },
  { id: "rate-21", name: "Western Long Gown / Evening Dress", nameTamil: "லாங் கவுன் / ஈவினிங் கவுன்", price: 850, category: "Traditional" },
  { id: "rate-22", name: "Kids Birthday Frock / Net Frock", nameTamil: "குழந்தைகள் பர்த்டே பிராக்", price: 400, category: "Traditional" },

  // 4. Sarees, Falls & Draping (சேலை வேலைகள் & பிகோ)
  { id: "rate-23", name: "Saree Fall & Pico Stitches", nameTamil: "சேலை பால்ஸ் & பிகோ", price: 90, category: "Sarees" },
  { id: "rate-24", name: "Silk Thread Saree Kuchu / Tassels", nameTamil: "சேலை குச்சு / பட்டு நூல் டசல்ஸ்", price: 250, category: "Sarees" },
  { id: "rate-25", name: "One-Minute Readymade Pleated Saree", nameTamil: "ரெடிமேட் ப்ளீட்ஸ் சேலை (1-Minute)", price: 450, category: "Sarees" },
  { id: "rate-26", name: "Zari Border & Lace Attachment", nameTamil: "சேலை பார்டர் / லேஸ் பொருத்துதல்", price: 150, category: "Sarees" },
  { id: "rate-27", name: "Saree Net Patch & Stone Fixing", nameTamil: "ஸ்டோன் ஒட்டுதல் / நெட் பேட்ச்", price: 200, category: "Sarees" },

  // 5. Bottom Wear & Inskirts (கீழாடைகள்)
  { id: "rate-28", name: "Cotton Inskirt / Petticoat (Normal)", nameTamil: "சாதாரண உள்பாவாடை / இன்ஸ்கர்ட்", price: 140, category: "Bottoms" },
  { id: "rate-29", name: "6-Panel / 8-Panel Fishcut Inskirt", nameTamil: "6-பாக உள்பாவாடை (ஃபிஷ்கட்)", price: 180, category: "Bottoms" },
  { id: "rate-30", name: "Saree Silhouette Shapewear", nameTamil: "ஷேப்வேர் உள்பாவாடை தையல்", price: 280, category: "Bottoms" },
  { id: "rate-31", name: "Ladies Cigarette / Pencil Pants", nameTamil: "பென்சில் பேண்ட் / சிகரெட் பேண்ட்", price: 300, category: "Bottoms" },
  { id: "rate-32", name: "Tulip Pants / Dhoti Pants", nameTamil: "துலிப் பேண்ட் / தோத்தி பேண்ட்", price: 350, category: "Bottoms" },

  // 6. Men's Wear & Uniforms (ஆண்கள் & பள்ளி சீருடைகள்)
  { id: "rate-33", name: "Men's Formal / Casual Shirt", nameTamil: "ஆண்கள் சட்டை (Formal / Casual)", price: 350, category: "MenKids" },
  { id: "rate-34", name: "Men's Formal Trousers / Pant", nameTamil: "ஆண்கள் பேண்ட் (Formal Pant)", price: 450, category: "MenKids" },
  { id: "rate-35", name: "Men's Kurta & Pyjama Set", nameTamil: "ஆண்கள் குர்தா & பைஜாமா", price: 600, category: "MenKids" },
  { id: "rate-36", name: "School Uniform Set (Shirt + Skirt/Pant)", nameTamil: "பள்ளி சீருடை செட் (சட்டை + பேண்ட்/பாவாடை)", price: 400, category: "MenKids" },

  // 7. Alterations & Quick Fixes (அல்ட்ரேஷன் & பழுது பார்த்தல்)
  { id: "rate-37", name: "Garment Tightening / Size Alteration", nameTamil: "சைஸ் சரிசெய்தல் / டைட் செய்தல்", price: 60, category: "Alteration" },
  { id: "rate-38", name: "Length Shortening & Bottom Hemming", nameTamil: "உயரம் குறைத்தல் / மடிப்பு தையல்", price: 50, category: "Alteration" },
  { id: "rate-39", name: "Concealed / Regular Zip Replacement", nameTamil: "ஜிப் மாற்றுதல் (Concealed Zip)", price: 70, category: "Alteration" },
  { id: "rate-40", name: "Hook Fixing & Button Attachment", nameTamil: "கொக்கி கட்டுதல் / பட்டன் மாட்டுதல்", price: 40, category: "Alteration" },
  { id: "rate-41", name: "Neck Piping / Latkan Dori Rope", nameTamil: "பைப்பிங் / லட்கன் கயிறு பொருத்துதல்", price: 80, category: "Alteration" }
];
