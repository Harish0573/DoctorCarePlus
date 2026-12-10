import { CITY_LIST, OFFICIAL_LOCATION } from "../data/featuredDoctors";

const EMERGENCY_KEYWORDS = [
  "chest pain",
  "heart attack",
  "can't breathe",
  "cannot breathe",
  "shortness of breath",
  "breathing trouble",
  "difficulty breathing",
  "fainted",
  "fainting",
  "unconscious",
  "severe bleeding",
  "heavy bleeding",
  "stroke",
  "face drooping",
  "slurred speech",
  "seizure",
  "fits",
  "suicide",
  "self harm",
  "poison",
  "overdose",
  "anaphylaxis",
  "throat swelling",
];

const CONDITION_PROFILES = [
  {
    id: "cold_fever",
    keywords: [
      "cold",
      "cough",
      "fever",
      "flu",
      "sore throat",
      "throat",
      "runny nose",
      "sneezing",
      "blocked nose",
      "congestion",
      "viral",
      "bukhar",
      "khansi",
      "zukam",
      "sardi",
      "gala",
      "chills",
    ],
    specialty: "General Medicine",
    title: "Cold, Cough & Mild Fever",
    severityLevel: "Mild / Everyday Care",
    urgency: "Routine · Home Care or Same-Day Video Visit",
    visitModeSuggestion: "HD Video Consultation",
    step1Short:
      "Sorry you're feeling under the weather. Start with warm fluids and steam inhalation for quick relief. How many days have you had this, and do you have a high fever or body ache?",
    step1Hinglish:
      "Garam paani, adrak chai aur steam lene se turant aaram milega. Yeh kitne din se hai, aur kya tez bukhar ya body ache bhi hai?",
    medicineShort:
      "For mild fever or cold, here are common OTC options to confirm with a pharmacist. Do you have any drug allergies, or would you like me to suggest a General Physician?",
    medicineHinglish:
      "Halke bukhar ya sardi ke liye yeh common OTC options hain (pharmacist se dose confirm karein). Kya aapko koi medicine allergy hai, ya doctor suggest karun?",
    reply:
      "For a mild seasonal cold, sore throat, or low-grade fever, focus on rest, warm fluids, and steam over the next 24–48 hours. If fever rises above 102°F or lasts more than 3 days, consult a General Physician.",
    homeTherapy: [
      "Sip warm water, ginger-honey tea, or clear soup every 2–3 hours.",
      "Take warm steam inhalation for 8–10 minutes and gargle with warm salt water.",
      "Rest well and monitor temperature every 6 hours.",
    ],
    otcMedicineInfo: [
      {
        name: "Paracetamol (Acetaminophen) 500 mg",
        typicalUse: "Commonly used for mild fever, headache, and body aches.",
        precaution:
          "Do not exceed 4 doses in 24 hrs; avoid doubling with combination cold syrups.",
      },
      {
        name: "Saline Nasal Drops / Cetirizine 10 mg",
        typicalUse: "Helps clear nasal blockage, sneezing, and runny nose.",
        precaution: "Cetirizine can cause mild drowsiness; best taken at bedtime.",
      },
    ],
    prepChecklist: [
      "Record your highest temperature and when symptoms started.",
      "Note whether cough is dry or with phlegm.",
      "List any medicines already taken today.",
    ],
    followUpReplies: [
      "Since 2 days, mild fever",
      "Which OTC medicine helps?",
      "Suggest a doctor",
    ],
  },
  {
    id: "headache",
    keywords: [
      "headache",
      "migraine",
      "head pain",
      "sar dard",
      "sir dard",
      "tension headache",
      "sinus pain",
      "dizziness",
      "vertigo",
      "chakkar",
    ],
    specialty: "Neurology",
    title: "Headache & Migraine",
    severityLevel: "Mild / Everyday Care",
    urgency: "Routine · Home Care or Video Visit if Recurring",
    visitModeSuggestion: "HD Video Consultation",
    step1Short:
      "Headaches often flare up from dehydration, screen strain, or missed sleep. Drink a glass of water and rest your eyes in a dim room. Is the pain on one side or all over, and since when?",
    step1Hinglish:
      "Sar dard aksar paani ki kami, screen ya neend kam hone se hota hai. Ek glass paani pi kar thodi der rest karein. Dard ek side hai ya poore sar mein, aur kab se hai?",
    medicineShort:
      "For an everyday mild headache, these standard OTC options are commonly used. Do you get headaches frequently each week, or should I suggest a doctor?",
    medicineHinglish:
      "Normal sar dard ke liye yeh safe OTC options commonly use hote hain. Kya yeh dard baar-baar hota hai, ya kisi doctor ka slot dekhna chahenge?",
    reply:
      "Most everyday headaches come from dehydration, screen fatigue, or poor sleep. Rest in a quiet dim room and hydrate well; consult a doctor if pain is sudden, severe, or recurring.",
    homeTherapy: [
      "Drink 1–2 glasses of water and step away from bright screens for 30 minutes.",
      "Use a cool compress on the forehead or a warm pack on the back of the neck.",
      "Rest in a quiet, dimly lit room with slow deep breathing.",
    ],
    otcMedicineInfo: [
      {
        name: "Paracetamol 500 mg",
        typicalUse: "Gentle first-line relief for mild tension headaches.",
        precaution: "Follow pack limits and avoid taking painkillers more than 2–3 days/week.",
      },
      {
        name: "Ibuprofen 200–400 mg (after food)",
        typicalUse: "Often used for throbbing headaches or mild sinus pressure.",
        precaution: "Always take after food; avoid with acidity, ulcers, or pregnancy.",
      },
    ],
    prepChecklist: [
      "Note pain location (one side, temples, or neck).",
      "Track triggers like screen hours or skipped meals.",
      "List any regular blood pressure or migraine medications.",
    ],
    followUpReplies: [
      "Started today, dull pain",
      "What medicine can I take?",
      "Suggest a specialist",
    ],
  },
  {
    id: "stomach_acidity",
    keywords: [
      "acidity",
      "acid reflux",
      "heartburn",
      "gas",
      "bloating",
      "stomach",
      "indigestion",
      "pet dard",
      "pet kharab",
      "gastric",
      "nausea",
      "vomit",
      "diarrhea",
      "loose motion",
      "constipation",
    ],
    specialty: "General Medicine",
    title: "Acidity, Gas & Stomach Upset",
    severityLevel: "Mild / Everyday Care",
    urgency: "Routine · Home Care or Same-Day Consultation",
    visitModeSuggestion: "HD Video Consultation",
    step1Short:
      "Stomach discomfort or acidity can feel really uneasy. Sip plain water or coconut water slowly and stick to light food for now. Are you having burning acidity, cramps, or loose motions?",
    step1Hinglish:
      "Pet ya acidity ki problem mein halka khana aur thoda-thoda paani ya ORS peena sabse achha hai. Kya aapko jalan, gas, ya loose motion ho raha hai?",
    medicineShort:
      "Here are common OTC options for mild acidity or upset stomach. How long has this lasted, and would you like me to suggest a doctor if it isn't settling?",
    medicineHinglish:
      "Halki acidity ya pet kharab ke liye yeh common OTC options hain. Yeh kitne ghante ya din se hai? Agar aaram na ho toh doctor suggest karun?",
    reply:
      "Mild acidity, gas, or stomach upset usually settles with light meals and steady hydration. Book a doctor promptly if you have persistent vomiting, fever, or sharp abdominal pain.",
    homeTherapy: [
      "Sip plain water, coconut water, or ORS in small frequent sips.",
      "Eat light foods like khichdi, curd rice, or banana; skip oily or spicy items.",
      "Stay upright for 2 hours after meals.",
    ],
    otcMedicineInfo: [
      {
        name: "Liquid Antacid (Magnesium / Aluminium Hydroxide + Simethicone)",
        typicalUse: "Fast temporary relief from heartburn, sour burps, and gas.",
        precaution: "Keep a 2-hour gap from other prescription medicines.",
      },
      {
        name: "WHO Formula ORS",
        typicalUse: "Replaces fluids and electrolytes during mild loose motions.",
        precaution: "Mix in the exact water volume on the sachet and use within 24 hours.",
      },
    ],
    prepChecklist: [
      "Note what you ate in the past 24 hours.",
      "Mention if pain changes before or after eating.",
      "Share any painkillers or antibiotics taken recently.",
    ],
    followUpReplies: [
      "Mostly acidity & gas",
      "Which medicine helps?",
      "Suggest a doctor",
    ],
  },
  {
    id: "skin_hair",
    keywords: [
      "acne",
      "pimple",
      "rash",
      "skin",
      "eczema",
      "itch",
      "itching",
      "khujli",
      "fungal",
      "dandruff",
      "hair fall",
      "hair loss",
      "dry skin",
      "allergy",
      "hives",
      "dermat",
    ],
    specialty: "Dermatology",
    title: "Skin Rash, Acne & Scalp Care",
    severityLevel: "Mild / Everyday Care",
    urgency: "Routine · Video or Clinic Dermatology Visit",
    visitModeSuggestion: "HD Video or In-Clinic Dermatology Visit",
    step1Short:
      "Keep the area clean with lukewarm water and avoid scratching or random steroid creams. Where is the rash or breakout located, and is it itchy or spreading?",
    step1Hinglish:
      "Skin par halka face wash ya lukewarm paani use karein aur khujli ya random steroid cream se bachein. Yeh kis jagah par hai, aur kya tez khujli ya redness hai?",
    medicineShort:
      "For mild surface irritation or acne, these gentle OTC options are commonly used. Since when have you noticed it, and would you like a Dermatologist suggestion?",
    medicineHinglish:
      "Halki skin irritation ya acne ke liye yeh gentle OTC options hain. Yeh kitne din se hai? Chaho toh Dermatologist suggest kar deta hoon.",
    reply:
      "Mild acne, dryness, or seasonal rashes respond best to a gentle, fragrance-free routine. Avoid unprescribed steroid creams and consult a Dermatologist if redness spreads.",
    homeTherapy: [
      "Wash gently with lukewarm water and a soap-free cleanser; pat dry.",
      "Use a cool clean compress for 10 minutes to calm itching.",
      "Avoid scratching or applying unprescribed steroid creams.",
    ],
    otcMedicineInfo: [
      {
        name: "Calamine Lotion / Plain Ceramide Moisturizer",
        typicalUse: "Calms mild itching, heat rash, and dry patches.",
        precaution: "Avoid applying on broken or oozing skin.",
      },
      {
        name: "Salicylic Acid 1–2% Face Wash (mild acne)",
        typicalUse: "Helps clear clogged pores and mild surface breakouts.",
        precaution: "Start once daily and wear SPF 30+ sunscreen in daytime.",
      },
    ],
    prepChecklist: [
      "Take a clear daylight photo before your visit.",
      "List any new soaps, creams, or detergents started recently.",
      "Note if itching worsens at night or after sweating.",
    ],
    followUpReplies: [
      "It's itchy and red",
      "Safe cream / OTC option?",
      "Suggest a Dermatologist",
    ],
  },
  {
    id: "women_gynec",
    keywords: [
      "period",
      "periods",
      "pcos",
      "pcod",
      "pregnancy",
      "pregnant",
      "cramp",
      "cramps",
      "menstrual",
      "gynec",
      "gynecologist",
      "irregular cycle",
    ],
    specialty: "Gynecology",
    title: "Period Cramps & Women's Care",
    severityLevel: "Mild / Everyday Care",
    urgency: "Routine · Private Specialist Visit Available",
    visitModeSuggestion: "Private HD Video or Clinic Gynecology Visit",
    step1Short:
      "A warm water bag on your lower abdomen and warm ginger tea can ease cramps gently. Are you dealing with painful cramps, irregular dates, or any chance of pregnancy?",
    step1Hinglish:
      "Pet ke nichle hisse par garam water bag aur warm tea se cramps mein aaram milta hai. Kya dard zyada hai, periods irregular hain, ya pregnancy ki possibility hai?",
    medicineShort:
      "Here is a general OTC note for non-pregnant adults — never self-medicate during pregnancy. Would you like to book a private consultation with our Gynecologist?",
    medicineHinglish:
      "Non-pregnant adults ke liye yeh general OTC info hai (pregnancy mein bina doctor pooche dawa na lein). Kya aap Gynecologist ke saath private video visit dekhna chahengi?",
    reply:
      "Mild period cramps respond well to warmth and hydration. For irregular cycles, PCOS, heavy bleeding, or pregnancy concerns, consult a verified Gynecologist before taking medicines.",
    homeTherapy: [
      "Place a warm water bag over the lower abdomen for 15–20 minutes.",
      "Drink warm water or ginger tea and do gentle stretching.",
      "Track cycle dates and flow intensity for your doctor.",
    ],
    otcMedicineInfo: [
      {
        name: "Paracetamol 500 mg (non-pregnant adults only)",
        typicalUse: "Short-term comfort for mild menstrual cramps.",
        precaution: "Never self-medicate during pregnancy or suspected pregnancy.",
      },
    ],
    prepChecklist: [
      "Keep your last menstrual period (LMP) date handy.",
      "Bring any recent thyroid, hemoglobin, or ultrasound reports.",
      "Note heavy clotting or severe fatigue.",
    ],
    followUpReplies: [
      "Just mild cramps today",
      "What medicine is safe?",
      "Suggest a Gynecologist",
    ],
  },
  {
    id: "dental",
    keywords: [
      "tooth",
      "toothache",
      "teeth",
      "dental",
      "dentist",
      "gum",
      "gums",
      "cavity",
      "dant",
      "daant",
      "jaw pain",
      "sensitivity",
      "wisdom tooth",
    ],
    specialty: "Dentistry",
    title: "Toothache & Gum Care",
    severityLevel: "Moderate · Book Dentist",
    urgency: "Book a Dentist Within 24–48 Hours",
    visitModeSuggestion: "In-Clinic Dental Check",
    step1Short:
      "Tooth pain can be really sharp. Rinse gently with warm salt water and chew on the other side for now. Is it triggered by cold/sweet drinks, or do you also have gum swelling?",
    step1Hinglish:
      "Daant ke dard mein gungune namak ke paani se kulla karein aur dusri side se chabayein. Kya thanda-garam lagne par dard hota hai ya masoodon mein sujan hai?",
    medicineShort:
      "These OTC steps can give short-term comfort, though a dentist should check the root cause. Would you like me to suggest a Dentist nearby?",
    medicineHinglish:
      "Thodi der ke aaram ke liye yeh OTC options hain, lekin root cause ke liye dentist checkup zaroori hai. Kya main Dentist suggest karun?",
    reply:
      "Warm salt-water rinses soothe sensitivity temporarily, while cavities or swelling need an in-clinic dental exam. Seek urgent care if facial swelling or fever develops.",
    homeTherapy: [
      "Rinse with warm salt water after meals.",
      "Apply a cold pack outside your cheek for 10 minutes if throbbing.",
      "Avoid very hot, icy, or sugary foods until examined.",
    ],
    otcMedicineInfo: [
      {
        name: "Potassium Nitrate Toothpaste",
        typicalUse: "Reduces sensitivity to cold or sweet items.",
        precaution: "Use with a soft brush; does not fix deep cavities.",
      },
      {
        name: "Paracetamol 500 mg",
        typicalUse: "Temporary short-term toothache comfort before your visit.",
        precaution: "Never place crushed tablets directly on the gums.",
      },
    ],
    prepChecklist: [
      "Note whether pain triggers with cold, hot, or biting.",
      "Share any past root canals or fillings.",
      "Mention diabetes or blood-thinner medicines.",
    ],
    followUpReplies: [
      "Sharp pain with cold water",
      "Medicine for quick relief?",
      "Suggest a Dentist",
    ],
  },
  {
    id: "ortho_pain",
    keywords: [
      "back pain",
      "knee",
      "joint",
      "neck",
      "shoulder",
      "muscle",
      "sprain",
      "strain",
      "ortho",
      "bone",
      "arthritis",
      "kamar",
      "ghutna",
      "leg pain",
      "ankle",
    ],
    specialty: "Orthopedics",
    title: "Joint, Back & Muscle Pain",
    severityLevel: "Mild / Everyday Care",
    urgency: "Routine · Home Care or Orthopedic Visit",
    visitModeSuggestion: "In-Clinic Orthopedic Exam or Video Consult",
    step1Short:
      "Try resting the joint — use ice if it's a fresh twist or swelling, or a warm compress for stiffness. Did this start after an injury/lifting, or gradually from posture?",
    step1Hinglish:
      "Agar taaza moch ya sujan hai toh barf sek karein, aur akdan ke liye garam sek. Kya yeh chot/wajan uthane se shuru hua ya dhire-dhire?",
    medicineShort:
      "Topical gels or mild OTC relief can help short-term soreness. Do you feel any numbness or swelling, or would you like an Orthopedic doctor suggestion?",
    medicineHinglish:
      "Halke dard ke liye pain-relief gel ya Paracetamol help kar sakta hai. Kya sunn-pan ya sujan bhi hai, ya Orthopedic doctor suggest karun?",
    reply:
      "Mild muscle strain or back stiffness usually eases with rest and hot/cold therapy. See an Orthopedic specialist if pain shoots down a limb, follows a fall, or causes swelling.",
    homeTherapy: [
      "Ice pack (15 min) for fresh sprains or swelling; warm pack for muscle stiffness.",
      "Avoid heavy lifting and take brief posture breaks every 45 minutes.",
      "Do gentle pain-free mobility stretches once acute soreness settles.",
    ],
    otcMedicineInfo: [
      {
        name: "Topical Diclofenac or Menthol Gel",
        typicalUse: "Targeted local comfort for muscle strain or joint stiffness.",
        precaution: "Apply thinly on intact skin only; do not wrap tightly with heat.",
      },
      {
        name: "Paracetamol 500 mg",
        typicalUse: "Short-term relief for everyday muscular aches.",
        precaution: "Follow pack limits; consult a doctor if pain lasts over 5 days.",
      },
    ],
    prepChecklist: [
      "Note whether pain followed a fall, workout, or desk posture.",
      "Bring any past X-ray, MRI, or Vitamin D reports.",
      "Check for tingling, numbness, or joint locking.",
    ],
    followUpReplies: [
      "Stiffness after long sitting",
      "Any gel or medicine?",
      "Suggest an Orthopedic doctor",
    ],
  },
  {
    id: "pediatrics",
    keywords: [
      "child",
      "baby",
      "kid",
      "infant",
      "toddler",
      "pediatric",
      "pediatrician",
      "baccha",
      "bacche",
      "vaccination",
      "vaccine",
    ],
    specialty: "Pediatrics",
    title: "Child Health & Pediatrics",
    severityLevel: "Moderate · Pediatrician Advice",
    urgency: "Same-Day Pediatrician Video or Clinic Check",
    visitModeSuggestion: "Same-Day Pediatrician Video or Clinic Visit",
    step1Short:
      "For children, keeping fluids steady and light cotton clothing helps first. How old is your child, and what symptoms (fever, cough, or low appetite) are you seeing?",
    step1Hinglish:
      "Bacchon mein paani/ORS aur halke kapde sabse zaroori hain. Bacche ki umar kitni hai, aur kya bukhar, khansi ya kamzori dikh rahi hai?",
    medicineShort:
      "Children's medicines must always be dosed strictly by body weight (kg) by a Pediatrician — avoid adult syrups. Shall I connect you with our Pediatrician for a quick video visit?",
    medicineHinglish:
      "Bacchon ki dawa hamesha weight (kg) ke hisaab se Pediatrician hi decide karte hain — adult medicine na dein. Kya main Pediatrician suggest karun?",
    reply:
      "Children's symptoms can shift quickly, so a Pediatrician check is safest. Keep fluids going and never guess child doses without weight-based guidance.",
    homeTherapy: [
      "Give frequent small sips of water, ORS, or milk.",
      "Keep the room airy and use lukewarm (never cold) sponging if warm.",
      "Watch breathing, alertness, and urine frequency closely.",
    ],
    otcMedicineInfo: [
      {
        name: "Weight-Based Pediatric Dosing Only",
        typicalUse: "Pediatric drops/syrups depend strictly on child's age and weight (kg).",
        precaution: "Never give aspirin or adult cold medicines to children.",
      },
    ],
    prepChecklist: [
      "Keep child's current weight (kg) and age ready.",
      "Note temperature readings and fluid intake.",
      "Seek urgent ER care for fever in infants under 3 months.",
    ],
    followUpReplies: [
      "Child is 4 years old",
      "Suggest a Pediatrician",
      "Book a video visit",
    ],
  },
  {
    id: "mental_sleep",
    keywords: [
      "stress",
      "anxiety",
      "anxious",
      "sleep",
      "insomnia",
      "depression",
      "depressed",
      "mental",
      "panic",
      "overthinking",
      "neend",
      "tension",
      "sad",
      "lonely",
      "tired",
      "fatigue",
      "psychiatr",
    ],
    specialty: "Psychiatry",
    title: "Stress, Anxiety & Sleep Support",
    severityLevel: "Mild / Everyday Care",
    urgency: "Routine · Confidential Video Support Available",
    visitModeSuggestion: "Private HD Video Consultation",
    step1Short:
      "I hear you — dealing with stress or poor sleep can feel exhausting. Try slowing your breath (inhale 4s, exhale 6s) for a minute right now. Has this been going on for a few days or several weeks?",
    step1Hinglish:
      "Stress ya neend na aana sach mein thaka deta hai. Abhi 1 minute dheere-dheere gehri saans lein. Kya yeh kuch din se hai ya kaafi hafton se chal raha hai?",
    medicineShort:
      "Avoid unprescribed sleeping pills or sedatives — sleep routines and guided therapy work much safer long-term. Would you like a confidential video consultation with a specialist?",
    medicineHinglish:
      "Bina doctor ke sleeping pills bilkul na lein — safe sleep habits aur specialist guidance zyada asardaar hoti hai. Kya confidential video consult dekhna chahenge?",
    reply:
      "Stress and sleep troubles are very common and treatable. Calm breathing and consistent sleep cues help tonight, and a confidential video visit provides structured support.",
    homeTherapy: [
      "Try 4-7-8 breathing for 4 cycles to settle a racing mind.",
      "Put screens away 45 minutes before bed and skip caffeine after 4 PM.",
      "Get 15 minutes of morning sunlight to reset your sleep clock.",
    ],
    otcMedicineInfo: [
      {
        name: "Non-Drug Sleep Routine First",
        typicalUse: "Consistent wind-down habits avoid morning grogginess.",
        precaution: "Do not take sleeping pills or supplements without medical advice.",
      },
    ],
    prepChecklist: [
      "Note average sleep hours over the past 2 weeks.",
      "List key stress triggers or physical symptoms.",
      "Bring any recent thyroid or Vitamin B12/D results.",
    ],
    followUpReplies: [
      "For about 2 weeks",
      "Any safe sleep tips?",
      "Suggest a specialist",
    ],
  },
  {
    id: "eye_care",
    keywords: [
      "eye",
      "eyes",
      "aankh",
      "vision",
      "blurry",
      "red eye",
      "dry eye",
      "watering",
      "eye strain",
      "ophthalm",
    ],
    specialty: "Ophthalmology",
    title: "Eye Strain, Dryness & Redness",
    severityLevel: "Mild / Everyday Care",
    urgency: "Routine · See Eye Specialist if Blur or Pain Persists",
    visitModeSuggestion: "In-Clinic Eye Exam or Quick Video Triage",
    step1Short:
      "Rest your eyes away from screens for 10 minutes and avoid rubbing them. Are you noticing dryness from screen use, redness, or any blurry vision?",
    step1Hinglish:
      "Thodi der screen se door rahein aur aankhein bilkul na malein. Kya screen ki wajah se dryness hai, laali hai, ya dhundhla dikh raha hai?",
    medicineShort:
      "Preservative-free lubricating drops help simple dryness, but skip leftover steroid drops. Would you like me to suggest an Eye Specialist?",
    medicineHinglish:
      "Simple dryness ke liye lubricating eye drops safe hote hain (purani steroid drops na daalein). Kya main Eye Specialist suggest karun?",
    reply:
      "Screen-related dryness improves with regular breaks and plain lubricating tears. See an Ophthalmologist promptly for sudden blur, eye pain, or injury.",
    homeTherapy: [
      "Use the 20-20-20 rule: every 20 min, look 20 ft away for 20 sec.",
      "Place a cool clean damp cloth over closed eyes for 5 minutes.",
      "Avoid rubbing your eyes or wearing lenses if irritated.",
    ],
    otcMedicineInfo: [
      {
        name: "Carboxymethylcellulose (CMC) 0.5% Eye Drops",
        typicalUse: "Gentle artificial tears for dry, tired screen eyes.",
        precaution: "Never use steroid or redness-remover drops without an eye exam.",
      },
    ],
    prepChecklist: [
      "Keep your current glasses prescription handy.",
      "Note whether one or both eyes are affected.",
      "Mention diabetes or high blood pressure if applicable.",
    ],
    followUpReplies: [
      "Dryness from laptop work",
      "Safe eye drops?",
      "Suggest an Eye Specialist",
    ],
  },
  {
    id: "heart_bp_checkup",
    keywords: [
      "heart",
      "cardio",
      "bp",
      "blood pressure",
      "hypertension",
      "cholesterol",
      "diabetes",
      "sugar",
      "thyroid",
      "checkup",
      "package",
      "full body",
      "lab test",
    ],
    specialty: "Cardiology",
    title: "Heart, BP & Preventive Checkups",
    severityLevel: "Moderate · Specialist Checkup",
    urgency: "Schedule Cardiology or General Medicine Checkup",
    visitModeSuggestion: "In-Clinic Visit or HD Video Follow-Up",
    step1Short:
      "Tracking BP, sugar, or thyroid early is a great habit. Are you checking routine preventive tests, or noticing a specific reading that feels high?",
    step1Hinglish:
      "BP, sugar ya thyroid time par check karwana bahut accha step hai. Kya aap routine checkup dekh rahe hain ya abhi koi reading high aayi hai?",
    medicineShort:
      "Never adjust or start BP, diabetes, or heart medicines without your doctor reviewing your readings. Shall I show you a Cardiologist or General Physician slot?",
    medicineHinglish:
      "BP, sugar ya heart ki dawa bina doctor ke kabhi change ya shuru na karein. Kya main Cardiologist ya General Physician suggest karun?",
    reply:
      "Consistent monitoring keeps BP, sugar, and heart health in control. Never alter prescribed doses on your own; book a specialist review with your recent readings.",
    homeTherapy: [
      "Log resting BP or fasting sugar at the same time daily for 5–7 days.",
      "Walk briskly for 30 minutes most days and limit excess salt/sugar.",
      "Continue prescribed medicines unless your doctor adjusts them.",
    ],
    otcMedicineInfo: [],
    prepChecklist: [
      "Bring your last 7 days of BP or sugar readings.",
      "Keep recent ECG, lipid profile, HbA1c, or thyroid reports.",
      "List all daily medicines with dosages.",
    ],
    followUpReplies: [
      "Routine preventive checkup",
      "Reading was slightly high",
      "Suggest a Cardiologist",
    ],
  },
];

const SPECIALTY_ALIASES = [
  { specialty: "Cardiology", terms: ["cardiology", "cardiologist", "heart"] },
  { specialty: "Neurology", terms: ["neurology", "neurologist", "brain", "nerve", "migraine"] },
  { specialty: "Pediatrics", terms: ["pediatrics", "pediatrician", "child doctor", "baby doctor"] },
  { specialty: "Orthopedics", terms: ["orthopedics", "orthopedic", "bone doctor", "joint doctor", "knee"] },
  { specialty: "Dermatology", terms: ["dermatology", "dermatologist", "skin doctor", "hair doctor"] },
  { specialty: "General Medicine", terms: ["general medicine", "general physician", "physician", "family doctor", "mbbs"] },
  { specialty: "Gynecology", terms: ["gynecology", "gynecologist", "gynec", "women doctor", "pregnancy"] },
  { specialty: "Dentistry", terms: ["dentistry", "dentist", "dental", "tooth doctor"] },
  { specialty: "Psychiatry", terms: ["psychiatry", "psychiatrist", "therapist", "mental health"] },
  { specialty: "Ophthalmology", terms: ["ophthalmology", "ophthalmologist", "eye doctor", "eye specialist"] },
];

const HINGLISH_MARKERS = [
  "kya",
  "kaise",
  "hai",
  "hain",
  "haan",
  "nahi",
  "mera",
  "meri",
  "mujhe",
  "batao",
  "dawa",
  "dawai",
  "dard",
  "bukhar",
  "khansi",
  "sardi",
  "zukam",
  "karo",
  "karun",
  "theek",
  "thik",
  "shukriya",
  "namaste",
  "aap",
  "tum",
  "kitne",
  "kab",
];

function normalizeText(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function detectHinglish(text) {
  const words = normalizeText(text).split(/[^a-z]+/);
  return words.some((w) => HINGLISH_MARKERS.includes(w));
}

function formatInr(amount) {
  return `₹${Number(amount || 600).toLocaleString("en-IN")}`;
}

function findMatchingCity(text, doctors = []) {
  const lower = normalizeText(text);
  if (lower.includes("kalmeshwar")) return "Nagpur (Kalmeshwar)";

  const allCities = [
    ...new Set([
      ...CITY_LIST,
      ...doctors.map((d) => d.city).filter(Boolean),
    ]),
  ];

  for (const city of allCities) {
    const cityClean = normalizeText(city);
    const primaryToken = cityClean.split("(")[0].trim();
    if (
      (cityClean.length >= 3 && lower.includes(cityClean)) ||
      (primaryToken.length >= 3 && lower.includes(primaryToken))
    ) {
      return city;
    }
  }
  return "";
}

function findMatchingSpecialty(text) {
  const lower = normalizeText(text);
  for (const entry of SPECIALTY_ALIASES) {
    if (entry.terms.some((t) => lower.includes(t))) {
      return entry.specialty;
    }
  }
  return "";
}

function pickBestDoctors(doctors = [], { city = "", specialty = "", videoOnly = false } = {}) {
  let pool = Array.isArray(doctors) ? [...doctors] : [];
  if (pool.length === 0) return [];

  if (city) {
    const cityKey = normalizeText(city).split("(")[0].trim();
    const byCity = pool.filter((d) => {
      const dCity = normalizeText(d.city);
      if (normalizeText(city).includes("kalmeshwar")) {
        return dCity.includes("kalmeshwar") || dCity.includes("nagpur");
      }
      return dCity.includes(cityKey);
    });
    if (byCity.length > 0) pool = byCity;
  }

  if (specialty) {
    const specLower = normalizeText(specialty);
    const bySpec = pool.filter((d) => normalizeText(d.specialization).includes(specLower));
    if (bySpec.length > 0) pool = bySpec;
  }

  if (videoOnly) {
    const byVideo = pool.filter((d) => d.videoAvailable);
    if (byVideo.length > 0) pool = byVideo;
  }

  return pool
    .sort((a, b) => {
      const availDiff = (b.isAvailableToday !== false ? 1 : 0) - (a.isAvailableToday !== false ? 1 : 0);
      if (availDiff !== 0) return availDiff;
      return (Number(b.rating) || 0) - (Number(a.rating) || 0);
    })
    .slice(0, 2);
}

function formatShortDoctorList(list) {
  return list
    .map(
      (d) =>
        `• ${d.name} (${d.specialization}, ${d.city || "Nagpur"}) · ${formatInr(d.consultationFee)}`
    )
    .join("\n");
}

function matchConditionProfile(text) {
  const lower = normalizeText(text);
  let best = null;
  let bestScore = 0;

  for (const profile of CONDITION_PROFILES) {
    let score = 0;
    for (const kw of profile.keywords) {
      if (lower.includes(kw)) {
        score += kw.includes(" ") ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = profile;
    }
  }
  return bestScore > 0 ? best : null;
}

function asksAboutMedicine(lower) {
  return /\b(medicine|medicines|med|meds|tablet|tablets|pill|pills|syrup|otc|dawa|dawai|goli|paracetamol|dolo|crocin|ibuprofen|antacid|drops|cream|gel|ointment|remedy|cure|treatment|dose)\b/.test(
    lower
  );
}

function isAffirmative(lower) {
  return /^(yes|yeah|yep|yup|sure|ok|okay|haan|ha|ji|bilkul|please|go ahead|tell me|show me|suggest|zaroor)\b/.test(
    lower
  );
}

function isNegative(lower) {
  return /^(no|nope|nah|nahi|na|not really|nothing|no allergies|none)\b/.test(lower);
}

function getConversationContext(history = []) {
  let activeCondition = null;
  let lastAssistantHadMedicine = false;
  let lastAssistantSuggestedDoctor = false;
  let lastAssistantAskedFollowUp = false;

  const recent = Array.isArray(history) ? history.slice(-10) : [];
  for (const msg of recent) {
    if (msg.role === "user") {
      const c = matchConditionProfile(msg.text);
      if (c) activeCondition = c;
    } else if (msg.role === "assistant") {
      if (Array.isArray(msg.otcMedicineInfo) && msg.otcMedicineInfo.length > 0) {
        lastAssistantHadMedicine = true;
      }
      if (msg.suggestedAction?.route === "/book") {
        lastAssistantSuggestedDoctor = true;
      }
      if (String(msg.text || "").includes("?")) {
        lastAssistantAskedFollowUp = true;
      }
    }
  }

  return {
    activeCondition,
    lastAssistantHadMedicine,
    lastAssistantSuggestedDoctor,
    lastAssistantAskedFollowUp,
  };
}

/**
 * Short, natural, multi-turn conversational Care Guide engine.
 * Reacts distinctly to every message and progresses step-by-step.
 */
export function generateFridayChatResponse({
  message = "",
  history = [],
  userName = "",
  doctors = [],
  clinics = [],
} = {}) {
  const raw = String(message || "").trim();
  const lower = normalizeText(raw);
  const isHinglish = detectHinglish(raw);
  const firstName = userName ? userName.split(" ")[0] : "";
  const ctx = getConversationContext(history);

  // 1. Emergency red-flag check first (always short & urgent)
  if (EMERGENCY_KEYWORDS.some((kw) => lower.includes(kw))) {
    return {
      reply: isHinglish
        ? "Yeh urgent symptoms lag rahe hain — please turant 108 / 112 call karein ya sabse nazdeeki hospital emergency jaayein. Ghar par wait ya self-medication na karein."
        : "These symptoms need urgent care. Please call 108 / 112 or go to the nearest emergency room right away — do not wait or self-medicate.",
      homeTherapy: [],
      otcMedicineInfo: [],
      suggestedAction: {
        label: "View Urgent Specialists",
        route: "/book",
        specialty: "Cardiology",
      },
      quickReplies: ["Find nearest clinic", "Book urgent consult"],
    };
  }

  // 2. Casual greetings & small talk (responds naturally to human conversation)
  if (/^(hi+|hey+|hello+|namaste|hlo|yo|good morning|good afternoon|good evening)\b/.test(lower) && raw.length < 30) {
    return {
      reply: isHinglish
        ? `Namaste${firstName ? ` ${firstName}` : ""}! Main Friday hoon. Aaj aap kaisa feel kar rahe hain — koi symptom, medicine sawaal, ya doctor chahiye?`
        : `Hi${firstName ? ` ${firstName}` : ""}! How are you feeling today? Share any symptom, medicine question, or city to find a doctor.`,
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["I have a headache", "Cold & mild fever", "Find a doctor"],
    };
  }

  if (
    lower.includes("how are you") ||
    lower.includes("kaise ho") ||
    lower.includes("kya haal") ||
    lower.includes("what's up") ||
    lower.includes("whats up")
  ) {
    return {
      reply: isHinglish
        ? "Main bilkul theek hoon, shukriya! Aap kaise hain? Koi health sawal ya symptom ho toh bataiye."
        : "I'm doing great, thanks for asking! How are you feeling today — anything I can help check for you?",
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["Feeling a bit unwell", "Just browsing doctors", "Ask about a medicine"],
    };
  }

  if (
    lower.includes("who are you") ||
    lower.includes("your name") ||
    lower.includes("tum kaun") ||
    lower.includes("aap kaun") ||
    lower.includes("what can you do") ||
    lower.includes("kya kar sakte")
  ) {
    return {
      reply: isHinglish
        ? "Main Friday hoon — aapka DoctorCare+ care guide. Main mild symptoms par step-by-step home care, safe OTC medicine info aur sahi doctor suggest karta hoon."
        : "I'm Friday, your DoctorCare+ care guide. I help step-by-step with mild symptom care, safe OTC medicine guidance, and matching you with verified doctors.",
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["Check a symptom", "Ask about medicine", "Find doctors in Nagpur"],
    };
  }

  if (/^(thanks|thank you|thx|ty|shukriya|dhanyawad)\b/.test(lower)) {
    return {
      reply: isHinglish
        ? "Welcome! Apna khayal rakhein — agar aur kuch poochna ho ya doctor book karna ho toh bas message karein."
        : "You're very welcome! Take care of yourself — message me anytime if symptoms change or you'd like to book a doctor.",
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["Book a doctor", "Check another symptom"],
    };
  }

  if (/^(bye|goodbye|see you|good night|gn|take care)\b/.test(lower)) {
    return {
      reply: isHinglish
        ? "Take care! Jaldi theek ho jaiye — jab bhi help chahiye, main yahin hoon."
        : "Take care and feel better soon! I'm right here whenever you need help.",
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["Find a doctor", "Book video visit"],
    };
  }

  // Handle user introducing their name ("my name is ...", "i am ...")
  const nameMatch = raw.match(/(?:my name is|i am|i'm|mera naam)\s+([a-zA-Z]{2,20})/i);
  if (nameMatch && !matchConditionProfile(lower) && !lower.includes("doctor")) {
    const spokenName = nameMatch[1];
    return {
      reply: isHinglish
        ? `Milkar accha laga, ${spokenName}! Bataiye aaj main aapki kya madad kar sakta hoon?`
        : `Nice to meet you, ${spokenName}! How are you feeling today, and how can I help?`,
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["Share a symptom", "Ask about medicine", "Find a doctor"],
    };
  }

  // 3. Direct symptom / condition match (SHORT, STEP-BY-STEP)
  const directCondition = matchConditionProfile(lower);
  const wantsMedicine = asksAboutMedicine(lower);

  if (directCondition) {
    // If patient explicitly asks about medicine right away -> Step 2 (Clear OTC guidance + ask more info)
    if (wantsMedicine) {
      return {
        reply: isHinglish ? directCondition.medicineHinglish : directCondition.medicineShort,
        homeTherapy: [],
        otcMedicineInfo: directCondition.otcMedicineInfo,
        quickReplies: [
          "No allergies, since 2 days",
          `Suggest a ${directCondition.specialty} doctor`,
          "Home care tips too",
        ],
      };
    }

    // Otherwise Step 1 -> Short empathetic reply + 2 quick home tips + 1-2 follow-up questions (NO huge wall!)
    return {
      reply: isHinglish ? directCondition.step1Hinglish : directCondition.step1Short,
      homeTherapy: directCondition.homeTherapy.slice(0, 2),
      otcMedicineInfo: [],
      quickReplies: directCondition.followUpReplies,
    };
  }

  // 4. Multi-turn follow-up when a symptom is ALREADY active in conversation history!
  if (ctx.activeCondition) {
    const cond = ctx.activeCondition;
    const matchedCity = findMatchingCity(lower, doctors);
    const matches = pickBestDoctors(doctors, {
      city: matchedCity,
      specialty: cond.specialty,
    });

    // User asks for medicine or says they have no allergies / gives duration ("2 days", "since morning", "age 25", "yes mild")
    const looksLikeSymptomDetail =
      /\b(\d+\s*(day|days|din|hour|hours|ghante|week|weeks|hafta|month|year|years|yr|yrs)|today|yesterday|kal|aaj|subah|morning|night|raat|mild|moderate|severe|high|low|halka|tez|allergy|allergies|no allergy|dull|sharp|both|one side|left|right)\b/.test(
        lower
      );

    if (
      wantsMedicine ||
      (looksLikeSymptomDetail && !ctx.lastAssistantHadMedicine) ||
      (isAffirmative(lower) && !ctx.lastAssistantHadMedicine && !lower.includes("doctor"))
    ) {
      return {
        reply: isHinglish
          ? `Samajh gaya. ${cond.medicineHinglish}`
          : `Got it, thanks for sharing that. ${cond.medicineShort}`,
        homeTherapy: [],
        otcMedicineInfo: cond.otcMedicineInfo,
        quickReplies: [
          `Suggest a ${cond.specialty} doctor`,
          "Book a video visit",
          "Any home care tips?",
        ],
      };
    }

    // User wants home care tips after medicine
    if (lower.includes("home") || lower.includes("tip") || lower.includes("gharelu")) {
      return {
        reply: isHinglish
          ? "Yeh kuch simple home-care steps hain. Agar 2–3 din mein aaram na ho, toh doctor ko zaroor dikhayein."
          : "Here are simple home-care steps to pair with rest. Would you like me to suggest a specialist just in case?",
        homeTherapy: cond.homeTherapy,
        otcMedicineInfo: [],
        quickReplies: [`Suggest a ${cond.specialty} doctor`, "No, I'm good"],
      };
    }

    // User says yes to doctor suggestions OR mentions wanting a doctor / city
    if (
      lower.includes("doctor") ||
      lower.includes("suggest") ||
      lower.includes("specialist") ||
      lower.includes("book") ||
      matchedCity ||
      (isAffirmative(lower) && ctx.lastAssistantHadMedicine)
    ) {
      const topDoc = matches[0];
      return {
        reply: topDoc
          ? `${isHinglish ? `${cond.title} ke liye yeh verified doctors available hain:` : `Here are verified ${cond.specialty} doctors available:`}\n${formatShortDoctorList(matches)}\n${isHinglish ? "Kya inke saath slot book karein?" : "Would you like to book a clinic or video slot?"}`
          : `You can book a verified ${cond.specialty} specialist for an in-clinic or HD video visit right now.`,
        homeTherapy: [],
        otcMedicineInfo: [],
        suggestedAction: topDoc
          ? {
              label: `Book ${topDoc.name} (${formatInr(topDoc.consultationFee)})`,
              route: "/book",
              doctorId: topDoc.id,
              specialty: topDoc.specialization,
            }
          : {
              label: `Book ${cond.specialty} Visit`,
              route: "/book",
              specialty: cond.specialty,
            },
        quickReplies: ["Book HD video visit", "Check another symptom"],
      };
    }

    if (isNegative(lower)) {
      return {
        reply: isHinglish
          ? "Bilkul theek hai! Aaram karein aur paani peete rahein. Agar koi aur symptom aaye toh bataiye."
          : "No problem at all! Rest well and keep hydrated. Let me know if anything else comes up.",
        homeTherapy: [],
        otcMedicineInfo: [],
        quickReplies: ["Check another symptom", "Find a doctor later"],
      };
    }
  }

  // 5. General medicine question without naming a symptom yet
  if (wantsMedicine) {
    return {
      reply: isHinglish
        ? "Main safe OTC medicine info de sakta hoon — pehle bataiye aapko kya symptom ho raha hai (jaise bukhar, sar dard, acidity, ya khansi)?"
        : "I can share safe educational OTC medicine info — what symptom are you treating (like fever, headache, acidity, or cold)?",
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["Headache medicine", "Cold & fever medicine", "Acidity medicine"],
    };
  }

  // 6. Common everyday health Q&A (not just app commands!)
  if (lower.includes("normal bp") || (lower.includes("blood pressure") && lower.includes("normal"))) {
    return {
      reply:
        "Normal adult blood pressure is around 120/80 mmHg. Readings consistently above 130/80 mmHg are worth reviewing with a doctor — did you check yours recently?",
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["Yes, it was high", "Suggest a Cardiologist", "Check normal sugar"],
    };
  }

  if (lower.includes("normal sugar") || lower.includes("blood sugar") || lower.includes("diabetes")) {
    return {
      reply:
        "Normal fasting blood sugar is generally 70–99 mg/dL, and under 140 mg/dL two hours after a meal. Are you checking a recent lab reading?",
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["Book a checkup", "Suggest a General Physician"],
    };
  }

  if (lower.includes("water") || lower.includes("hydrate") || lower.includes("diet") || lower.includes("weight") || lower.includes("exercise") || lower.includes("fitness")) {
    return {
      reply:
        "Aim for 2–3 liters of water daily, balanced protein & vegetables, and 30 minutes of brisk walking most days. Are you working on a specific health goal right now?",
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["Preventive checkup", "Sleep & stress tips", "Find a doctor"],
    };
  }

  if (lower.includes("vitamin") || lower.includes("immunity") || lower.includes("weakness") || lower.includes("kamzori")) {
    return {
      reply:
        "Low Vitamin D, B12, or iron are common causes of everyday fatigue. A quick blood panel tells you exact levels before taking supplements — want to see our preventive checkup packages?",
      homeTherapy: [],
      otcMedicineInfo: [],
      suggestedAction: {
        label: "Book Full-Body Checkup",
        route: "/book",
        specialty: "General Medicine",
      },
      quickReplies: ["Suggest a General Physician", "Book video consult"],
    };
  }

  // 7. Doctor registration / clinic / portal / booking / city search
  if (
    lower.includes("add yourself") ||
    lower.includes("register doctor") ||
    lower.includes("i am a doctor") ||
    lower.includes("i'm a doctor") ||
    lower.includes("doctor portal") ||
    lower.includes("daily slot")
  ) {
    return {
      reply:
        "Doctors can publish their profile in 2 minutes and manage daily clinic & video slots live from the Doctor Dashboard. Would you like to open registration now?",
      homeTherapy: [],
      otcMedicineInfo: [],
      suggestedAction: {
        label: lower.includes("portal") || lower.includes("slot")
          ? "Open Doctor Dashboard"
          : "Add Yourself as Doctor",
        route: lower.includes("portal") || lower.includes("slot")
          ? "/doctor-dashboard"
          : "/register-doctor",
      },
      quickReplies: ["Open Doctor Dashboard", "Register my clinic"],
    };
  }

  if (
    lower.includes("clinic") ||
    lower.includes("address") ||
    lower.includes("location") ||
    lower.includes("headquarters")
  ) {
    const clinicCount = Array.isArray(clinics) ? clinics.length : 3;
    return {
      reply: `Our official clinic HQ is at ${OFFICIAL_LOCATION.full}, with ${clinicCount} verified partner clinics listed. Looking for a doctor near Kalmeshwar, Nagpur or another city?`,
      homeTherapy: [],
      otcMedicineInfo: [],
      suggestedAction: {
        label: lower.includes("register") || lower.includes("add")
          ? "Register Your Clinic"
          : "Find Doctors in Nagpur",
        route: lower.includes("register") || lower.includes("add") ? "/add-clinic" : "/",
      },
      quickReplies: ["Doctors in Kalmeshwar, Nagpur", "Book a video visit"],
    };
  }

  if (
    lower.includes("my appointment") ||
    lower.includes("prescription") ||
    lower.includes("my booking")
  ) {
    return {
      reply:
        "All your booked slots, doctor replies, video call links, and digital prescriptions are inside My Appointments. Want to open it now?",
      homeTherapy: [],
      otcMedicineInfo: [],
      suggestedAction: {
        label: "Open My Appointments",
        route: "/patient/dashboard",
      },
      quickReplies: ["Book a new visit", "Ask about a symptom"],
    };
  }

  if (lower.includes("login") || lower.includes("sign in") || lower.includes("otp") || lower.includes("account")) {
    return {
      reply:
        "You can sign in quickly with Google, Email & Password, Email OTP link, or Mobile SMS OTP. Tap below to open Login.",
      homeTherapy: [],
      otcMedicineInfo: [],
      suggestedAction: {
        label: "Go to Login",
        route: "/login",
      },
      quickReplies: ["Book a doctor", "Find doctors in Nagpur"],
    };
  }

  const matchedCity = findMatchingCity(lower, doctors);
  const matchedSpec = findMatchingSpecialty(lower);
  if (
    matchedCity ||
    matchedSpec ||
    lower.includes("doctor") ||
    lower.includes("specialist") ||
    lower.includes("video") ||
    lower.includes("book") ||
    lower.includes("appointment") ||
    lower.includes("fee")
  ) {
    const wantsVideo = lower.includes("video") || lower.includes("online");
    const matches = pickBestDoctors(doctors, {
      city: matchedCity,
      specialty: matchedSpec,
      videoOnly: wantsVideo,
    });
    if (matches.length > 0) {
      return {
        reply: `${wantsVideo ? "Available for instant HD video consult:" : "Top verified doctors available:"}\n${formatShortDoctorList(matches)}\nWant to book a slot or filter by another city?`,
        homeTherapy: [],
        otcMedicineInfo: [],
        suggestedAction: {
          label: `Book ${matches[0].name} (${formatInr(matches[0].consultationFee)})`,
          route: "/book",
          doctorId: matches[0].id,
          specialty: matches[0].specialization,
        },
        quickReplies: ["Book HD video visit", "Doctors in Kalmeshwar, Nagpur"],
      };
    }
  }

  // 8. Conversational reflection for ANY other unique user message (never repeats one static canned line!)
  if (isAffirmative(lower)) {
    return {
      reply: isHinglish
        ? "Badhiya! Bataiye — kya koi symptom check karna hai, dawa ke baare mein jaanna hai, ya doctor book karna hai?"
        : "Sure! Tell me what you'd like to do next — check a symptom, ask about a medicine, or pick a doctor?",
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["Share a symptom", "Ask about a medicine", "Find a doctor"],
    };
  }

  if (isNegative(lower)) {
    return {
      reply: isHinglish
        ? "Koi baat nahi! Jab bhi kisi symptom ya doctor ke baare mein poochna ho, bas bata dein."
        : "Alright, no worries! Whenever you want to check a symptom or find a doctor, just type here.",
      homeTherapy: [],
      otcMedicineInfo: [],
      quickReplies: ["Find a doctor", "Book video visit"],
    };
  }

  const snippet = raw.length > 55 ? `${raw.slice(0, 52)}...` : raw;
  const isQuestion = raw.includes("?") || /^(what|why|how|when|where|can|should|is|are|kya|kaise|kab|kyu)\b/.test(lower);

  return {
    reply: isQuestion
      ? isHinglish
        ? `"${snippet}" ke baare mein thoda aur detail bataiye — kya yeh kisi health symptom, medicine, ya doctor booking se juda hai?`
        : `About "${snippet}" — could you share a tiny bit more detail? Is this related to a symptom you're feeling, a medicine question, or finding a doctor?`
      : isHinglish
        ? `Samjha ("${snippet}"). Kya aap iske liye koi symptom guidance, OTC medicine info, ya doctor suggestion chahte hain?`
        : `Got it — "${snippet}". Would you like quick symptom guidance, safe OTC medicine info, or a doctor suggestion for this?`,
    homeTherapy: [],
    otcMedicineInfo: [],
    quickReplies: ["Share my symptoms", "Ask about OTC medicine", "Suggest a doctor"],
  };
}

/**
 * Symptom Triage & Self-Care Guide report for the Home page widget.
 */
export function generateSymptomGuideReport({ symptoms = "", doctors = [] } = {}) {
  const lower = normalizeText(symptoms);

  if (EMERGENCY_KEYWORDS.some((kw) => lower.includes(kw))) {
    return {
      recommendedSpecialty: "Cardiology",
      urgency: "Emergency · Call 108 / 112 Immediately",
      severityLevel: "Urgent · Seek Immediate Care",
      summary:
        "Your symptom description includes warning signs that require immediate emergency evaluation. Please call 108 / 112 or visit the nearest hospital emergency department right away.",
      homeTherapy: [
        "Call emergency services (108 / 112) or proceed directly to the nearest emergency room.",
        "Rest quietly and avoid driving yourself or taking unprescribed medicines.",
      ],
      otcMedicineInfo: [],
      prepChecklist: [
        "Bring your ID, current medication list, and known allergy details.",
        "Note the exact time symptoms started.",
      ],
      visitModeSuggestion: "Immediate In-Person Emergency Care",
      disclaimer:
        "Educational guide only — always call emergency services immediately for severe or sudden warning symptoms.",
    };
  }

  const condition = matchConditionProfile(lower);
  if (condition) {
    return {
      recommendedSpecialty: condition.specialty,
      urgency: condition.urgency,
      severityLevel: condition.severityLevel,
      summary: condition.reply,
      homeTherapy: condition.homeTherapy,
      otcMedicineInfo: condition.otcMedicineInfo,
      prepChecklist: condition.prepChecklist,
      visitModeSuggestion: condition.visitModeSuggestion,
      disclaimer:
        "Educational self-care guidance only — not a medical diagnosis. Confirm any OTC medicine with a licensed doctor or pharmacist.",
    };
  }

  const matchedSpec = findMatchingSpecialty(lower) || "General Medicine";
  const matchingDoc = pickBestDoctors(doctors, { specialty: matchedSpec })[0];

  return {
    recommendedSpecialty: matchedSpec,
    urgency: "Routine · Book a Same-Day Doctor Visit",
    severityLevel: "Moderate · Book Specialist",
    summary: `Based on "${symptoms.trim()}", starting with a ${matchedSpec} consultation is the clearest next step.${matchingDoc ? ` ${matchingDoc.name} (${matchingDoc.city}, ${formatInr(matchingDoc.consultationFee)}) is available to evaluate your symptoms.` : ""}`,
    homeTherapy: [
      "Stay well hydrated with plain water and get adequate rest while monitoring changes.",
      "Avoid starting leftover antibiotics or unprescribed medicines before a doctor evaluates you.",
      "Track symptom duration, triggers, and temperature for your doctor.",
    ],
    otcMedicineInfo: [],
    prepChecklist: [
      "Write down when symptoms started and whether they are improving or worsening.",
      "List any regular medications, allergies, or recent lab test results.",
      "Have a well-lit camera ready if booking an HD video consultation.",
    ],
    visitModeSuggestion: "HD Video Consultation or In-Clinic Visit",
    disclaimer:
      "Educational guidance only — consult a licensed physician for a personalized diagnosis and prescription.",
  };
}

/**
 * Pre-Visit Intake Notes generator for the Doctor Dashboard.
 */
export function generateDoctorClinicalBrief({
  patientName = "Patient",
  symptoms = "",
  specialty = "General Medicine",
  visitType = "in-person",
} = {}) {
  const cleanSymptoms = String(symptoms || "Routine follow-up consultation").trim();
  const condition = matchConditionProfile(cleanSymptoms);
  const modeLabel = visitType === "video" ? "HD Video Consultation" : "In-Clinic Visit";

  if (condition) {
    return {
      focusSummary: `${patientName} scheduled a ${modeLabel} (${specialty}) presenting with "${cleanSymptoms}". Confirm timeline, prior self-medication, and rule out red flags for ${condition.title.toLowerCase()}.`,
      intakeQuestions: [
        `When did "${cleanSymptoms}" first begin, and has intensity changed over the last 24–48 hours?`,
        "Have you taken any OTC medicines, home remedies, or regular prescriptions today?",
        ...condition.prepChecklist.slice(0, 1),
      ],
      redFlagChecks: [
        "Screen for high persistent fever (>102°F), acute breathing difficulty, chest pain, or neurological changes.",
        "Confirm drug allergies, chronic comorbidities (hypertension, diabetes, liver/kidney issues), or pregnancy status before prescribing.",
      ],
    };
  }

  return {
    focusSummary: `${patientName} booked a ${modeLabel} in ${specialty} for "${cleanSymptoms}". Clarify chief complaint onset, baseline vitals/reports, and outline a clear follow-up or digital prescription plan.`,
    intakeQuestions: [
      `What is the primary concern behind "${cleanSymptoms}", and how long has it been present?`,
      "Are there any associated symptoms, recent lab reports, or prior treatments tried?",
      "Do you have any known medication allergies or ongoing chronic conditions?",
    ],
    redFlagChecks: [
      "Verify absence of acute warning signs (chest pain, dyspnea, syncope, severe uncontrolled pain, or sudden neurological deficit).",
      "Confirm medication safety and follow-up timeline before closing the consultation.",
    ],
  };
}
