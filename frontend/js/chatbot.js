/**
 * AnnadataAI - Voice Assistant & Regional Language Chatbot Client
 * Integrates Web Speech Recognition (Voice In) & Speech Synthesis (Voice Out)
 * Supported Languages: Hindi (hi-IN), English (en-IN), Marathi (mr-IN)
 */

class AnnadataVoiceAssistant {
  constructor() {
    this.currentLanguage = 'hi'; // Default Hindi for Indian farmer accessibility
    this.speechLangCode = 'hi-IN';
    this.isListening = false;
    this.isSpeaking = false;
    this.autoSpeak = false;

    this.recognition = null;
    this.synth = window.speechSynthesis || null;
    this.activeUtterance = null;
    this.activeTargetInputId = 'chat-input';
    this.activeSubmitCallback = null;

    this.initSpeechRecognition();
  }

  /**
   * Initializes Web Speech Recognition provider
   */
  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      this.hasSpeechRecSupport = false;
      return;
    }

    this.hasSpeechRecSupport = true;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.lang = this.speechLangCode;

    this.recognition.onstart = () => {
      this.isListening = true;
      this.updateMicUI(true);
    };

    this.recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const input = document.getElementById(this.activeTargetInputId);
      if (input) {
        input.value = finalTranscript || interimTranscript;
      }
    };

    this.recognition.onerror = (event) => {
      console.warn('[VOICE ASSISTANT] Recognition error:', event.error);
      this.isListening = false;
      this.updateMicUI(false);

      if (typeof ui !== 'undefined') {
        if (event.error === 'not-allowed') {
          ui.showToast('Microphone access denied. Please allow microphone permission.', 'warning');
        } else if (event.error === 'no-speech') {
          ui.showToast('No speech detected. Please speak closer to your microphone.', 'info');
        } else {
          ui.showToast(`Voice input notice: ${event.error}`, 'info');
        }
      }
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.updateMicUI(false);
      const input = document.getElementById(this.activeTargetInputId);
      if (input && input.value.trim().length > 0) {
        if (typeof this.activeSubmitCallback === 'function') {
          this.activeSubmitCallback();
        } else if (typeof window.handleChatSubmit === 'function') {
          window.handleChatSubmit(new Event('submit'));
        }
      }
    };
  }

  /**
   * Toggle Voice Recording (Microphone) for main page or floating widget
   */
  toggleListening(targetInputId = 'chat-input', submitCallback = null) {
    if (!this.hasSpeechRecSupport) {
      if (typeof ui !== 'undefined') {
        ui.showToast('Voice input is not supported on this browser. Please type your question.', 'warning');
      }
      return;
    }

    this.activeTargetInputId = targetInputId;
    this.activeSubmitCallback = submitCallback;

    if (this.isListening) {
      this.recognition.stop();
      this.isListening = false;
      this.updateMicUI(false);
    } else {
      this.stopSpeaking();
      this.recognition.lang = this.speechLangCode;
      try {
        this.recognition.start();
      } catch (e) {
        console.warn('Recognition start exception:', e);
      }
    }
  }

  updateMicUI(listening) {
    const micBtn = document.getElementById('mic-btn');
    const cwMicBtn = document.getElementById('cw-mic-btn');
    const micStatus = document.getElementById('mic-status');

    [micBtn, cwMicBtn].forEach(btn => {
      if (!btn) return;
      if (listening) {
        btn.classList.add('mic-active');
        btn.style.background = '#dc2626';
        btn.style.color = '#ffffff';
        btn.innerHTML = '🔴';
      } else {
        btn.classList.remove('mic-active');
        btn.style.background = 'var(--bg-surface)';
        btn.style.color = 'var(--primary)';
        btn.innerHTML = '🎤';
      }
    });

    if (micStatus) {
      if (listening) {
        micStatus.textContent =
          this.currentLanguage === 'hi'
            ? 'बोलिए, मैं सुन रहा हूँ... (Listening)'
            : this.currentLanguage === 'mr'
              ? 'बोला, मी ऐकत आहे... (Listening)'
              : 'Listening... Speak now';
        micStatus.style.display = 'block';
      } else {
        micStatus.style.display = 'none';
      }
    }
  }

  toggleAutoSpeak() {
    this.autoSpeak = !this.autoSpeak;
    const btn = document.getElementById('auto-speak-btn');
    const cwBtn = document.getElementById('cw-auto-speak');
    [btn, cwBtn].forEach(el => {
      if (!el) return;
      el.className = this.autoSpeak ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
      el.textContent = this.autoSpeak ? '🔊 Auto-Speak: ON' : '🔇 Auto-Speak: OFF';
    });
  }

  /**
   * Text-to-Speech (Voice Output)
   */
  speak(text, langCode = null) {
    if (!this.synth) {
      if (typeof ui !== 'undefined') {
        ui.showToast('Text-to-speech audio is not supported in this browser.', 'warning');
      }
      return;
    }

    this.stopSpeaking();

    const cleanText = String(text || '')
      .replace(/[*_#`~]/g, '')
      .replace(/•/g, ', ')
      .replace(/\n+/g, '. ')
      .trim();

    if (!cleanText) return;

    const targetLang = langCode || this.speechLangCode;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = targetLang;
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    const voices = this.synth.getVoices();
    const matchedVoice = voices.find(v => v.lang.startsWith(targetLang.split('-')[0]));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      this.isSpeaking = true;
      this.updateSpeakerButtons(true);
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.updateSpeakerButtons(false);
    };

    utterance.onerror = (e) => {
      console.warn('[VOICE ASSISTANT] Speech synthesis error:', e);
      this.isSpeaking = false;
      this.updateSpeakerButtons(false);
    };

    this.activeUtterance = utterance;
    this.synth.speak(utterance);
  }

  stopSpeaking() {
    if (this.synth && this.synth.speaking) {
      this.synth.cancel();
      this.isSpeaking = false;
      this.updateSpeakerButtons(false);
    }
  }

  updateSpeakerButtons(speaking) {
    const stopControls = document.querySelectorAll('.tts-stop-btn');
    stopControls.forEach(b => {
      b.style.display = speaking ? 'inline-flex' : 'none';
    });
  }

  /**
   * Switch Active Language ('hi' | 'en' | 'mr')
   */
  setLanguage(lang) {
    this.currentLanguage = lang;
    if (lang === 'hi') {
      this.speechLangCode = 'hi-IN';
    } else if (lang === 'mr') {
      this.speechLangCode = 'mr-IN';
    } else {
      this.speechLangCode = 'en-IN';
    }

    if (this.recognition) {
      this.recognition.lang = this.speechLangCode;
    }

    this.stopSpeaking();
    this.updateLanguageUI();
  }

  updateLanguageUI() {
    const lang = this.currentLanguage;

    // Update Main Chatbot Page Language Buttons
    const btnEn = document.getElementById('lang-btn-en');
    const btnHi = document.getElementById('lang-btn-hi');
    const btnMr = document.getElementById('lang-btn-mr');
    if (btnEn && btnHi) {
      btnEn.className = lang === 'en' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
      btnHi.className = lang === 'hi' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
      if (btnMr) btnMr.className = lang === 'mr' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
    }

    // Update Input Placeholder
    const input = document.getElementById('chat-input');
    if (input) {
      input.placeholder =
        lang === 'hi'
          ? 'बीमारी, दवा की मात्रा, खाद (NPK), कीट या सरकारी योजना पूछें... (बोलें या लिखें)'
          : lang === 'mr'
            ? 'रोग, औषधाचे प्रमाण, खत वेळापत्रक किंवा हवामान विचारा... (बोला किंवा टाइप करा)'
            : 'Ask about tomato diseases, dosages, NPK schedule, pests, or govt schemes...';
    }

    // Update Quick Prompt Chips on chatbot.html
    const chipsContainer = document.getElementById('quick-chips-container');
    if (chipsContainer) {
      if (lang === 'hi' || lang === 'mr') {
        chipsContainer.innerHTML = `
          <button class="chip" onclick="window.sendQuickPrompt('अगेती झुलसा से बचाव कैसे करें?')">अगेती झुलसा बचाव 🛡️</button>
          <button class="chip" onclick="window.sendQuickPrompt('मेरे टमाटर के पत्तों पर पीले धब्बे हैं, क्या करें?')">पीले धब्बे लक्षण 🟡</button>
          <button class="chip" onclick="window.sendQuickPrompt('सफेद मक्खी और लीफ कर्ल वायरस का इलाज क्या है?')">सफेद मक्खी / मरोड़िया 🐛</button>
          <button class="chip" onclick="window.sendQuickPrompt('टमाटर के लिए NPK खाद शेड्यूल बताएं')">NPK खाद शेड्यूल 🌿</button>
          <button class="chip" onclick="window.sendQuickPrompt('टमाटर की सबसे अच्छी रोग प्रतिरोधी किस्म कौन सी है?')">उन्नत किस्में (Arka Rakshak) 🌱</button>
          <button class="chip" onclick="window.sendQuickPrompt('पीएम किसान और फसल बीमा योजना की जानकारी दें')">सरकारी योजनाएं 🏛️</button>
          <button class="chip" onclick="window.sendQuickPrompt('इलाज के बाद क्या देखना चाहिए?')">रिकवरी जांच ✅</button>
        `;
      } else {
        chipsContainer.innerHTML = `
          <button class="chip" onclick="window.sendQuickPrompt('How can I prevent Early Blight in tomato?')">Prevent Early Blight 🛡️</button>
          <button class="chip" onclick="window.sendQuickPrompt('My tomato leaves have yellow spots. What should I do?')">Yellow Spots 🟡</button>
          <button class="chip" onclick="window.sendQuickPrompt('How to control whitefly and leaf curl virus?')">Whitefly & Leaf Curl 🐛</button>
          <button class="chip" onclick="window.sendQuickPrompt('Give me the tomato NPK fertilizer schedule')">NPK Fertilizer Schedule 🌿</button>
          <button class="chip" onclick="window.sendQuickPrompt('Which tomato variety gives highest yield and resistance?')">Best Varieties 🌱</button>
          <button class="chip" onclick="window.sendQuickPrompt('Tell me about PM-KISAN and PMFBY schemes')">Govt Schemes 🏛️</button>
          <button class="chip" onclick="window.sendQuickPrompt('What should I check after applying treatment?')">Post-Spray Recovery ✅</button>
        `;
      }
    }
  }
}

const voiceAssistant = new AnnadataVoiceAssistant();
window.voiceAssistant = voiceAssistant;
