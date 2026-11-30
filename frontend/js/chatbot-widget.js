/**
 * AnnadataAI - Global Floating Kisan Sahayak Chatbot Widget
 * Automatically mounts on every portal page (except full-page chatbot.html)
 * so farmers and agronomists have instant AI + Voice assistance anywhere.
 */

(function initGlobalChatbotWidget() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // Skip mounting the floating drawer on the dedicated full-page chatbot.html
  if (window.location.pathname.endsWith('chatbot.html')) return;

  const pagePath = window.location.pathname.toLowerCase();

  function getPageQuickPrompts(lang) {
    const isHi = lang === 'hi' || lang === 'mr';
    if (pagePath.includes('upload.html')) {
      return isHi
        ? [
            { label: '📸 सही फोटो कैसे लें?', q: 'साफ और सही पत्ते की फोटो कैसे खींचें?' },
            { label: '🟡 पीले धब्बे कारण', q: 'मेरे टमाटर के पत्तों पर पीले धब्बे हैं, क्या करें?' },
            { label: '🐛 सफेद मक्खी नियंत्रण', q: 'सफेद मक्खी और लीफ कर्ल का इलाज क्या है?' }
          ]
        : [
            { label: '📸 Photo Tips', q: 'How should I capture a good leaf photo?' },
            { label: '🟡 Yellow Spots', q: 'My tomato leaves have yellow spots. What should I do?' },
            { label: '🐛 Whitefly Control', q: 'How to control whitefly and leaf curl virus?' }
          ];
    }

    if (pagePath.includes('treatment.html') || pagePath.includes('disease-details.html')) {
      return isHi
        ? [
            { label: '🧪 कॉपर दवा मात्रा', q: 'कॉपर ऑक्सीक्लोराइड की सही मात्रा क्या है?' },
            { label: '🌿 NPK खाद शेड्यूल', q: 'टमाटर के लिए NPK खाद शेड्यूल बताएं' },
            { label: '🍅 फल सड़न (Calcium)', q: 'फल के नीचे काला धब्बा (Blossom End Rot) क्यों होता है?' }
          ]
        : [
            { label: '🧪 Copper Dosage', q: 'What is the dosage for Copper Oxychloride?' },
            { label: '🌿 NPK Schedule', q: 'Give me the tomato NPK fertilizer schedule' },
            { label: '🍅 Blossom End Rot', q: 'How to fix calcium blossom end rot in tomato?' }
          ];
    }

    return isHi
      ? [
          { label: '🛡️ अगेती झुलसा बचाव', q: 'अगेती झुलसा से बचाव कैसे करें?' },
          { label: '🐛 कीट नियंत्रण', q: 'सफेद मक्खी और फल छेदक इल्ली की दवा बताएं' },
          { label: '🌱 उन्नत किस्में', q: 'टमाटर की सबसे अच्छी किस्म कौन सी है?' },
          { label: '🏛️ सरकारी योजनाएं', q: 'पीएम किसान और फसल बीमा योजना की जानकारी दें' }
        ]
      : [
          { label: '🛡️ Prevent Early Blight', q: 'How can I prevent Early Blight in tomato?' },
          { label: '🐛 Pest Control', q: 'How to control whitefly and fruit borer?' },
          { label: '🌱 Best Varieties', q: 'Which tomato variety is best for yield and resistance?' },
          { label: '🏛️ Govt Schemes', q: 'Tell me about PM-KISAN and PMFBY schemes' }
        ];
  }

  function offlineFallbackReply(query, lang) {
    const q = query.toLowerCase();
    const isHi = lang === 'hi' || lang === 'mr';
    if (q.includes('scheme') || q.includes('pm-kisan') || q.includes('योजना') || q.includes('बीमा')) {
      return isHi
        ? '🏛️ **प्रमुख योजनाएं:** PM-KISAN (₹6,000/वर्ष), PM फसल बीमा योजना (PMFBY), पीएम सिंचाई योजना (45–55% ड्रिप सब्सिडी) और किसान कॉल सेंटर: **1800-180-1551**।'
        : '🏛️ **Key Govt Schemes:** PM-KISAN (₹6,000/yr), PMFBY Crop Insurance, PMKSY Drip Subsidy (45–55%), and 24x7 Kisan Call Centre: **1800-180-1551**.';
    }
    if (q.includes('variety') || q.includes('किस्म') || q.includes('arka')) {
      return isHi
        ? '🌱 **उन्नत टमाटर किस्में:** **Arka Rakshak** और **Arka Samrat** (ICAR-IIHR — लीफ कर्ल, उकठा व झुलसा प्रतिरोधी, 30–35 टन/एकड़), **Abhinav**, और **Pusa Ruby**।'
        : '🌱 **Top Tomato Varieties:** **Arka Rakshak** & **Arka Samrat** (ICAR-IIHR triple-resistant, 30–35 t/acre), **Abhinav**, and **Kashi Vishesh**.';
    }
    if (q.includes('fertilizer') || q.includes('npk') || q.includes('खाद') || q.includes('calcium')) {
      return isHi
        ? '🌿 **खाद शेड्यूल:** रोपाई पर गोबर खाद + DAP, 15–30 दिन पर **NPK 19:19:19**, फूल आने पर **12:61:00 + बोरोन (1g/L)**, और फल बनते समय **13:00:45 + कैल्शियम नाइट्रेट (4kg/एकड़)**।'
        : '🌿 **NPK Schedule:** Basal FYM + DAP; Vegetative **19:19:19**; Flowering **12:61:00 + Boron (1g/L)**; Fruit sizing **13:00:45 + Calcium Nitrate** separately.';
    }
    return isHi
      ? '🌱 **अन्नदाता किसान सहायक:** सटीक जांच के लिए **Scan Leaf** पेज पर पत्ते का फोटो अपलोड करें। आप मुझसे झुलसा रोग, सफेद मक्खी, खाद (NPK), किस्में या सरकारी योजनाओं के बारे में पूछ सकते हैं।'
      : '🌱 **AnnadataAI Assistant:** Upload a leaf photo on **Scan Leaf** for 93.8% accurate AI diagnosis, or ask me about blight treatments, whitefly/borer control, NPK schedule, varieties, or govt schemes.';
  }

  function renderWidget() {
    if (document.getElementById('cw-fab')) return;

    const fab = document.createElement('button');
    fab.id = 'cw-fab';
    fab.className = 'chatbot-fab';
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Open Kisan Sahayak AI Chatbot');
    fab.innerHTML = `
      <span class="chatbot-fab-pulse"></span>
      <span>🤖</span>
      <span>Kisan Sahayak AI</span>
    `;

    const drawer = document.createElement('div');
    drawer.id = 'cw-drawer';
    drawer.className = 'chatbot-drawer';
    drawer.innerHTML = `
      <div class="chatbot-drawer-header">
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <div style="width: 34px; height: 34px; border-radius: 50%; background: rgba(255,255,255,0.18); display: flex; align-items: center; justify-content: center; font-size: 1.15rem;">🌱</div>
          <div>
            <div style="font-weight: 700; font-size: 0.96rem; line-height: 1.2;">Kisan Sahayak AI</div>
            <div style="font-size: 0.72rem; opacity: 0.88;">ICAR Agronomy • Voice & Multilingual</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 0.35rem;">
          <a href="chatbot.html" title="Open Full Screen Chat" style="color: #fff; text-decoration: none; background: rgba(255,255,255,0.16); border-radius: 6px; padding: 0.25rem 0.5rem; font-size: 0.75rem; font-weight: 600;">⤢ Full</a>
          <button type="button" id="cw-close-btn" style="background: none; border: none; color: #fff; font-size: 1.4rem; cursor: pointer; line-height: 1; padding: 0 0.25rem;">&times;</button>
        </div>
      </div>

      <div class="chatbot-drawer-toolbar">
        <div style="display: flex; gap: 0.25rem;">
          <button type="button" id="cw-lang-hi" class="btn btn-primary btn-sm" style="padding: 0.2rem 0.55rem; min-height: 28px; font-size: 0.75rem;">हिंदी</button>
          <button type="button" id="cw-lang-en" class="btn btn-outline btn-sm" style="padding: 0.2rem 0.55rem; min-height: 28px; font-size: 0.75rem;">English</button>
          <button type="button" id="cw-lang-mr" class="btn btn-outline btn-sm" style="padding: 0.2rem 0.55rem; min-height: 28px; font-size: 0.75rem;">मराठी</button>
        </div>
        <button type="button" id="cw-auto-speak" class="btn btn-outline btn-sm" style="padding: 0.2rem 0.55rem; min-height: 28px; font-size: 0.73rem;">🔇 Auto-Speak: OFF</button>
      </div>

      <div id="cw-stream" class="chatbot-drawer-stream">
        <div class="cw-msg bot">
          <div class="cw-bubble" id="cw-welcome-bubble">
            <strong>नमस्ते किसान भाई! 🙏</strong><br>
            मैं आपका <strong>Kisan Sahayak AI</strong> हूँ। टमाटर के रोग, दवा की मात्रा, कीट नियंत्रण, खाद (NPK), उन्नत किस्में या सरकारी योजनाओं के बारे में पूछें।
          </div>
        </div>
      </div>

      <div id="cw-chips" class="cw-chips"></div>

      <form id="cw-form" class="cw-input-bar">
        <button type="button" id="cw-mic-btn" class="mic-button" style="width: 38px; height: 38px; font-size: 1.05rem;" title="Speak / बोलकर पूछें">🎤</button>
        <input type="text" id="cw-input" class="form-control" style="min-height: 38px; padding: 0.45rem 0.85rem; border-radius: 999px; font-size: 0.88rem;" placeholder="बोलें या सवाल लिखें..." required>
        <button type="submit" id="cw-send-btn" class="btn btn-primary btn-sm" style="min-height: 38px; border-radius: 999px; padding: 0 0.9rem;">➤</button>
      </form>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(drawer);

    let currentLang = (typeof voiceAssistant !== 'undefined' && voiceAssistant.currentLanguage) || 'hi';

    function refreshChips() {
      const chipsEl = document.getElementById('cw-chips');
      const prompts = getPageQuickPrompts(currentLang);
      chipsEl.innerHTML = prompts
        .map(p => `<button type="button" class="cw-chip" data-q="${ui.escapeHtml(p.q)}">${p.label}</button>`)
        .join('');
      chipsEl.querySelectorAll('.cw-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          document.getElementById('cw-input').value = btn.getAttribute('data-q');
          submitWidgetMessage();
        });
      });
    }

    function setWidgetLanguage(lang) {
      currentLang = lang;
      if (typeof voiceAssistant !== 'undefined') {
        voiceAssistant.setLanguage(lang);
      }
      document.getElementById('cw-lang-hi').className = lang === 'hi' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
      document.getElementById('cw-lang-en').className = lang === 'en' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
      document.getElementById('cw-lang-mr').className = lang === 'mr' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
      document.getElementById('cw-input').placeholder =
        lang === 'hi'
          ? 'सवाल लिखें या माइक दबाएं...'
          : lang === 'mr'
            ? 'प्रश्न टाइप करा किंवा माइक वापरा...'
            : 'Type a question or tap mic...';
      refreshChips();
    }

    function appendWidgetMsg(text, isUser, speakable) {
      const stream = document.getElementById('cw-stream');
      const wrap = document.createElement('div');
      wrap.className = `cw-msg ${isUser ? 'user' : 'bot'}`;

      if (isUser) {
        wrap.innerHTML = `<div class="cw-bubble">${ui.escapeHtml(text)}</div>`;
      } else {
        const formatted = typeof ui !== 'undefined' && ui.formatChatMarkdown ? ui.formatChatMarkdown(text) : ui.escapeHtml(text);
        const speakBtnId = 'cw-spk-' + Date.now() + Math.random().toString(36).slice(2, 6);
        wrap.innerHTML = `
          <div class="cw-bubble">${formatted}</div>
          <button type="button" id="${speakBtnId}" class="voice-btn" style="font-size: 0.72rem; padding: 0.15rem 0.5rem;">🔊 Listen</button>
        `;
        setTimeout(() => {
          const btn = document.getElementById(speakBtnId);
          if (btn && typeof voiceAssistant !== 'undefined') {
            btn.addEventListener('click', () => voiceAssistant.speak(speakable || text));
          }
        }, 0);
      }

      stream.appendChild(wrap);
      stream.scrollTop = stream.scrollHeight;
    }

    function showTyping() {
      const stream = document.getElementById('cw-stream');
      const node = document.createElement('div');
      node.id = 'cw-typing-indicator';
      node.className = 'cw-msg bot';
      node.innerHTML = `<div class="cw-typing"><span></span><span></span><span></span></div>`;
      stream.appendChild(node);
      stream.scrollTop = stream.scrollHeight;
    }

    function hideTyping() {
      const node = document.getElementById('cw-typing-indicator');
      if (node) node.remove();
    }

    async function submitWidgetMessage(e) {
      if (e && e.preventDefault) e.preventDefault();
      const input = document.getElementById('cw-input');
      const text = input.value.trim();
      if (!text) return;

      input.value = '';
      appendWidgetMsg(text, true);
      showTyping();

      const user = typeof api !== 'undefined' ? api.getUser() : null;
      const district = (user && user.district) || 'Nashik';

      try {
        let replyText = '';
        let speakable = '';

        if (typeof api !== 'undefined') {
          const res = await api.post('/api/chatbot/message', {
            message: text,
            language: currentLang,
            district
          });
          replyText = res.reply;
          speakable = res.speakableText || res.reply;
        } else {
          replyText = offlineFallbackReply(text, currentLang);
          speakable = replyText;
        }

        hideTyping();
        appendWidgetMsg(replyText, false, speakable);

        if (typeof voiceAssistant !== 'undefined' && voiceAssistant.autoSpeak) {
          voiceAssistant.speak(speakable);
        }
      } catch (err) {
        hideTyping();
        const fallback = offlineFallbackReply(text, currentLang);
        appendWidgetMsg(fallback, false, fallback);
      }
    }

    fab.addEventListener('click', () => {
      drawer.classList.toggle('open');
      if (drawer.classList.contains('open')) {
        document.getElementById('cw-input').focus();
      }
    });

    document.getElementById('cw-close-btn').addEventListener('click', () => {
      drawer.classList.remove('open');
    });

    document.getElementById('cw-lang-hi').addEventListener('click', () => setWidgetLanguage('hi'));
    document.getElementById('cw-lang-en').addEventListener('click', () => setWidgetLanguage('en'));
    document.getElementById('cw-lang-mr').addEventListener('click', () => setWidgetLanguage('mr'));

    document.getElementById('cw-auto-speak').addEventListener('click', () => {
      if (typeof voiceAssistant !== 'undefined') {
        voiceAssistant.toggleAutoSpeak();
      }
    });

    document.getElementById('cw-mic-btn').addEventListener('click', () => {
      if (typeof voiceAssistant !== 'undefined') {
        voiceAssistant.toggleListening('cw-input', submitWidgetMessage);
      }
    });

    document.getElementById('cw-form').addEventListener('submit', submitWidgetMessage);

    refreshChips();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderWidget);
  } else {
    renderWidget();
  }
})();
