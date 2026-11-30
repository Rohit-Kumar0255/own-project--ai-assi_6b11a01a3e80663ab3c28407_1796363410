/**
 * AnnadataAI - Extended Indian Agricultural Knowledge & Reference Data Service
 * Supplements the 4 core MobileNetV2 Tomato classes in TreatmentRecord with
 * ICAR/IIHR-aligned crop protection, pest management, fertigation schedules,
 * disease-tolerant varieties, seasonal calendars, and farmer support schemes.
 */

const EXTENDED_DISEASES = [
  {
    id: 'tomato_leaf_curl',
    crop: 'Tomato',
    cropHi: 'टमाटर',
    name: 'Tomato Leaf Curl Virus (ToLCV)',
    nameHi: 'पत्ती मरोड़िया (लीफ कर्ल वायरस)',
    pathogen: 'Begomovirus (Transmitted by Whitefly — Bemisia tabaci)',
    severityImpact: 'High (40–90% yield loss if infected before flowering)',
    symptoms: [
      'Upward and inward curling/cupping of young upper leaves.',
      'Leaf margins turn pale yellow while veins remain thick and crinkled.',
      'Severe stunting of plant internodes ("bushy dwarf" appearance).',
      'Flower drop and failure of fruit set on infected branches.'
    ],
    favorableWeather: 'Hot & dry weather (28–38°C) favoring rapid whitefly multiplication.',
    organicControl: 'Install Yellow Sticky Traps (20/acre), spray Cold-Pressed Neem Oil 10,000 ppm @ 3 ml/L + Beauveria bassiana @ 5 g/L. Rogue out early infected plants.',
    chemicalControl: 'Control vector (Whitefly) using Imidacloprid 17.8% SL @ 0.5 ml/L OR Thiamethoxam 25% WG @ 0.3 g/L OR Diafenthiuron 50% WP @ 1.0 g/L.',
    prevention: 'Grow resistant hybrids (Arka Rakshak, Arka Samrat, Kashi Vishesh); cover nursery beds with 40-mesh insect-proof nylon net.',
    icarSource: 'ICAR-IIHR Viral Disease Management Advisory'
  },
  {
    id: 'tomato_septoria_spot',
    crop: 'Tomato',
    cropHi: 'टमाटर',
    name: 'Septoria Leaf Spot',
    nameHi: 'सेप्टोरिया पत्ती धब्बा रोग',
    pathogen: 'Septoria lycopersici (Fungus)',
    severityImpact: 'Moderate to High (premature defoliation & sunscald)',
    symptoms: [
      'Numerous small (2–4 mm) circular spots with dark brown borders and light grey centers.',
      'Tiny black pinhead-like fruiting bodies (pycnidia) visible in center of mature spots.',
      'Starts on oldest lower leaves after first fruit set and progresses upward.'
    ],
    favorableWeather: 'Warm temperatures (20–26°C) with prolonged leaf wetness and high humidity (>80%).',
    organicControl: 'Prune lower 30 cm infected foliage; apply Copper Oxychloride 50% WP @ 2.5 g/L or Neem oil @ 3 ml/L.',
    chemicalControl: 'Chlorothalonil 75% WP @ 2.0 g/L OR Mancozeb 75% WP @ 2.5 g/L OR Azoxystrobin 23% SC @ 1.0 ml/L at 10-day intervals.',
    prevention: 'Mulch soil surface, stake plants, avoid overhead watering, and rotate with non-solanaceous crops.',
    icarSource: 'ICAR Vegetable Pathology Compendium'
  },
  {
    id: 'tomato_fusarium_wilt',
    crop: 'Tomato',
    cropHi: 'टमाटर',
    name: 'Fusarium & Bacterial Wilt',
    nameHi: 'उकठा / मुरझा रोग (विल्ट)',
    pathogen: 'Fusarium oxysporum f. sp. lycopersici / Ralstonia solanacearum',
    severityImpact: 'Very High (vascular blockage & sudden plant collapse)',
    symptoms: [
      'Lower leaves droop and turn yellow, often on one side of the plant first.',
      'Stems show dark brown vascular discoloration when split open lengthwise.',
      'Bacterial wilt causes sudden green wilting without yellowing; white bacterial ooze appears when stem is placed in clear water.'
    ],
    favorableWeather: 'Warm soil temperatures (27–33°C), waterlogged/poorly drained acidic soils.',
    organicControl: 'Soil drenching with Trichoderma viride (5 g/L) + Pseudomonas fluorescens (10 g/L) around root zone; apply Neem cake @ 100 kg/acre.',
    chemicalControl: 'For Fusarium: Carbendazim 50% WP @ 1.5 g/L or Thiophanate Methyl @ 1.5 g/L root drench. For Bacterial wilt: Streptocycline (0.1 g/L) + Copper Oxychloride (2.5 g/L) drench + Bleaching powder soil application.',
    prevention: 'Use wilt-resistant rootstocks or varieties (Arka Rakshak, Arka Abhed); maintain raised beds with good drainage.',
    icarSource: 'ICAR-IIHR Soil-Borne Disease Protocol'
  },
  {
    id: 'tomato_blossom_end_rot',
    crop: 'Tomato',
    cropHi: 'टमाटर',
    name: 'Blossom-End Rot (Physiological Disorder)',
    nameHi: 'फल सड़न / ब्लॉसम एंड रॉट (कैल्शियम की कमी)',
    pathogen: 'Non-infectious Calcium (Ca) deficiency & irregular soil moisture',
    severityImpact: 'Moderate (marketable fruit loss)',
    symptoms: [
      'Water-soaked dark spot at the bottom (blossom end) of developing green or ripening fruits.',
      'Lesion enlarges into a sunken, leathery, black/dark brown patch.',
      'Leaves remain completely healthy without spots.'
    ],
    favorableWeather: 'Erratic irrigation (alternating drought and heavy watering), high soil salinity, or excessive nitrogen.',
    organicControl: 'Maintain uniform drip moisture; apply organic mulch and foliar spray of Chelated Calcium or Calcium-rich seaweed extract.',
    chemicalControl: 'Foliar spray of Calcium Nitrate @ 5 g/L (0.5%) or Calcium Chloride @ 3 g/L twice at 10-day intervals during early fruit set.',
    prevention: 'Avoid over-application of ammonium/urea nitrogen; maintain soil pH 6.2–6.8 and steady drip schedule.',
    icarSource: 'ICAR-IIHR Physiological Disorders Bulletin'
  },
  {
    id: 'potato_late_blight',
    crop: 'Potato (Solanaceae Reference)',
    cropHi: 'आलू',
    name: 'Potato Late Blight',
    nameHi: 'आलू का पछेती झुलसा',
    pathogen: 'Phytophthora infestans',
    severityImpact: 'Critical (rapid haulm & tuber rot)',
    symptoms: [
      'Water-soaked dark lesions on leaf tips and margins turning black.',
      'White cottony growth on leaf undersides during cool humid mornings.',
      'Reddish-brown dry granular rot beneath potato tuber skin.'
    ],
    favorableWeather: 'Cool (10–20°C), foggy/overcast weather with RH > 85%.',
    organicControl: 'Preventive spray of Copper Oxychloride 50% WP @ 3.0 g/L or Bordeaux mixture (1%).',
    chemicalControl: 'Cymoxanil 8% + Mancozeb 64% WP @ 2.5 g/L OR Dimethomorph 50% WP @ 1.0 g/L + Mancozeb @ 2.0 g/L.',
    prevention: 'Plant certified disease-free seed tubers (Kufri Jyoti, Kufri Bahar); practice high earthing-up to protect tubers.',
    icarSource: 'ICAR-CPRI Shimla Late Blight Advisory'
  },
  {
    id: 'chilli_anthracnose',
    crop: 'Chilli (Solanaceae Reference)',
    cropHi: 'मिर्च',
    name: 'Chilli Anthracnose & Fruit Rot',
    nameHi: 'मिर्च का एन्थ्रेक्नोज / फल सड़न व डाइबैक',
    pathogen: 'Colletotrichum capsici',
    severityImpact: 'High (30–60% fruit spoilage)',
    symptoms: [
      'Sunken circular black/tan lesions with concentric rings of black acervuli on ripening red chillies.',
      'Twigs die backwards from the tip downwards (Die-back).'
    ],
    favorableWeather: 'Warm humid monsoon conditions (25–30°C, RH > 80%).',
    organicControl: 'Seed treatment with Trichoderma viride @ 4 g/kg; spray Pseudomonas fluorescens @ 10 g/L.',
    chemicalControl: 'Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1.0 ml/L OR Propiconazole 25% EC @ 1.0 ml/L.',
    prevention: 'Collect and destroy shriveled infected fruits; avoid dense planting.',
    icarSource: 'ICAR-IIVR Varanasi Chilli Protection Guide'
  }
];

const PEST_MANAGEMENT = [
  {
    id: 'whitefly',
    name: 'Whitefly (Vector of Leaf Curl Virus)',
    nameHi: 'सफेद मक्खी (लीफ कर्ल वाहक)',
    scientificName: 'Bemisia tabaci',
    damageSymptoms: 'Tiny white moth-like insects on leaf undersides; sap sucking causes yellowing, honeydew/sooty mold, and spreads ToLCV virus.',
    etl: '5 adults per leaf or 1–2 nymphs per leaflet',
    organicControl: 'Yellow Sticky Traps (15–20/acre); Neem Oil 10,000 ppm @ 3 ml/L; Verticillium lecanii @ 5 g/L.',
    chemicalControl: 'Pyriproxyfen 10% EC @ 1.5 ml/L OR Spiromesifen 22.9% SC @ 0.8 ml/L OR Imidacloprid 17.8% SL @ 0.5 ml/L (rotate groups).',
    phiDays: 7
  },
  {
    id: 'fruit_borer',
    name: 'Tomato Fruit Borer',
    nameHi: 'टमाटर फल छेदक इल्ली',
    scientificName: 'Helicoverpa armigera',
    damageSymptoms: 'Greenish-brown caterpillars bore circular holes into developing green and ripe fruits, causing rotting and drop.',
    etl: '1 larva per plant or 5 moths/pheromone trap/week',
    organicControl: 'Marigold trap crop (1 row every 16 tomato rows); Pheromone traps (5/acre); HaNPV (250 LE/ha) + Bacillus thuringiensis (Bt) @ 2 g/L.',
    chemicalControl: 'Chlorantraniliprole 18.5% SC (Coragen) @ 0.3 ml/L OR Emamectin Benzoate 5% SG @ 0.4 g/L OR Spinosad 45% SC @ 0.3 ml/L.',
    phiDays: 5
  },
  {
    id: 'leaf_miner',
    name: 'Serpentine Leaf Miner',
    nameHi: 'पत्ती सुरंगक कीट (लीफ माइनर)',
    scientificName: 'Liriomyza trifolii',
    damageSymptoms: 'Silvery white winding/serpentine tunnels inside leaf tissue reducing photosynthesis and causing leaf drying.',
    etl: '3–5 live mines per leaf on lower/middle canopy',
    organicControl: 'Neem Seed Kernel Extract (NSKE 5%) @ 50 ml/L or Azadirachtin 1% @ 3 ml/L; remove heavily mined nursery leaves.',
    chemicalControl: 'Cyantraniliprole 10.26% OD @ 1.5 ml/L OR Abamectin 1.9% EC @ 0.5 ml/L.',
    phiDays: 7
  },
  {
    id: 'thrips_mites',
    name: 'Thrips & Red Spider Mites',
    nameHi: 'थ्रिप्स और लाल मकड़ी',
    scientificName: 'Thrips tabaci / Tetranychus urticae',
    damageSymptoms: 'Upward boat-shaped curling (thrips) or downward curling with bronzing & fine webbing under leaves (mites).',
    etl: '5 thrips or 5 mites per leaf',
    organicControl: 'Blue Sticky Traps (12/acre) for thrips; Wettable Sulphur 80% WP @ 2 g/L for mites; Neem oil @ 3 ml/L.',
    chemicalControl: 'Fipronil 5% SC @ 1.5 ml/L (thrips) OR Fenpyroximate 5% EC @ 1.0 ml/L / Propergite 57% EC @ 2.0 ml/L (mites).',
    phiDays: 7
  }
];

const FERTIGATION_SCHEDULE = [
  {
    stage: 'Basal / Transplanting (0–10 Days)',
    stageHi: 'रोपाई के समय (बेसल खुराक)',
    npkTarget: 'FYM 10 Tons + N:P:K (30:60:40 kg/acre)',
    recommendations: [
      'Well-decomposed FYM / Vermicompost (8–10 tons/acre) enriched with Trichoderma viride (2 kg) + PSB + Azotobacter.',
      'Basal DAP / SSP + MOP + Neem Cake (100 kg/acre) + Sulphur (10 kg/acre) + Zinc Sulphate (10 kg/acre).'
    ],
    foliarTip: 'Dip seedling roots in Pseudomonas fluorescens (10 g/L) for 15 minutes before transplanting.'
  },
  {
    stage: 'Vegetative Growth (15–30 DAT)',
    stageHi: 'वानस्पतिक वृद्धि अवस्था (15–30 दिन)',
    npkTarget: 'Balanced Growth — NPK 19:19:19',
    recommendations: [
      'Drip fertigation: NPK 19:19:19 @ 3–4 kg/acre twice a week.',
      'Humic Acid + Seaweed extract drench @ 2 ml/L for strong white root proliferation.'
    ],
    foliarTip: 'Foliar spray of NPK 19:19:19 @ 4 g/L + Chelated Micronutrients @ 1 g/L.'
  },
  {
    stage: 'Flowering & Pollination (31–50 DAT)',
    stageHi: 'फूल आने की अवस्था (31–50 दिन)',
    npkTarget: 'Phosphorus & Boron Boost — NPK 12:61:00 / 00:52:34',
    recommendations: [
      'Drip fertigation: NPK 12:61:00 (MAP) @ 3 kg/acre + Calcium Nitrate @ 3 kg/acre (apply separately).',
      'Boron (20% Solubor) @ 1 g/L foliar spray to prevent flower drop and improve pollen viability.'
    ],
    foliarTip: 'Never mix Calcium Nitrate with Sulphates or Phosphates in the same tank to avoid precipitation.'
  },
  {
    stage: 'Fruit Set & Bulking (51–80 DAT)',
    stageHi: 'फल बनना व आकार बढ़ना (51–80 दिन)',
    npkTarget: 'Potash & Calcium Dominance — NPK 13:00:45 / 00:00:50',
    recommendations: [
      'Drip fertigation: Potassium Nitrate (13:00:45) @ 4 kg/acre + Sulphate of Potash (00:00:50) @ 3 kg/acre.',
      'Calcium Nitrate @ 4 kg/acre via drip to prevent Blossom-End Rot and improve fruit firmness.'
    ],
    foliarTip: 'Spray Chelated Zinc + Boron + Calcium during peak fruit sizing for glossy skin and higher shelf life.'
  },
  {
    stage: 'Harvest & Multi-Picking (80+ DAT)',
    stageHi: 'तुड़ाई अवस्था (80+ दिन)',
    npkTarget: 'Quality & Color — NPK 00:00:50 + Magnesium',
    recommendations: [
      'Potassium Sulphate (00:00:50) @ 3 kg/acre + Magnesium Sulphate @ 2 kg/acre for uniform red lycopene ripening.',
      'Maintain regular light drip cycles (avoid sudden heavy irrigation that causes fruit cracking).'
    ],
    foliarTip: 'Strictly observe Pre-Harvest Interval (PHI) of 7–14 days after any chemical spray.'
  }
];

const VARIETIES_DATA = [
  {
    name: 'Arka Rakshak (F1 Hybrid)',
    developer: 'ICAR-IIHR, Bengaluru',
    durationDays: '140–150 days',
    yieldPerAcre: '30–35 Tons/acre',
    resistance: 'Triple Disease Resistant: ToLCV (Leaf Curl), Bacterial Wilt, Early Blight',
    bestFor: 'Kharif & Rabi open-field cultivation across Maharashtra, Karnataka, UP, MP'
  },
  {
    name: 'Arka Samrat (F1 Hybrid)',
    developer: 'ICAR-IIHR, Bengaluru',
    durationDays: '140 days',
    yieldPerAcre: '32–36 Tons/acre',
    resistance: 'Triple Resistant (ToLCV, Bacterial Wilt, Early Blight); firm oblate fruits',
    bestFor: 'Long-distance market transport & high-density staking'
  },
  {
    name: 'Abhinav (Syngenta Hybrid)',
    developer: 'Private Determinate Hybrid',
    durationDays: '125–135 days',
    yieldPerAcre: '28–32 Tons/acre',
    resistance: 'Intermediate resistance to ToLCV & Early Blight; good heat set',
    bestFor: 'Nashik, Pune, Kolar & Chittoor commercial tomato belts'
  },
  {
    name: 'Pusa Ruby',
    developer: 'ICAR-IARI, New Delhi',
    durationDays: '115–125 days',
    yieldPerAcre: '14–18 Tons/acre (Open Pollinated)',
    resistance: 'Wide adaptability in North Indian plains',
    bestFor: 'Autumn-Winter & Spring-Summer kitchen/local market farming'
  },
  {
    name: 'Kashi Vishesh (H-86)',
    developer: 'ICAR-IIVR, Varanasi',
    durationDays: '120–130 days',
    yieldPerAcre: '18–22 Tons/acre',
    resistance: 'Resistant to Tomato Leaf Curl Virus (ToLCV)',
    bestFor: 'Uttar Pradesh, Bihar, Haryana & Eastern India'
  },
  {
    name: 'Himsona / US-440',
    developer: 'Commercial Semi-Determinate',
    durationDays: '135–150 days',
    yieldPerAcre: '30–38 Tons/acre',
    resistance: 'Thick skin, excellent shelf life (10–12 days), ToLCV tolerant',
    bestFor: 'Rainfed/Drip trellis farming & processing'
  }
];

const GOVT_SCHEMES = [
  {
    name: 'PM-KISAN Samman Nidhi',
    nameHi: 'पीएम किसान सम्मान निधि योजना',
    benefit: '₹6,000/year direct income support in 3 equal ₹2,000 installments directly to bank account.',
    eligibility: 'All landholding farmer families with valid Aadhaar & e-KYC.',
    portal: 'https://pmkisan.gov.in'
  },
  {
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    nameHi: 'प्रधानमंत्री फसल बीमा योजना',
    benefit: 'Comprehensive crop insurance against unseasonal rain, hailstorm, drought, pests & post-harvest losses (1.5%–5% farmer premium).',
    eligibility: 'Loanee & non-loanee farmers cultivating notified crops including Tomato/Vegetables.',
    portal: 'https://pmfby.gov.in'
  },
  {
    name: 'PM Krishi Sinchayee Yojana (PMKSY — Per Drop More Crop)',
    nameHi: 'पीएम कृषि सिंचाई योजना (टपक सिंचाई सब्सिडी)',
    benefit: '45% to 55% subsidy (up to 75–80% in select states) on Drip & Sprinkler micro-irrigation installation.',
    eligibility: 'Farmers adopting drip irrigation for horticultural & vegetable crops.',
    portal: 'https://pmksy.gov.in'
  },
  {
    name: 'Soil Health Card & Kisan Credit Card (KCC)',
    nameHi: 'मृदा स्वास्थ्य कार्ड व किसान क्रेडिट कार्ड',
    benefit: 'Free NPK + Micronutrient soil testing every 2 years; low-interest crop loans (4% effective interest on timely repayment).',
    eligibility: 'All active cultivators; contact nearest Krishi Vigyan Kendra (KVK) or Cooperative Bank.',
    portal: 'https://soilhealth.dac.gov.in'
  },
  {
    name: 'Kisan Call Centre (KCC) & e-NAM Mandi',
    nameHi: 'किसान कॉल सेंटर (1800-180-1551) व ई-नाम मंडी',
    benefit: 'Toll-free 24x7 local-language agronomy advice on 1800-180-1551; transparent online mandi price discovery via e-NAM.',
    eligibility: 'Open to all farmers across India in 22 regional languages.',
    portal: 'https://enam.gov.in'
  }
];

const SEASONAL_CALENDAR = [
  {
    season: 'Kharif (Monsoon)',
    seasonHi: 'खरीफ (जून – सितंबर)',
    sowingWindow: 'May–July (Transplanting June–August)',
    keyRisks: 'Bacterial Leaf Spot, Early Blight, Septoria Spot, Whitefly/ToLCV',
    tips: 'Mandatory raised beds (20 cm height) + silver-black mulch + preventive Trichoderma/Copper sprays before rain fronts.'
  },
  {
    season: 'Rabi (Winter)',
    seasonHi: 'रबी (अक्टूबर – फरवरी)',
    sowingWindow: 'September–November (Transplanting October–December)',
    keyRisks: 'Late Blight (Phytophthora infestans) during morning fog & cold nights (12–20°C)',
    tips: 'Best season for high yield & fruit quality. Scout lower leaves daily after winter fog; apply preventive Mancozeb/Ridomil Gold when RH > 85%.'
  },
  {
    season: 'Zaid (Summer)',
    seasonHi: 'जायद / ग्रीष्मकालीन (मार्च – मई)',
    sowingWindow: 'January–February (Transplanting February–March)',
    keyRisks: 'Thrips, Mites, Whitefly (ToLCV), Blossom-End Rot & Sunscald',
    tips: 'Use 35–50% shade-net or mulching, frequent light drip irrigation, and foliar Calcium Nitrate + Boron for flower retention.'
  }
];

class AgriDataService {
  getOverview() {
    return {
      stats: {
        extendedDiseasesCount: EXTENDED_DISEASES.length,
        pestsCount: PEST_MANAGEMENT.length,
        fertigationStagesCount: FERTIGATION_SCHEDULE.length,
        varietiesCount: VARIETIES_DATA.length,
        schemesCount: GOVT_SCHEMES.length,
        seasonsCount: SEASONAL_CALENDAR.length
      },
      extendedDiseases: EXTENDED_DISEASES,
      pests: PEST_MANAGEMENT,
      fertigationSchedule: FERTIGATION_SCHEDULE,
      varieties: VARIETIES_DATA,
      schemes: GOVT_SCHEMES,
      seasonalCalendar: SEASONAL_CALENDAR
    };
  }

  getExtendedDiseases() {
    return EXTENDED_DISEASES;
  }

  getPests() {
    return PEST_MANAGEMENT;
  }

  getFertigationSchedule() {
    return FERTIGATION_SCHEDULE;
  }

  getVarieties() {
    return VARIETIES_DATA;
  }

  getSchemes() {
    return GOVT_SCHEMES;
  }

  getSeasonalCalendar() {
    return SEASONAL_CALENDAR;
  }

  searchKnowledge(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return this.getOverview();

    const matchText = (obj) => JSON.stringify(obj).toLowerCase().includes(q);

    return {
      query: q,
      extendedDiseases: EXTENDED_DISEASES.filter(matchText),
      pests: PEST_MANAGEMENT.filter(matchText),
      fertigationSchedule: FERTIGATION_SCHEDULE.filter(matchText),
      varieties: VARIETIES_DATA.filter(matchText),
      schemes: GOVT_SCHEMES.filter(matchText),
      seasonalCalendar: SEASONAL_CALENDAR.filter(matchText)
    };
  }
}

module.exports = new AgriDataService();
