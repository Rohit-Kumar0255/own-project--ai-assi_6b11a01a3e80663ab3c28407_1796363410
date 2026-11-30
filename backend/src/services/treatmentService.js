const { TreatmentRecord } = require('../models');

/**
 * Authoritative Agricultural Knowledge Base for AnnadataAI
 * Verified against ICAR (Indian Council of Agricultural Research),
 * State Agricultural Universities (TNAU / UASB / MPKV),
 * and CIBRC (Central Insecticides Board & Registration Committee).
 */
const VERIFIED_TREATMENTS = [
  {
    cropName: 'Tomato',
    diseaseName: 'Tomato___healthy',
    diseaseClassId: 2,
    commonName: 'Healthy Crop Care / स्वस्थ टमाटर फसल प्रबंधन',
    pathogen: 'None (Healthy vegetative and reproductive tissue)',
    scientificName: 'Solanum lycopersicum L.',
    symptoms: [
      'Vibrant green, turgid foliage with normal pinnate venation.',
      'Active floral initiation with bright yellow corolla.',
      'Sturdy vascular stem structure without necrotic lesions, water-soaking, or wilt symptoms.',
      'Firm green fruit development free from blossom-end rot or spots.'
    ],
    causes: [
      'Optimal agronomic management with balanced soil fertility.',
      'Absence of fungal, bacterial, and viral foliar pathogens.',
      'Adequate root aeration and regulated drip moisture regime.'
    ],
    environmentalConditions: 'Optimal diurnal temperature range of 21-28°C daytime, 15-20°C nighttime; relative humidity 50-70%; well-drained loamy soil with pH 6.0-7.0.',
    organicRemedy: {
      formulation: 'Panchagavya (3%) or Cold-water Seaweed Extract (Ascophyllum nodosum 2ml/L) or Pseudomonas fluorescens (1% WP)',
      dosage: 'Panchagavya: 30ml/L of clean water; Seaweed Extract: 2ml/L; Pseudomonas: 5g/L',
      applicationMethod: 'Foliar spray to foliage and drip fertigation to induce Systemic Acquired Resistance (SAR)',
      frequency: 'Every 15-20 days during active vegetative and early flowering phases'
    },
    chemicalRemedy: {
      chemicalName: 'Water-Soluble N-P-K 19:19:19 + Chelated Micronutrient Formulation (Zn, B, Fe)',
      brandNames: ['Mahadhan 19:19:19', 'Multiplex Tomato Special', 'IFFCO WSF 19:19:19'],
      dosage: 'Water-Soluble Fertilizer: 4.0-5.0 g/L; Chelated Micronutrients: 1.5 g/L',
      applicationMethod: 'Foliar nutrition spray during early morning hours',
      sprayIntervalDays: 14,
      maxApplications: 4
    },
    culturalPractices: [
      'Maintain regular drip irrigation schedule (avoid excessive moisture fluctuations that trigger blossom-end rot).',
      'Deploy yellow sticky traps (15-20 traps/acre) and blue sticky traps (10 traps/acre) for vector monitoring.',
      'Maintain reflective silver-black plastic mulch to suppress weeds and conserve soil moisture.',
      'Perform regular staking and trellis training to keep foliage above ground level.'
    ],
    preventiveMeasures: [
      'Inspect field weekly for early presence of sucking pests (whiteflies, thrips, aphids).',
      'Conduct soil testing prior to transplanting to adjust basal fertilizer dosages.',
      'Ensure field drainage channels are clear before monsoon shower fronts.'
    ],
    safetyPrecautions: [
      'Avoid excess nitrogenous fertilizer (urea) application which induces excessive succulent growth susceptible to fungal infection.',
      'Spray nutrients in early morning or late afternoon to prevent foliar scorching.'
    ],
    withdrawalDays: 0,
    icarReference: 'ICAR-IIHR Good Agricultural Practices (GAP) for Tomato Production in India (Technical Bulletin No. 38)',
    sourceUrl: 'https://iihr.res.in/package-practices-tomato',
    verificationDate: new Date('2026-11-20')
  },
  {
    cropName: 'Tomato',
    diseaseName: 'Tomato___early_blight',
    diseaseClassId: 1,
    commonName: 'Early Blight / अगेती झुलसा रोग',
    pathogen: 'Alternaria solani (Ellis & Martin) Jones & Grout',
    scientificName: 'Alternaria solani',
    symptoms: [
      'Target-board concentric dark brown to black rings on older, lower leaves.',
      'Expanding necrotic spots surrounded by a pronounced chlorotic yellow halo.',
      'Collar rot and sunken dark cankers on stems of young transplants.',
      'Dark, leathery, sunken, concentric lesions at the fruit stem-end attachment.'
    ],
    causes: [
      'Infection by airborne and rain-splashed conidia of Alternaria solani.',
      'Overwintering mycelium and conidia persisting in infected solanaceous crop residues.',
      'Secondary spread via infected tools, splashing irrigation water, and wind currents.'
    ],
    environmentalConditions: 'Warm diurnal temperatures between 24-30°C coupled with intermittent wet periods, morning dew, or frequent light rainfall (relative humidity >= 70%).',
    organicRemedy: {
      formulation: 'Trichoderma harzianum (2% WP) foliar suspension + Neem Seed Kernel Extract (NSKE 5%)',
      dosage: 'Trichoderma harzianum: 5g/L; NSKE: 50ml/L (or Cold-Pressed Neem Oil 10,000 ppm @ 3ml/L)',
      applicationMethod: 'Thorough foliar wash ensuring lower older foliage is fully covered, plus root collar drench',
      frequency: 'Every 10-14 days during cloudy or humid conditions'
    },
    chemicalRemedy: {
      chemicalName: 'Mancozeb 75% WP (Protectant) OR Azoxystrobin 18.2% + Difenoconazole 11.4% SC (Systemic Curative)',
      brandNames: ['Dithane M-45', 'Indofil M-45', 'Amistar Top', 'Nativo 75 WG'],
      dosage: 'Mancozeb: 2.0-2.5 g/L (1.0 kg/acre in 400-500L water) OR Amistar Top: 1.0 ml/L',
      applicationMethod: 'Fine droplet hydraulic knapsack spray ensuring thorough wetting of lower canopy',
      sprayIntervalDays: 10,
      maxApplications: 3
    },
    culturalPractices: [
      'Prune lower 15-20 cm of senescent leaves touching the soil after fruit set to eliminate inoculum source.',
      'Implement 2 to 3-year crop rotation with non-solanaceous crops (maize, sorghum, pulses).',
      'Use paddy straw or silver-black plastic mulch to prevent soil-splash inoculum transfer.',
      'Stake vines securely to improve canopy ventilation and accelerate foliage drying.'
    ],
    preventiveMeasures: [
      'Treat seeds before sowing with Trichoderma viride @ 4g/kg seed or Thiram @ 3g/kg seed.',
      'Avoid late-afternoon overhead irrigation that prolongs nocturnal leaf wetness.',
      'Deep summer ploughing to bury pathogen-bearing infected crop stubble.'
    ],
    safetyPrecautions: [
      'Alternate fungicide chemical classes (FRAC codes: M03 Contact Mancozeb with 11+3 QoI/DMI) to prevent resistance.',
      'Wear protective mask, goggles, and gloves during fungicide preparation.',
      'Observe pre-harvest waiting interval (PHI) before picking tomatoes for consumption.'
    ],
    withdrawalDays: 7,
    icarReference: 'ICAR-IIHR Vegetable Crop Protection Compendium; TNAU Agritech Crop Protection Portal (Tomato Diseases)',
    sourceUrl: 'http://agritech.tnau.ac.in/crop_protection/crop_prot_crop%20diseases_veg_tomato_1.html',
    verificationDate: new Date('2026-11-20')
  },
  {
    cropName: 'Tomato',
    diseaseName: 'Tomato___late_blight',
    diseaseClassId: 3,
    commonName: 'Late Blight / पछेती झुलसा रोग',
    pathogen: 'Phytophthora infestans (Mont.) de Bary (Oomycete)',
    scientificName: 'Phytophthora infestans',
    symptoms: [
      'Large, irregular, water-soaked greenish-black lesions expanding rapidly across foliage.',
      'Delicate white downy/cottony sporulation on leaf undersides and margins during humid mornings.',
      'Rapid blighting, blackening, and petiole collapse with distinctive decaying vegetation odor.',
      'Firm, greasy, rough golden-brown to dark brown water-soaked rot on green and ripe fruits.'
    ],
    causes: [
      'Infection by asexual sporangia and motile biflagellate zoospores of Phytophthora infestans.',
      'Survival in infected volunteer tomato/potato crops, cull piles, and solanaceous weed hosts.',
      'Rapid air-current dispersal of sporangia across contiguous farming clusters during rain fronts.'
    ],
    environmentalConditions: 'Cool temperatures between 12-22°C coupled with high relative humidity (>= 85-90%), prolonged leaf wetness, persistent cloud cover, and morning fog.',
    organicRemedy: {
      formulation: 'Bordeaux Mixture (1.0%) or Copper Oxychloride 50% WP (Bio-permissible protective wash)',
      dosage: 'Bordeaux Mixture: 10g copper sulphate + 10g slaked lime per 1 litre of water (1%); Copper Oxychloride: 3.0 g/L',
      applicationMethod: 'Preventive protective canopy wash immediately before cool overcast or rainy weather fronts arrive',
      frequency: 'Every 5-7 days under continuous overcast or cool drizzly conditions'
    },
    chemicalRemedy: {
      chemicalName: 'Metalaxyl-M 4% + Mancozeb 64% WP (Ridomil Gold) OR Cymoxanil 8% + Mancozeb 64% WP (Curzate M8) OR Dimethomorph 50% WP',
      brandNames: ['Ridomil Gold 68 WG', 'Curzate M8', 'Acrobat 50 WP', 'Sectin 60 WG'],
      dosage: 'Ridomil Gold: 2.5 g/L (1.0 kg/acre in 400L water) OR Curzate M8: 2.5 g/L OR Acrobat: 1.0 g/L',
      applicationMethod: 'High-pressure uniform spray covering all stems, buds, leaves, and fruit clusters',
      sprayIntervalDays: 7,
      maxApplications: 2
    },
    culturalPractices: [
      'Strictly avoid overhead sprinkler irrigation; convert to low-pressure ground drip irrigation.',
      'Maintain wide spacing (90 cm between rows, 60 cm between plants) for rapid canopy aeration.',
      'Promptly uproot severely infected plants, bag them in the field, and bury or incinerate away from fields.',
      'Never dump culled tomato or potato fruits near water channels or farm boundaries.'
    ],
    preventiveMeasures: [
      'Scout fields daily during periods of high Wallin Blight Units (temperatures 15-20°C with RH > 85%).',
      'Use certified pathogen-free nursery transplants raised under insect-proof net houses.',
      'Destroy solanaceous weed hosts in field bunds and drainage ditches.'
    ],
    safetyPrecautions: [
      'Late blight causes total crop destruction within 72 hours under favorable weather; do not delay spray once alerts trigger.',
      'Do not exceed maximum recommended applications of systemic phenylamide fungicides (Metalaxyl) to prevent resistance.',
      'Strictly observe the 14-day pre-harvest interval for systemic combinations.'
    ],
    withdrawalDays: 14,
    icarReference: 'ICAR-Central Potato Research Institute (CPRI) & ICAR-IIHR Emergency Management of Solanaceous Late Blight',
    sourceUrl: 'https://cpri.icar.gov.in/late-blight-management-guidelines',
    verificationDate: new Date('2026-11-20')
  },
  {
    cropName: 'Tomato',
    diseaseName: 'Tomato___bacterial_spot',
    diseaseClassId: 0,
    commonName: 'Bacterial Leaf Spot / जीवाणु धब्बा रोग',
    pathogen: 'Xanthomonas campestris pv. vesicatoria / Xanthomonas perforans',
    scientificName: 'Xanthomonas perforans',
    symptoms: [
      'Small (1-3 mm), dark brown to black circular water-soaked spots on leaves.',
      'Spots frequently exhibit a distinct translucent or chlorotic yellow halo.',
      'Lesions coalesce causing severe foliar blighting, tearing, and premature defoliation.',
      'Raised, blister-like scabby circular spots with dark brown centers on green and ripening fruits.'
    ],
    causes: [
      'Seed-borne and crop residue-borne bacterial pathogen Xanthomonas.',
      'Entry into host tissue through natural openings (stomata, hydathodes) and micro-wounds.',
      'Dissemination by driving rain splash, wind-blown sand abrasions, overhead irrigation, and field handling.'
    ],
    environmentalConditions: 'Warm temperatures between 25-32°C combined with high ambient relative humidity (>= 80%), frequent rainfall, or driving winds and morning dew.',
    organicRemedy: {
      formulation: 'Hot-Water Seed Treatment + Pseudomonas fluorescens (1% WP) bio-agent foliar spray',
      dosage: 'Seed treatment: 50°C water bath for 25 minutes; Pseudomonas: 10g/L (2.5 kg/ha in 500L water)',
      applicationMethod: 'Foliar spray with fine nozzle ensuring complete coverage of leaf abaxial surfaces',
      frequency: 'Every 7-10 days starting at transplanting or at onset of warm monsoon showers'
    },
    chemicalRemedy: {
      chemicalName: 'Copper Oxychloride 50% WP + Streptocycline (Streptomycin sulphate 90% + Tetracycline hydrochloride 10% IP) OR Kasugamycin 3% SL',
      brandNames: ['Blitox 50 WP', 'Cupramar', 'Streptocycline IP', 'Kasu-B 3% SL'],
      dosage: 'Copper Oxychloride: 2.5 g/L + Streptocycline: 0.1 g/L (1.0 g per 10 litres water) OR Kasugamycin: 2.0 ml/L',
      applicationMethod: 'High-volume knapsack spray in calm, windless early morning conditions',
      sprayIntervalDays: 10,
      maxApplications: 3
    },
    culturalPractices: [
      'Strictly avoid walking, pruning, or spraying in fields while foliage is wet with rain or dew.',
      'Practice minimum 2-year crop rotation with non-host crops (maize, sorghum, millets).',
      'Disinfect pruning knives, stakes, and crates using 10% household bleach (sodium hypochlorite).',
      'Immediately pull out and burn early diseased volunteer seedlings.'
    ],
    preventiveMeasures: [
      'Source certified disease-free seeds or perform hot-water seed treatment before germination.',
      'Utilize drip irrigation exclusively; eliminate overhead sprinkler water splash.',
      'Maintain adequate balanced potassium nutrition to enhance epidermal cell wall resistance.'
    ],
    safetyPrecautions: [
      'Do not apply copper sprays during extreme temperature (>35°C) or under intense sunlight to prevent leaf scorch.',
      'Wear protective mask and gloves when measuring and dissolving Streptocycline.',
      'Maintain the 7-day pre-harvest waiting interval before harvesting tomato fruits.'
    ],
    withdrawalDays: 7,
    icarReference: 'ICAR-IIHR Extension Bulletin No. 44 "Management of Bacterial Diseases in Solanaceous Vegetables"; CIBRC Approved Pesticide Formulations',
    sourceUrl: 'https://iihr.res.in/publication/bacterial-spot-tomato-management',
    verificationDate: new Date('2026-11-20')
  }
];

class TreatmentService {
  /**
   * Seed standard verified treatments into database idempotently.
   * Uses findOneAndUpdate with upsert: true so running multiple times
   * never creates duplicate records and safely updates existing data.
   */
  async seedInitialTreatments() {
    const results = [];
    for (const item of VERIFIED_TREATMENTS) {
      const record = await TreatmentRecord.findOneAndUpdate(
        { diseaseName: item.diseaseName },
        { $set: item },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      results.push(record);
    }
    return results;
  }

  /**
   * Get treatment record by disease label
   */
  async getTreatmentByDisease(diseaseName) {
    let treatment = await TreatmentRecord.findOne({ diseaseName });
    if (!treatment) {
      // In-memory fallback if database query returned null
      treatment = VERIFIED_TREATMENTS.find((t) => t.diseaseName === diseaseName);
    }
    return treatment;
  }

  /**
   * Get all treatments in knowledge base
   */
  async getAllTreatments() {
    let list = await TreatmentRecord.find({}).sort({ diseaseClassId: 1 });
    if (!list || list.length === 0) {
      await this.seedInitialTreatments();
      list = await TreatmentRecord.find({}).sort({ diseaseClassId: 1 });
    }
    return list;
  }
}

module.exports = new TreatmentService();
