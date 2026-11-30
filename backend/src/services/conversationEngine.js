const { DiseaseDiagnosis, CropRecord, RecoveryMonitoring, TreatmentRecord, WeatherAlert } = require('../models');
const agriDataService = require('./agriDataService');

/**
 * AnnadataAI - Conversational Engine & Natural Language Understanding
 * Context-aware agricultural assistant supporting Hindi (hi-IN), Marathi (mr-IN), and English (en-IN).
 */
class ConversationEngine {
  constructor() {
    this.supportedLanguages = ['en', 'hi', 'mr'];
  }

  /**
   * Detects language from query text or falls back to user preference
   */
  detectLanguage(text, preferredLang = 'en') {
    if (!text) return preferredLang;
    // Check for Devanagari script (Hindi / Marathi)
    const devanagariRegex = /[\u0900-\u097F]/;
    if (devanagariRegex.test(text)) {
      return preferredLang === 'mr' ? 'mr' : 'hi';
    }
    return preferredLang || 'en';
  }

  /**
   * Intent Classification with multilingual keyword matching
   */
  classifyIntent(text) {
    const q = text.toLowerCase();

    // 1. Out of Scope Check (Unrelated crops or topics)
    const outOfScopeKeywords = [
      'wheat', 'rice', 'paddy', 'sugarcane', 'cotton', 'apple', 'mango',
      'गेहूं', 'चावल', 'धान', 'गन्ना', 'कपास', 'आम',
      'crypto', 'bitcoin', 'stock', 'weather in london', 'movie', 'cricket', 'politics'
    ];
    for (const kw of outOfScopeKeywords) {
      if (q.includes(kw)) {
        return { intent: 'out_of_scope', confidence: 0.95, keyword: kw };
      }
    }

    // 2. Recovery / Post-Treatment Follow-up
    if (
      q.includes('after applying treatment') ||
      q.includes('after spraying') ||
      q.includes('after treatment') ||
      q.includes('what should i check') ||
      q.includes('how to know if recovering') ||
      q.includes('healing') ||
      q.includes('recovery') ||
      q.includes('इलाज के बाद') ||
      q.includes('स्प्रे के बाद') ||
      q.includes('दवा डालने के बाद') ||
      q.includes('सुधार कैसे') ||
      q.includes('क्या देखना चाहिए') ||
      q.includes('फवारणीनंतर')
    ) {
      return { intent: 'recovery_inquiry', confidence: 0.92 };
    }

    // 3. Government Schemes / Insurance / Helpline
    if (
      q.includes('scheme') ||
      q.includes('subsidy') ||
      q.includes('pm kisan') ||
      q.includes('pm-kisan') ||
      q.includes('pmfby') ||
      q.includes('fasal bima') ||
      q.includes('insurance') ||
      q.includes('kcc') ||
      q.includes('helpline') ||
      q.includes('soil health card') ||
      q.includes('योजना') ||
      q.includes('बीमा') ||
      q.includes('सब्सिडी') ||
      q.includes('हेल्पलाइन') ||
      q.includes('किसान कॉल')
    ) {
      return { intent: 'scheme_inquiry', confidence: 0.91 };
    }

    // 4. Varieties / Seeds Inquiry
    if (
      q.includes('variety') ||
      q.includes('varieties') ||
      q.includes('seed') ||
      q.includes('hybrid') ||
      q.includes('arka rakshak') ||
      q.includes('pusa ruby') ||
      q.includes('abhinav') ||
      q.includes('किस्म') ||
      q.includes('बीज') ||
      q.includes('हाइब्रिड') ||
      q.includes('वाण')
    ) {
      return { intent: 'variety_inquiry', confidence: 0.90 };
    }

    // 5. Fertilizer / Nutrient / Blossom-End Rot Inquiry
    if (
      q.includes('fertilizer') ||
      q.includes('fertiliser') ||
      q.includes('nutrient') ||
      q.includes('npk') ||
      q.includes('urea') ||
      q.includes('dap') ||
      q.includes('potash') ||
      q.includes('calcium') ||
      q.includes('boron') ||
      q.includes('blossom') ||
      q.includes('fertigation') ||
      q.includes('खाद') ||
      q.includes('उर्वरक') ||
      q.includes('पोषण') ||
      q.includes('कैल्शियम') ||
      q.includes('खत')
    ) {
      return { intent: 'fertilizer_inquiry', confidence: 0.90 };
    }

    // 6. Pest & Vector Management (Whitefly, Fruit Borer, Thrips, Leaf Miner)
    if (
      q.includes('pest') ||
      q.includes('insect') ||
      q.includes('whitefly') ||
      q.includes('thrips') ||
      q.includes('mite') ||
      q.includes('borer') ||
      q.includes('caterpillar') ||
      q.includes('leaf miner') ||
      q.includes('aphid') ||
      q.includes('sticky trap') ||
      q.includes('सफेद मक्खी') ||
      q.includes('इल्ली') ||
      q.includes('कीट') ||
      q.includes('थ्रिप्स') ||
      q.includes('फल छेदक') ||
      q.includes('माहू')
    ) {
      return { intent: 'pest_inquiry', confidence: 0.91 };
    }

    // 7. Extended Tomato / Solanaceous Conditions (Leaf Curl Virus, Wilt, Septoria)
    if (
      q.includes('leaf curl') ||
      q.includes('tolcv') ||
      q.includes('wilt') ||
      q.includes('fusarium') ||
      q.includes('septoria') ||
      q.includes('virus') ||
      q.includes('मरोड़िया') ||
      q.includes('लीफ कर्ल') ||
      q.includes('उकठा') ||
      q.includes('मुरझा') ||
      q.includes('वायरस')
    ) {
      return { intent: 'extended_disease_inquiry', confidence: 0.90 };
    }

    // 8. Seasonal / Irrigation / Soil Management
    if (
      q.includes('season') ||
      q.includes('kharif') ||
      q.includes('rabi') ||
      q.includes('zaid') ||
      q.includes('irrigation') ||
      q.includes('drip') ||
      q.includes('mulch') ||
      q.includes('soil') ||
      q.includes('खरीफ') ||
      q.includes('रबी') ||
      q.includes('सिंचाई') ||
      q.includes('मल्चिंग') ||
      q.includes('मिट्टी')
    ) {
      return { intent: 'seasonal_soil_inquiry', confidence: 0.88 };
    }

    // 9. Prevention Inquiry
    if (
      q.includes('prevent') ||
      q.includes('prevention') ||
      q.includes('avoid') ||
      q.includes('रोकथाम') ||
      q.includes('बचाव') ||
      q.includes('सुरक्षा') ||
      q.includes('रोकने') ||
      q.includes('प्रतिबंध')
    ) {
      return { intent: 'prevention_inquiry', confidence: 0.90 };
    }

    // 10. Dosage Inquiry
    if (
      q.includes('dosage') ||
      q.includes('dose') ||
      q.includes('how much') ||
      q.includes('quantity') ||
      q.includes('मात्रा') ||
      q.includes('कितनी दवा') ||
      q.includes('कितना डालना') ||
      q.includes('प्रमाण')
    ) {
      return { intent: 'dosage_inquiry', confidence: 0.90 };
    }

    // 11. Treatment / Cure Inquiry
    if (
      q.includes('treat') ||
      q.includes('treatment') ||
      q.includes('cure') ||
      q.includes('medicine') ||
      q.includes('fungicide') ||
      q.includes('spray') ||
      q.includes('दवा') ||
      q.includes('उपचार') ||
      q.includes('कीटनाशक') ||
      q.includes('फफूंदनाशक') ||
      q.includes('छिड़काव') ||
      q.includes('औषध')
    ) {
      return { intent: 'treatment_inquiry', confidence: 0.88 };
    }

    // 12. Symptom / Disease Identification Inquiry
    if (
      q.includes('yellow') ||
      q.includes('spot') ||
      q.includes('spots') ||
      q.includes('drying') ||
      q.includes('dry') ||
      q.includes('blight') ||
      q.includes('rot') ||
      q.includes('curl') ||
      q.includes('dying') ||
      q.includes('पीले') ||
      q.includes('धब्बे') ||
      q.includes('सूख') ||
      q.includes('झुलसा') ||
      q.includes('सड़न') ||
      q.includes('मुड़') ||
      q.includes('काले') ||
      q.includes('ठिपके')
    ) {
      return { intent: 'symptom_inquiry', confidence: 0.85 };
    }

    // 13. Weather / Climate Inquiry
    if (
      q.includes('weather') ||
      q.includes('rain') ||
      q.includes('humidity') ||
      q.includes('temperature') ||
      q.includes('fungal risk') ||
      q.includes('मौसम') ||
      q.includes('बारिश') ||
      q.includes('तापमान') ||
      q.includes('नमी') ||
      q.includes('हवामान')
    ) {
      return { intent: 'weather_inquiry', confidence: 0.90 };
    }

    // 14. Photo Capture Guidance
    if (
      q.includes('photo') ||
      q.includes('camera') ||
      q.includes('upload') ||
      q.includes('image') ||
      q.includes('फोटो') ||
      q.includes('कैमरा') ||
      q.includes('तस्वीर')
    ) {
      return { intent: 'photo_guidance', confidence: 0.88 };
    }

    // 15. Greeting / General Help
    if (
      q.includes('hello') ||
      q.includes('hi') ||
      q.includes('namaste') ||
      q.includes('help') ||
      q.includes('नमस्ते') ||
      q.includes('मदद') ||
      q.includes('सहायता') ||
      q.includes('राम राम') ||
      q.includes('नमस्कार')
    ) {
      return { intent: 'greeting', confidence: 0.95 };
    }

    return { intent: 'general_inquiry', confidence: 0.60 };
  }

  /**
   * Fetches full historical context for a farmer
   */
  async getFarmerContext(farmerId) {
    if (!farmerId) return null;

    try {
      const latestDiagnosis = await DiseaseDiagnosis.findOne({ farmerId })
        .sort({ createdAt: -1 })
        .populate('cropRecordId', 'plotName cropType variety');

      let latestRecovery = null;
      if (latestDiagnosis) {
        latestRecovery = await RecoveryMonitoring.findOne({ diagnosisId: latestDiagnosis._id })
          .sort({ checkpointNumber: -1 });
      }

      const activeCrops = await CropRecord.find({ farmerId, status: 'active' }).limit(3);

      return {
        hasDiagnosis: !!latestDiagnosis,
        latestDiagnosis,
        latestRecovery,
        activeCrops
      };
    } catch (err) {
      console.warn('[CONVERSATION ENGINE] Context retrieval warning:', err.message);
      return null;
    }
  }

  /**
   * Strips markdown and special characters for natural Text-To-Speech (TTS)
   */
  generateSpeakableText(markdownText) {
    return markdownText
      .replace(/[*_#`~]/g, '')
      .replace(/•/g, ', ')
      .replace(/\n+/g, '. ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Core Context-Aware Response Generation
   */
  async processQuery({ text, farmerId, userDistrict = 'Nashik', language = 'en' }) {
    const lang = this.detectLanguage(text, language);
    const { intent, keyword } = this.classifyIntent(text);
    const context = await this.getFarmerContext(farmerId);

    // Identify disease candidate from text, or fallback to farmer's recent diagnosis context
    let targetDisease = null;
    const lower = text.toLowerCase();

    if (lower.includes('bacterial') || lower.includes('spot') || lower.includes('जीवाणु') || lower.includes('धब्बा')) {
      targetDisease = 'Tomato___bacterial_spot';
    } else if (lower.includes('early') || lower.includes('अगेती') || (lower.includes('drying') && lower.includes('lower'))) {
      targetDisease = 'Tomato___early_blight';
    } else if (lower.includes('late') || lower.includes('पछेती') || lower.includes('rot') || lower.includes('water-soaked')) {
      targetDisease = 'Tomato___late_blight';
    } else if (lower.includes('healthy') || lower.includes('स्वस्थ')) {
      targetDisease = 'Tomato___healthy';
    } else if (context && context.hasDiagnosis && context.latestDiagnosis) {
      targetDisease = context.latestDiagnosis.diseaseName;
    } else {
      targetDisease = 'Tomato___early_blight';
    }

    const treatment = await TreatmentRecord.findOne({ diseaseName: targetDisease });

    const weatherAlerts = await WeatherAlert.find({
      district: new RegExp(`^${userDistrict}$`, 'i'),
      isActive: true
    }).sort({ createdAt: -1 });
    const activeAlert = weatherAlerts[0] || null;

    let responseText = '';
    const referencedContext = {
      cropType: 'Tomato',
      diseaseName: targetDisease,
      recentSeverity: context?.latestDiagnosis?.severityAssessment?.severityPercentage || null,
      district: userDistrict
    };

    // ==========================================
    // Intent-Driven Response Generation
    // ==========================================

    if (intent === 'out_of_scope') {
      if (lang === 'hi' || lang === 'mr') {
        responseText = `क्षमा करें, AnnadataAI वर्तमान में विशेष रूप से **टमाटर और सोलेनेसी कुल की फसलों** के रोग निदान एवं ICAR प्रमाणित उपचार के लिए अनुकूलित है।\n\nआपने '${keyword}' के बारे में पूछा है, जो अभी इस प्रणाली में समर्थित नहीं है। सही सलाह के लिए कृपया अपने नजदीकी **कृषि विज्ञान केंद्र (KVK)** या किसान कॉल सेंटर (**1800-180-1551**) से संपर्क करें।`;
      } else {
        responseText = `I apologize, but AnnadataAI is currently calibrated specifically for **Tomato and Solanaceous crop diseases** and ICAR-verified protocols.\n\nYour question referenced '${keyword}', which is outside the validated scope of this system. We recommend contacting your local **Krishi Vigyan Kendra (KVK)** or Kisan Call Centre (**1800-180-1551**) for verified guidance on this crop.`;
      }
    } else if (intent === 'greeting') {
      if (lang === 'mr') {
        responseText = `नमस्कार शेतकरी बांधव! 🙏 मी तुमचा **अन्नदाता किसान सहायक (AnnadataAI)** आहे.\n\nतुम्ही मला टोमॅटोवरील रोग (लवकर करपा, उशिरा करपा, जिवाणू ठिपके, लीफ कर्ल), **कीड व्यवस्थापन (पांढरी माशी, फळ पोखरणारी अळी)**, खत वेळापत्रक, सुधारित वाण (Arka Rakshak), हवामान धोका आणि सरकारी योजना याबद्दल विचारू शकता.`;
      } else if (lang === 'hi') {
        responseText = `नमस्ते किसान भाई! 🙏 मैं आपका **अन्नदाता किसान सहायक (AnnadataAI)** हूँ।\n\nआप मुझसे पूछ सकते हैं:\n• टमाटर के रोग (अगेती झुलसा, पछेती झुलसा, जीवाणु धब्बा, पत्ती मरोड़िया, उकठा)\n• **कीट नियंत्रण** (सफेद मक्खी, फल छेदक इल्ली, थ्रिप्स)\n• **खाद एवं NPK शेड्यूल**, उन्नत किस्में (Arka Rakshak, Abhinav)\n• **मौसम जोखिम**, **सरकारी योजनाएं** (PM-KISAN, फसल बीमा) व **इलाज के बाद सुधार जांच**।`;
      } else {
        responseText = `Namaste Kisan Bhai! 🙏 I am your **AnnadataAI Kisan Sahayak**.\n\nYou can ask me about:\n• **Crop Diseases:** Early Blight, Late Blight, Bacterial Spot, Leaf Curl Virus, Wilt & Blossom-End Rot\n• **Pest Control:** Whitefly, Fruit Borer, Thrips & Leaf Miner dosages\n• **Fertigation & Varieties:** Stage-wise NPK schedule, Arka Rakshak & Abhinav hybrids\n• **Weather Risk, Recovery Checks & Govt Schemes** (PM-KISAN, PMFBY, 1800-180-1551).\n\nHow can I assist your farm today?`;
      }
    } else if (intent === 'scheme_inquiry') {
      const schemes = agriDataService.getSchemes();
      if (lang === 'hi' || lang === 'mr') {
        responseText = `🏛️ **प्रमुख सरकारी कृषि योजनाएं एवं किसान हेल्पलाइन:**\n\n` +
          schemes.map((s, i) => `${i + 1}. **${s.nameHi} (${s.name}):** ${s.benefit}`).join('\n\n') +
          `\n\n📞 **तुरंत सहायता:** किसी भी फसल समस्या या बीमा जानकारी के लिए टोल-फ्री किसान कॉल सेंटर **1800-180-1551** पर कॉल करें।`;
      } else {
        responseText = `🏛️ **Key Indian Government Agricultural Schemes & Helplines:**\n\n` +
          schemes.map((s, i) => `${i + 1}. **${s.name}:** ${s.benefit} *(Eligibility: ${s.eligibility})*`).join('\n\n') +
          `\n\n📞 **24x7 Toll-Free Kisan Call Centre:** Dial **1800-180-1551** for local language agricultural support.`;
      }
    } else if (intent === 'variety_inquiry') {
      const varieties = agriDataService.getVarieties();
      if (lang === 'hi' || lang === 'mr') {
        responseText = `🌱 **टमाटर की उन्नत एवं रोग-प्रतिरोधी किस्में (ICAR & हाइब्रिड):**\n\n` +
          varieties.slice(0, 5).map(v => `• **${v.name}** (${v.developer}): उपज **${v.yieldPerAcre}** | अवधि: ${v.durationDays} | विशेषता: ${v.resistance}`).join('\n') +
          `\n\n💡 *सलाह:* यदि आपके क्षेत्र में पत्ती मरोड़िया (ToLCV) या उकठा रोग अधिक आता है, तो ICAR-IIHR की **Arka Rakshak** या **Arka Samrat** किस्म सबसे बेहतर है।`;
      } else {
        responseText = `🌱 **Recommended High-Yield & Disease-Tolerant Tomato Varieties:**\n\n` +
          varieties.slice(0, 5).map(v => `• **${v.name}** (${v.developer}): Yield **${v.yieldPerAcre}** | Duration: ${v.durationDays} | Traits: ${v.resistance}`).join('\n') +
          `\n\n💡 *Tip:* For regions prone to Leaf Curl Virus (ToLCV) and Bacterial Wilt, **Arka Rakshak** and **Arka Samrat** offer triple disease resistance.`;
      }
    } else if (intent === 'fertilizer_inquiry') {
      const stages = agriDataService.getFertigationSchedule();
      const blossomRot = agriDataService.getExtendedDiseases().find(d => d.id === 'tomato_blossom_end_rot');
      if (lower.includes('blossom') || lower.includes('calcium') || lower.includes('कैल्शियम') || lower.includes('सड़न')) {
        if (lang === 'hi' || lang === 'mr') {
          responseText = `🍅 **ब्लॉसम एंड रॉट / फल के नीचे काला धब्बा (कैल्शियम की कमी):**\n\n` +
            `• **कारण:** मिट्टी में कैल्शियम की कमी और अनियमित सिंचाई।\n` +
            `• **तुरंत उपचार:** **Calcium Nitrate @ 5 ग्राम/लीटर** पानी में मिलाकर पत्तों व फलों पर 10 दिन के अंतराल पर 2 बार छिड़काव करें।\n` +
            `• **सिंचाई प्रबंधन:** नियमित टपक सिंचाई (Drip) चलाएं और अमोनियम/यूरिया खाद अधिक न डालें।`;
        } else {
          responseText = `🍅 **Blossom-End Rot & Calcium Nutrition Management:**\n\n` +
            `• **Cause:** ${blossomRot.pathogen}.\n` +
            `• **Immediate Action:** ${blossomRot.chemicalControl}\n` +
            `• **Prevention:** ${blossomRot.prevention}`;
        }
      } else if (lang === 'hi' || lang === 'mr') {
        responseText = `🌿 **टमाटर के लिए अवस्था-वार खाद एवं NPK फर्टिगेशन शेड्यूल:**\n\n` +
          stages.map(st => `• **${st.stageHi}:** ${st.npkTarget}\n  ${st.recommendations[0]}`).join('\n\n') +
          `\n\n⚠️ *सावधानी:* कैल्शियम नाइट्रेट को कभी भी सल्फेट (00:00:50) या फॉस्फेट (12:61:00) खाद के साथ एक टैंक में न मिलाएं।`;
      } else {
        responseText = `🌿 **Stage-Wise Tomato Fertilizer & Drip Fertigation Schedule:**\n\n` +
          stages.map(st => `• **${st.stage}:** **${st.npkTarget}** — ${st.recommendations[0]}`).join('\n\n') +
          `\n\n⚠️ *Mixing Rule:* Never mix Calcium Nitrate with Sulphate or Phosphate fertilizers in the same drip tank.`;
      }
    } else if (intent === 'pest_inquiry') {
      const pests = agriDataService.getPests();
      let matchedPest = pests[0];
      if (lower.includes('borer') || lower.includes('caterpillar') || lower.includes('इल्ली') || lower.includes('छेदक')) {
        matchedPest = pests[1];
      } else if (lower.includes('miner') || lower.includes('सुरंग')) {
        matchedPest = pests[2];
      } else if (lower.includes('thrip') || lower.includes('mite') || lower.includes('थ्रिप्स') || lower.includes('मकड़ी')) {
        matchedPest = pests[3];
      }

      if (lang === 'hi' || lang === 'mr') {
        responseText = `🐛 **${matchedPest.nameHi} (${matchedPest.scientificName}) नियंत्रण गाइड:**\n\n` +
          `• **लक्षण:** ${matchedPest.damageSymptoms}\n` +
          `• **आर्थिक क्षति स्तर (ETL):** ${matchedPest.etl}\n` +
          `• **जैविक नियंत्रण:** ${matchedPest.organicControl}\n` +
          `• **रासायनिक नियंत्रण:** ${matchedPest.chemicalControl}\n` +
          `• **प्रतीक्षा अवधि (PHI):** फल तुड़ाई से कम से कम **${matchedPest.phiDays} दिन** पहले छिड़काव बंद करें।`;
      } else {
        responseText = `🐛 **ICAR Integrated Management for ${matchedPest.name} (${matchedPest.scientificName}):**\n\n` +
          `• **Damage Symptoms:** ${matchedPest.damageSymptoms}\n` +
          `• **Threshold (ETL):** ${matchedPest.etl}\n` +
          `• **Organic / Trap Control:** ${matchedPest.organicControl}\n` +
          `• **Chemical Control:** ${matchedPest.chemicalControl}\n` +
          `• **Pre-Harvest Interval (PHI):** Observe **${matchedPest.phiDays} days** before harvesting.`;
      }
    } else if (intent === 'extended_disease_inquiry') {
      const ext = agriDataService.getExtendedDiseases();
      let targetExt = ext[0]; // Leaf curl default
      if (lower.includes('wilt') || lower.includes('fusarium') || lower.includes('उकठा') || lower.includes('मुरझा')) {
        targetExt = ext[2];
      } else if (lower.includes('septoria')) {
        targetExt = ext[1];
      }

      if (lang === 'hi' || lang === 'mr') {
        responseText = `🔬 **${targetExt.nameHi} (${targetExt.name}) प्रबंधन:**\n\n` +
          `• **रोगजनक:** ${targetExt.pathogen}\n` +
          `• **मुख्य लक्षण:** ${targetExt.symptoms.slice(0, 2).join(' ')}\n` +
          `• **जैविक नियंत्रण:** ${targetExt.organicControl}\n` +
          `• **रासायनिक उपचार:** ${targetExt.chemicalControl}\n` +
          `• **रोकथाम:** ${targetExt.prevention}`;
      } else {
        responseText = `🔬 **${targetExt.name} Management Guide:**\n\n` +
          `• **Pathogen:** ${targetExt.pathogen}\n` +
          `• **Key Symptoms:** ${targetExt.symptoms.slice(0, 2).join(' ')}\n` +
          `• **Organic Control:** ${targetExt.organicControl}\n` +
          `• **Chemical Control:** ${targetExt.chemicalControl}\n` +
          `• **Prevention:** ${targetExt.prevention}`;
      }
    } else if (intent === 'seasonal_soil_inquiry') {
      const cal = agriDataService.getSeasonalCalendar();
      if (lang === 'hi' || lang === 'mr') {
        responseText = `📅 **मौसमी फसल कैलेंडर व सिंचाई सलाह:**\n\n` +
          cal.map(c => `• **${c.seasonHi}:** बुवाई/रोपाई: ${c.sowingWindow}\n  प्रमुख जोखिम: ${c.keyRisks}\n  सुझाव: ${c.tips}`).join('\n\n');
      } else {
        responseText = `📅 **Seasonal Tomato Calendar & Soil/Irrigation Best Practices:**\n\n` +
          cal.map(c => `• **${c.season}:** Sowing: ${c.sowingWindow} | Key Risks: ${c.keyRisks} | Tip: ${c.tips}`).join('\n\n');
      }
    } else if (intent === 'recovery_inquiry') {
      const plotName = context?.latestDiagnosis?.cropRecordId?.plotName || 'your tomato plot';

      if (lang === 'hi' || lang === 'mr') {
        responseText = `🌿 **उपचार के बाद क्या जांचें (सुधार निगरानी दिशानिर्देश):**\n\n` +
          `1. **नए पत्तों का निरीक्षण:** 3 से 5 दिनों के बाद पौधे के ऊपरी हिस्से में आने वाले नए पत्तों पर ध्यान दें। यदि नए पत्ते हरे और धब्बा-रहित हैं, तो दवा असर कर रही है।\n` +
          `2. **पुराने धब्बों का सूखना:** रोगग्रस्त धब्बों के किनारे पीले पड़ने से रुकने चाहिए और धब्बे सूखे (कागजी) दिखने चाहिए।\n` +
          `3. **फंगस की वृद्धि रुकना:** पत्तों के नीचे सफेद या काले रंग की फफूंद का बढ़ना बंद होना चाहिए।\n` +
          `4. **रिकवरी ट्रैकर में फोटो जोड़ें:** 7वें दिन अपने खेत (${plotName}) से उसी जगह का फोटो खींचकर AnnadataAI के 'सुधार ट्रैकर' में अपलोड करें ताकि रोग में आई कमी (Delta %) की पुष्टि हो सके।\n\n` +
          `⏳ *ध्यान दें:* स्प्रे के बाद कम से कम ${treatment ? treatment.withdrawalDays : 7} दिनों की प्रतीक्षा अवधि (PHI) का पालन करें।`;
      } else {
        responseText = `🌿 **What to Check After Applying Treatment (Recovery Monitoring Guide):**\n\n` +
          `1. **Inspect New Foliage:** After 3 to 5 days, observe the youngest upper leaves. If new leaves emerge vibrant green and spot-free, the fungicide is working effectively.\n` +
          `2. **Lesion Desiccation:** Existing spots should stop expanding. Yellow chlorotic halos should halt, and lesions should appear dry and papery rather than water-soaked.\n` +
          `3. **Sporulation Arrest:** White or dark fungal sporulation underneath leaves must cease completely.\n` +
          `4. **Upload Follow-Up Checkpoint:** On Day 7, take a follow-up photo from ${plotName} and upload it to the 'Recovery Tracker' in AnnadataAI to calculate the objective severity reduction delta (ΔS).\n\n` +
          `⏳ *Pre-Harvest Interval (PHI):* Observe the ${treatment ? treatment.withdrawalDays : 7}-day waiting period before picking fruit for market.`;
      }
    } else if (intent === 'prevention_inquiry') {
      if (lang === 'hi' || lang === 'mr') {
        responseText = `🛡️ **${treatment ? treatment.commonName : 'टमाटर फसल'} से बचाव एवं रोकथाम के उपाय:**\n\n` +
          `• **टपक सिंचाई (Drip Irrigation):** कभी भी ऊपर से फव्वारा सिंचाई न करें, क्योंकि पानी की बूंदों से फंगल बीजाणु एक पौधे से दूसरे पौधे में फैलते हैं।\n` +
          `• **निचले पत्तों की छंटाई:** जमीन को छूने वाले निचले 30 सेमी के पत्तों को हटा दें (Pruning) ताकि हवा का संचार बना रहे।\n` +
          `• **मल्चिंग का उपयोग:** जमीन पर सिल्वर-ब्लैक प्लास्टिक मल्च या पुआल बिछाएं ताकि मिट्टी में मौजूद रोगजनक पत्तों पर न उछलें।\n` +
          `• **फसल चक्र:** टमाटर के बाद सोलेनेसी कुल (आलू, बैंगन) की फसल न लगाएं। कम से कम 2 साल मक्का या दलहनी फसलें लगाएं।\n` +
          `• **जैविक सुरक्षा:** मौसम में नमी बढ़ने पर ट्राइकोडर्मा (Trichoderma harzianum @ 5g/L) का एहतियाती छिड़काव करें।`;
      } else {
        responseText = `🛡️ **Prevention & Cultural Control for ${treatment ? treatment.commonName : 'Tomato Crops'}:**\n\n` +
          `• **Drip Irrigation Only:** Avoid overhead sprinkler watering; splashing water droplets disseminate fungal and bacterial spores rapidly.\n` +
          `• **Lower Leaf Pruning:** Prune the lower 30cm of senescent foliage touching the soil to eliminate soil-contact pathways and improve canopy aeration.\n` +
          `• **Soil Mulching:** Apply silver-black reflective plastic mulch or clean paddy straw to halt rain-splash inoculum transmission.\n` +
          `• **Crop Rotation:** Rotate fields with non-solanaceous crops (maize, pulses, or cereals) for 2 to 3 seasons.\n` +
          `• **Preventive Bioprotection:** Spray Trichoderma harzianum @ 5g/L during early vegetative stages when overcast weather persists.`;
      }
    } else if (intent === 'dosage_inquiry' || intent === 'treatment_inquiry') {
      if (treatment) {
        if (lang === 'hi' || lang === 'mr') {
          responseText = `💊 **${treatment.commonName} के लिए ICAR प्रमाणित उपचार एवं सही मात्रा:**\n\n` +
            `🍃 **जैविक / प्राकृतिक उपचार:**\n` +
            `• फॉर्मूलेशन: ${treatment.organicRemedy.formulation}\n` +
            `• मात्रा (Dosage): **${treatment.organicRemedy.dosage}**\n` +
            `• तरीका: सुबह के समय पत्तों के दोनों तरफ पूरी तरह तर करते हुए छिड़काव करें।\n\n` +
            `🧪 **रासायनिक उपचार (रोग बढ़ने की स्थिति में):**\n` +
            `• दवा का नाम: **${treatment.chemicalRemedy.chemicalName}**\n` +
            `• मात्रा (Dosage): **${treatment.chemicalRemedy.dosage}**\n` +
            `• ब्रांड नाम: ${(treatment.chemicalRemedy.brandNames || []).join(', ')}\n` +
            `• छिड़काव अंतराल: हर ${treatment.chemicalRemedy.sprayIntervalDays} दिनों में (अधिकतम ${treatment.chemicalRemedy.maxApplications} बार)।\n\n` +
            `⏳ **प्रतीक्षा अवधि (PHI):** दवा छिड़कने के बाद **${treatment.withdrawalDays} दिन** तक फल न तोड़ें।\n` +
            `⚠️ *सुरक्षा निर्देश:* छिड़काव के समय दस्ताने और मास्क पहनें। तेज धूप में छिड़काव न करें।`;
        } else {
          responseText = `💊 **ICAR Verified Treatments & Exact Dosages for ${treatment.commonName}:**\n\n` +
            `🍃 **Organic & Biological Control:**\n` +
            `• Formulation: ${treatment.organicRemedy.formulation}\n` +
            `• Dosage: **${treatment.organicRemedy.dosage}**\n` +
            `• Application: Foliar spray ensuring complete coverage of leaf undersides.\n\n` +
            `🧪 **Chemical Fungicide Control:**\n` +
            `• Active Chemical: **${treatment.chemicalRemedy.chemicalName}**\n` +
            `• Dilution Dosage: **${treatment.chemicalRemedy.dosage}**\n` +
            `• Commercial Brands: ${(treatment.chemicalRemedy.brandNames || []).join(', ')}\n` +
            `• Spray Interval: Every ${treatment.chemicalRemedy.sprayIntervalDays} days (Max ${treatment.chemicalRemedy.maxApplications} applications).\n\n` +
            `⏳ **Pre-Harvest Interval (PHI):** Maintain a **${treatment.withdrawalDays}-day waiting period** before harvest.\n` +
            `⚠️ *Safety Precaution:* Wear protective mask and gloves. Never spray during peak noon heat (>35°C).`;
        }
      } else {
        responseText = lang === 'hi' || lang === 'mr'
          ? `इस रोग के लिए विशिष्ट रासायनिक नुस्खा प्रणाली में उपलब्ध नहीं है। कृपया अन्नदाता एआई के 'विशेषज्ञ समीक्षा' विकल्प का उपयोग करें या नजदीकी कृषि केंद्र से संपर्क करें।`
          : `Specific dosage instructions are not verified for this query. Please request human agronomist review in the AnnadataAI portal to avoid crop toxicity.`;
      }
    } else if (intent === 'symptom_inquiry') {
      if (lang === 'hi' || lang === 'mr') {
        responseText = `🔍 **टमाटर के पत्तों पर पीले धब्बे या सूखने के संभावित कारण:**\n\n` +
          `1. **अगेती झुलसा (Early Blight):** यदि पत्तों पर गोल-गोल छल्लेदार (Target-board) भूरे-काले धब्बे हैं और उनके चारों ओर पीला घेरा है, तो यह अर्ली ब्लाइट फंगस हो सकता है।\n` +
          `2. **जीवाणु धब्बा (Bacterial Spot):** यदि धब्बे छोटे (1-3 मिमी), गहरे काले और पानी से भीगे हुए दिखते हैं, तो यह बैक्टीरियल इन्फेक्शन है।\n` +
          `3. **पछेती झुलसा (Late Blight):** यदि पत्ते तेजी से गीले होकर काले पड़ रहे हैं और पत्तियों के नीचे सफेद फफूंद दिख रही है, तो यह गंभीर पछेती झुलसा है।\n\n` +
          `📸 **सुझाव:** सही पुष्टि के लिए अभी अपने फोन से प्रभावित पत्ते का एक साफ फोटो लें और AnnadataAI के **'स्कैन क्रॉप'** पेज पर अपलोड करें।`;
      } else {
        responseText = `🔍 **Common Causes of Yellow Spots & Drying on Tomato Leaves:**\n\n` +
          `1. **Early Blight (Alternaria solani):** Characterized by concentric target-like dark rings starting on older lower foliage, surrounded by a distinct yellow chlorotic halo.\n` +
          `2. **Bacterial Leaf Spot (Xanthomonas spp.):** Small (1-3mm) dark brown water-soaked lesions that cause leaves to scorch and drop prematurely.\n` +
          `3. **Late Blight (Phytophthora infestans):** Rapidly expanding greenish-black water-soaked patches with white cottony sporulation on the underside during humid weather.\n\n` +
          `📸 **Action Recommended:** For an exact scientific diagnosis, take a sharp, close-up photograph of the leaf in daylight and submit it on the **'Scan Crop'** page. AnnadataAI will diagnose the pathogen with 93.8% accuracy and quantify infected leaf area.`;
      }
    } else if (intent === 'weather_inquiry') {
      if (activeAlert) {
        if (lang === 'hi' || lang === 'mr') {
          responseText = `🌦 **${activeAlert.district} जिले के लिए मौसम एवं फफूंद जोखिम चेतावनी:**\n\n` +
            `• तापमान: ${activeAlert.temperature}°C | सापेक्ष आर्द्रता: ${activeAlert.humidity}%\n` +
            `• फंगल संक्रमण जोखिम स्तर: **${activeAlert.fungalRiskLevel.toUpperCase()}**\n\n` +
            `📢 **सलाह:** ${activeAlert.alertMessage}\n\n` +
            `🚜 **कार्य योजना:** ${activeAlert.actionableAdvice}`;
        } else {
          responseText = `🌦 **Agrometeorological Disease Warning for ${activeAlert.district}:**\n\n` +
            `• Ambient Temperature: ${activeAlert.temperature}°C | Relative Humidity: ${activeAlert.humidity}%\n` +
            `• Fungal Sporulation Risk: **${activeAlert.fungalRiskLevel.toUpperCase()}**\n\n` +
            `📢 **Advisory:** ${activeAlert.alertMessage}\n\n` +
            `🚜 **Actionable Step:** ${activeAlert.actionableAdvice}`;
        }
      } else {
        responseText = lang === 'hi' || lang === 'mr'
          ? `🌤 वर्तमान में ${userDistrict} क्षेत्र में मौसम की निगरानी सक्रिय है। आर्द्रता 75% से अधिक होने पर सुबह के समय निचली पत्तियों का नियमित निरीक्षण करें और डैशबोर्ड पर लाइव माइक्रोक्लाइमेट जोखिम देखें।`
          : `🌤 Live microclimate monitoring is active for ${userDistrict}. Keep checking lower foliage in the morning whenever humidity exceeds 75%, and view real-time Wallin Blight alerts on your Farmer Dashboard.`;
      }
    } else if (intent === 'photo_guidance') {
      if (lang === 'hi' || lang === 'mr') {
        responseText = `📸 **साफ और सही फोटो खींचने के 4 सुनहरे नियम:**\n\n` +
          `1. **दूरी:** फोन के कैमरे को प्रभावित पत्ते से 15 से 20 सेमी की दूरी पर रखें।\n` +
          `2. **फोकस:** स्क्रीन पर पत्ते के धब्बे वाले हिस्से को टच करके फोकस शार्प करें।\n` +
          `3. **रोशनी:** सुबह या दोपहर बाद की प्राकृतिक धूप में फोटो लें। तेज फ्लैश या गहरे साये से बचें।\n` +
          `4. **एक पत्ता:** फ्रेम में केवल एक मुख्य रोगग्रस्त पत्ता रखें ताकि एआई मॉडल बारीकी से जांच सके।`;
      } else {
        responseText = `📸 **4 Golden Rules for Quality Leaf Photography:**\n\n` +
          `1. **Distance:** Hold your phone camera 15 to 25 cm from the affected foliage.\n` +
          `2. **Sharp Focus:** Tap on the screen directly over the lesion area to lock optical focus.\n` +
          `3. **Natural Daylight:** Capture during early morning or late afternoon daylight; avoid camera flash or dark shadows.\n` +
          `4. **Single Leaf Focus:** Keep a single affected leaf centered against a neutral background.`;
      }
    } else {
      if (lang === 'hi' || lang === 'mr') {
        responseText = `मैं आपकी मदद के लिए तैयार हूँ! टमाटर की खेती और फसल सुरक्षा के लिए आप मुझसे पूछ सकते हैं:\n` +
          `1. **पत्ते का फोटो अपलोड करें** ताकि एआई तुरंत रोग की पहचान कर सके।\n` +
          `2. **दवा की मात्रा, खाद शेड्यूल (NPK), या कीट नियंत्रण** (सफेद मक्खी/इल्ली) के बारे में पूछें।\n` +
          `3. **उन्नत किस्में (Arka Rakshak)** या **सरकारी योजनाएं (PM-KISAN / फसल बीमा)** जानें।\n\nकृपया अपना प्रश्न थोड़ा विस्तार से लिखें या बोलें!`;
      } else {
        responseText = `I understand your question regarding crop health. You can ask me about:\n` +
          `1. **Disease Symptoms & ICAR Treatments** (Early Blight, Late Blight, Bacterial Spot, Leaf Curl, Wilt)\n` +
          `2. **Pest Management** (Whitefly, Fruit Borer, Thrips, Leaf Miner)\n` +
          `3. **NPK Fertigation Schedule, High-Yield Varieties (Arka Rakshak), or Govt Schemes (PM-KISAN, PMFBY)**\n\nWould you like details on any of these topics?`;
      }
    }

    const speakableText = this.generateSpeakableText(responseText);

    return {
      success: true,
      query: text,
      language: lang,
      intent,
      reply: responseText,
      speakableText,
      referencedContext
    };
  }
}

module.exports = new ConversationEngine();
