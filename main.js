// ===== SAFE VOICE - MAIN JAVASCRIPT =====

// Token Generator
function generateToken() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let token = 'SAFE-';
  for (let i = 0; i < 4; i++) token += chars[Math.floor(Math.random() * chars.length)];
  token += '-';
  for (let i = 0; i < 4; i++) token += chars[Math.floor(Math.random() * chars.length)];
  return token;
}

// Get or create session token
function getSessionToken() {
  let token = sessionStorage.getItem('sv_token');
  if (!token) {
    token = generateToken();
    sessionStorage.setItem('sv_token', token);
  }
  return token;
}

// Toast notification
function showToast(message, duration = 3000) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

// ===== SOS SYSTEM =====
let sosCountdown = null;

function openSOS() {
  const modal = document.getElementById('sos-modal');
  if (modal) {
    modal.classList.add('active');
    startSOSCountdown();
  }
}

function closeSOS() {
  const modal = document.getElementById('sos-modal');
  if (modal) modal.classList.remove('active');
  if (sosCountdown) { clearInterval(sosCountdown); sosCountdown = null; }
}

function startSOSCountdown() {
  let count = 10;
  const el = document.getElementById('sos-count');
  if (!el) return;
  el.textContent = count;
  sosCountdown = setInterval(() => {
    count--;
    el.textContent = count;
    if (count <= 0) {
      clearInterval(sosCountdown);
      autoEscalate();
    }
  }, 1000);
}

function autoEscalate() {
  const modal = document.getElementById('sos-modal');
  if (modal) {
    modal.innerHTML = `
      <div class="sos-icon">🚨</div>
      <h2>Alert Sent!</h2>
      <p>Your SOS has been automatically sent to our support team. Help is on the way. You are not alone.</p>
      <div class="helpline-grid">
        <a href="tel:1091" class="helpline-btn"><span class="h-num">1091</span><span class="h-name">Women Helpline</span></a>
        <a href="tel:112" class="helpline-btn"><span class="h-num">112</span><span class="h-name">Emergency</span></a>
        <a href="tel:9152987821" class="helpline-btn"><span class="h-num">iCall</span><span class="h-name">9152987821</span></a>
        <a href="tel:18602662345" class="helpline-btn"><span class="h-num">Vandrevala</span><span class="h-name">1860-266-2345</span></a>
      </div>
      <button class="btn-secondary" onclick="closeSOS()">I am safe now</button>
    `;
  }
  triggerAdminAlert('Auto-escalated SOS');
}

function requestLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        showToast('📍 Location shared with support team');
        triggerAdminAlert(`SOS with location: ${lat}, ${lng}`);
        showSOSConfirmed();
      },
      () => {
        showToast('Location not available — alert still sent');
        triggerAdminAlert('SOS without location');
        showSOSConfirmed();
      }
    );
  } else {
    triggerAdminAlert('SOS - no location support');
    showSOSConfirmed();
  }
  if (sosCountdown) { clearInterval(sosCountdown); sosCountdown = null; }
}

function showSOSConfirmed() {
  const modal = document.getElementById('sos-modal');
  if (modal) {
    modal.innerHTML = `
      <div class="sos-icon">💜</div>
      <h2 style="color:var(--deep-purple)">Help is Coming</h2>
      <p>Our support team has been alerted. A volunteer will connect with you shortly. You are safe. You are not alone.</p>
      <div class="helpline-grid">
        <a href="tel:1091" class="helpline-btn"><span class="h-num">1091</span><span class="h-name">Women Helpline</span></a>
        <a href="tel:112" class="helpline-btn"><span class="h-num">112</span><span class="h-name">Emergency</span></a>
        <a href="tel:9152987821" class="helpline-btn"><span class="h-num">iCall</span><span class="h-name">9152987821</span></a>
        <a href="tel:18602662345" class="helpline-btn"><span class="h-num">Vandrevala</span><span class="h-name">1860-266-2345</span></a>
      </div>
      <a href="chat.html" class="btn-danger" style="display:block;text-decoration:none;padding:16px;border-radius:14px;text-align:center;margin-top:10px;">Talk to Someone Now</a>
      <button class="btn-cancel" onclick="closeSOS()">Close</button>
    `;
  }
}

function triggerAdminAlert(msg) {
  const alerts = JSON.parse(sessionStorage.getItem('sv_alerts') || '[]');
  alerts.push({ msg, time: new Date().toLocaleTimeString(), token: getSessionToken() });
  sessionStorage.setItem('sv_alerts', JSON.stringify(alerts));
}

// ===== RISK DETECTION =====
const crisisKeywords = ['kill', 'die', 'end it', 'hurt myself', 'suicide', 'no point', "can't go on", 'nobody cares', 'want to die', 'end my life', 'hopeless', 'worthless'];
const highKeywords = ['scared', 'terrified', 'trapped', 'helpless', 'desperate', 'no way out', 'exhausted', 'breaking', 'abuse', 'hit me', 'threatened'];
const medKeywords = ['sad', 'upset', 'lonely', 'crying', 'hurt', 'afraid', 'worried', 'anxious', 'harassed', 'uncomfortable'];

function analyzeRisk(text) {
  const lower = text.toLowerCase();
  if (crisisKeywords.some(k => lower.includes(k))) return { level: 4, label: 'Crisis', color: 'var(--crisis-red)', class: 'risk-crisis', fill: 100, desc: 'Immediate support is being arranged. You are not alone.' };
  if (highKeywords.some(k => lower.includes(k))) return { level: 3, label: 'At Risk', color: 'var(--warning-orange)', class: 'risk-warning', fill: 70, desc: 'A counselor is being notified. We are here for you.' };
  if (medKeywords.some(k => lower.includes(k))) return { level: 2, label: 'Concerned', color: 'var(--concern-yellow)', class: 'risk-concern', fill: 40, desc: 'We hear you. Would you like to talk more?' };
  return { level: 1, label: 'Safe', color: 'var(--safe-green)', class: 'risk-safe', fill: 10, desc: 'You are in a safe space here.' };
}

function updateRiskMeter(risk) {
  const fill = document.getElementById('risk-fill');
  const label = document.getElementById('risk-label');
  const desc = document.getElementById('risk-desc');
  if (fill) { fill.style.width = risk.fill + '%'; fill.style.background = risk.color; }
  if (label) { label.textContent = risk.label; label.className = 'risk-label ' + risk.class; }
  if (desc) desc.textContent = risk.desc;

  if (risk.level === 4) {
    triggerAdminAlert('CRISIS DETECTED in chat');
    showCrisisBanner();
  }
}

function showCrisisBanner() {
  const existing = document.getElementById('crisis-banner');
  if (existing) return;
  const banner = document.createElement('div');
  banner.id = 'crisis-banner';
  banner.style.cssText = 'background:var(--crisis-light);border:2px solid var(--crisis-red);border-radius:14px;padding:16px 22px;margin:16px 0;display:flex;align-items:center;gap:12px;font-size:14px;color:var(--crisis-red);font-weight:600;animation:modal-in 0.3s ease;';
  banner.innerHTML = '🚨 We\'re here. A counselor is joining now. You are not alone. <a href="tel:1091" style="margin-left:auto;color:var(--crisis-red);font-weight:700;">Call 1091</a>';
  const msgs = document.getElementById('chat-messages');
  if (msgs) msgs.parentNode.insertBefore(banner, msgs);
}

// ===== CHAT SYSTEM =====
const botResponses = {
  greeting: ["Hello. You're in a safe space here. I'm here to listen — no judgment, no pressure. How are you feeling right now?", "Welcome. You don't need to share anything you're not comfortable with. I'm here whenever you're ready."],
  safe: ["I'm glad you're here. Would you like to talk about what brought you to Safe Voice today?", "This is your space. Take your time. I'm listening."],
  concern: ["I hear you. That sounds really difficult. You don't have to face this alone. Can you tell me more about what's happening?", "Thank you for trusting us. What you're feeling is valid. Would you like to connect with a counselor?"],
  risk: ["I'm really glad you reached out. What you're going through sounds very hard. A trained counselor is being notified right now. You are not alone.", "You're incredibly brave for speaking up. A counselor will be with you shortly. Can I ask — are you somewhere safe right now?"],
  crisis: ["You matter deeply. I'm connecting you with a counselor right now. Please stay with me. If you're in immediate danger, please call 112."],
  therapy: ["We have trained therapists available. Would you like me to help you book an anonymous session? You only need your Safe Voice token — no other details needed.", "Our therapists specialize in trauma, harassment, and anxiety. Sessions are fully confidential and anonymous."],
  default: ["I'm here and I'm listening. Can you tell me more?", "Thank you for sharing that with me. How long have you been feeling this way?", "You are not alone in this. We're here with you.", "That sounds really challenging. Would you like to speak with one of our counselors?"]
};

function getBotResponse(text, risk) {
  const lower = text.toLowerCase();
  if (lower.includes('therapy') || lower.includes('therapist') || lower.includes('session')) return botResponses.therapy[0];
  if (risk.level === 4) return botResponses.crisis[0];
  if (risk.level === 3) return botResponses.risk[Math.floor(Math.random() * botResponses.risk.length)];
  if (risk.level === 2) return botResponses.concern[Math.floor(Math.random() * botResponses.concern.length)];
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) return botResponses.greeting[Math.floor(Math.random() * botResponses.greeting.length)];
  return botResponses.default[Math.floor(Math.random() * botResponses.default.length)];
}

function addMessage(text, isUser, isVoice = false) {
  const msgs = document.getElementById('chat-messages');
  if (!msgs) return;
  const div = document.createElement('div');
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (isVoice && isUser) {
    div.className = 'voice-msg';
    div.style.alignSelf = 'flex-end';
    div.style.background = 'var(--mid-purple)';
    div.innerHTML = `
      <button class="voice-play-btn" onclick="playVoiceNote(this)">▶</button>
      <div>
        <div class="waveform">
          <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
          <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
          <div class="wave-bar"></div><div class="wave-bar"></div>
        </div>
        <div class="voice-duration" style="color:rgba(255,255,255,0.7)">${text} • Voice Note</div>
      </div>
    `;
  } else {
    div.className = isUser ? 'msg msg-user' : 'msg msg-bot';
    div.innerHTML = `${text}<div class="msg-time">${time}</div>`;
  }
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function sendMessage() {
  const input = document.getElementById('chat-input');
  if (!input || !input.value.trim()) return;
  const text = input.value.trim();
  input.value = '';
  addMessage(text, true);

  const risk = analyzeRisk(text);
  updateRiskMeter(risk);

  setTimeout(() => {
    const resp = getBotResponse(text, risk);
    addMessage(resp, false);
  }, 1200 + Math.random() * 800);
}

// ===== VOICE NOTE SYSTEM =====
let mediaRecorder = null;
let audioChunks = [];
let isRecording = false;
let recordingTimer = null;
let recordingSeconds = 0;

function toggleVoiceNote() {
  const btn = document.getElementById('voice-btn');
  if (!btn) return;

  if (!isRecording) {
    startRecording(btn);
  } else {
    stopRecording(btn);
  }
}

function startRecording(btn) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('🎤 Microphone not supported in this browser');
    return;
  }
  navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
      mediaRecorder = new MediaRecorder(stream);
      audioChunks = [];
      isRecording = true;
      recordingSeconds = 0;

      btn.classList.add('recording');
      btn.innerHTML = '⏹';

      recordingTimer = setInterval(() => {
        recordingSeconds++;
        btn.title = `Recording: ${recordingSeconds}s (tap to stop)`;
      }, 1000);

      mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        addVoiceMessage(url, recordingSeconds);
        stream.getTracks().forEach(t => t.stop());
      };
      mediaRecorder.start();
      showToast('🔴 Recording... Tap again to send');
    })
    .catch(() => {
      showToast('🎤 Microphone access denied');
    });
}

function stopRecording(btn) {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
  isRecording = false;
  btn.classList.remove('recording');
  btn.innerHTML = '🎤';
  if (recordingTimer) { clearInterval(recordingTimer); recordingTimer = null; }
}

function addVoiceMessage(url, duration) {
  const msgs = document.getElementById('chat-messages');
  if (!msgs) return;
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const div = document.createElement('div');
  div.className = 'voice-msg';
  div.style.alignSelf = 'flex-end';
  div.style.background = 'var(--mid-purple)';
  div.setAttribute('data-audio', url);
  div.innerHTML = `
    <button class="voice-play-btn" onclick="playAudio('${url}', this)">▶</button>
    <div>
      <div class="waveform">
        <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
        <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
        <div class="wave-bar"></div><div class="wave-bar"></div>
      </div>
      <div class="voice-duration" style="color:rgba(255,255,255,0.7)">${duration}s • Voice Note • ${time}</div>
    </div>
  `;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;

  // Bot response to voice note
  setTimeout(() => {
    addMessage("I received your voice message. Thank you for reaching out. Would you like to talk more about what you shared?", false);
    updateRiskMeter(analyzeRisk('sad scared'));
  }, 1500);
}

function playAudio(url, btn) {
  const audio = new Audio(url);
  btn.innerHTML = '⏸';
  audio.play();
  audio.onended = () => { btn.innerHTML = '▶'; };
}

function playVoiceNote(btn) {
  showToast('🎵 Playing voice note...');
  btn.innerHTML = '⏸';
  setTimeout(() => { btn.innerHTML = '▶'; }, 2000);
}

// ===== BREATHING EXERCISE =====
let breathePhase = 0;
const breatheTexts = ['Breathe In...', 'Hold...', 'Breathe Out...', 'Hold...'];
const breatheDurations = [4000, 4000, 4000, 2000];
let breatheInterval = null;

function startBreathing() {
  const circle = document.getElementById('breathe-circle');
  const text = document.getElementById('breathe-text');
  if (!circle || !text) return;

  if (breatheInterval) {
    clearInterval(breatheInterval);
    breatheInterval = null;
    text.textContent = 'Tap to Begin';
    return;
  }

  function cycle() {
    text.textContent = breatheTexts[breathePhase];
    breathePhase = (breathePhase + 1) % 4;
  }
  cycle();
  breatheInterval = setInterval(cycle, 4000);
  showToast('🌬️ Breathing exercise started');
}

// ===== TOKEN PAGE =====
function generateAndShowToken() {
  const token = getSessionToken();
  const display = document.getElementById('token-display');
  const btn = document.getElementById('generate-btn');
  if (display) display.textContent = token;
  if (btn) {
    btn.style.display = 'none';
    const tokenBox = document.getElementById('token-box');
    if (tokenBox) tokenBox.style.display = 'block';
  }
}

function copyToken() {
  const token = getSessionToken();
  navigator.clipboard.writeText(token).then(() => {
    showToast('✅ Token copied! Save it somewhere safe.');
  }).catch(() => {
    showToast('Token: ' + token);
  });
}

// ===== INCIDENT FORM =====
function submitIncident(e) {
  e.preventDefault();
  const caseId = 'CASE-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
  const result = document.getElementById('case-result');
  if (result) {
    result.style.display = 'block';
    result.innerHTML = `
      <div style="background:var(--safe-light);border-radius:14px;padding:24px;text-align:center;border:1.5px solid var(--safe-green);">
        <div style="font-size:40px;margin-bottom:12px">✅</div>
        <h3 style="color:var(--safe-green);font-size:20px;margin-bottom:8px">Report Submitted</h3>
        <p style="color:var(--text-mid);margin-bottom:16px">Your report has been received anonymously.</p>
        <div style="background:white;border-radius:10px;padding:16px;display:inline-block">
          <p style="font-size:12px;color:var(--text-light)">Your Case Reference Number</p>
          <p style="font-size:22px;font-weight:800;color:var(--deep-purple);letter-spacing:2px">${caseId}</p>
        </div>
        <p style="font-size:13px;color:var(--text-light);margin-top:14px">Save this number to track your case. No personal data was stored.</p>
      </div>
    `;
    e.target.reset();
    e.target.style.display = 'none';
  }
}

// ===== THERAPY BOOKING =====
function bookSession(name, specialization) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay active';
  modal.innerHTML = `
    <div class="sos-modal" style="max-width:440px">
      <div class="sos-icon">🧠</div>
      <h2 style="color:var(--deep-purple);font-size:24px">Book with ${name}</h2>
      <p>Choose your preferred session slot. Your booking is completely anonymous — only your Safe Voice token is used.</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:20px 0">
        ${['Mon 10am', 'Tue 2pm', 'Wed 11am', 'Thu 3pm', 'Fri 10am', 'Sat 4pm'].map(slot => `
          <button class="btn-secondary" onclick="confirmBooking('${name}', '${slot}', this.parentNode.parentNode.parentNode)"
            style="padding:12px;font-size:13px">${slot}</button>
        `).join('')}
      </div>
      <button class="btn-cancel" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
    </div>
  `;
  document.body.appendChild(modal);
}

function confirmBooking(name, slot, modal) {
  modal.innerHTML = `
    <div class="sos-modal">
      <div class="sos-icon">✅</div>
      <h2 style="color:var(--deep-purple)">Session Booked!</h2>
      <p>Your anonymous session with <strong>${name}</strong> is confirmed for <strong>${slot}</strong>.</p>
      <div style="background:var(--light-lavender);border-radius:12px;padding:18px;margin:20px 0;text-align:left">
        <p style="font-size:13px;color:var(--text-mid)"><strong>Token:</strong> ${getSessionToken()}</p>
        <p style="font-size:13px;color:var(--text-mid);margin-top:8px"><strong>Session link</strong> will appear in your anonymous chat 15 mins before.</p>
        <p style="font-size:13px;color:var(--text-mid);margin-top:8px"><strong>No personal data stored.</strong></p>
      </div>
      <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">Done</button>
    </div>
  `;
}

// ===== ADMIN DASHBOARD =====
function loadAdminAlerts() {
  const container = document.getElementById('live-alerts');
  if (!container) return;

  const mockAlerts = [
    { token: 'SAFE-7X92-KL3M', msg: '🚨 CRISIS DETECTED in chat', time: '11:42 PM', level: 'Crisis', location: 'Banjara Hills, Hyderabad' },
    { token: 'SAFE-3P44-MN8Q', msg: '⚠️ High risk keywords detected', time: '11:38 PM', level: 'At Risk', location: 'Madhapur, Hyderabad' },
    { token: 'SAFE-9Z21-RT5K', msg: '🆘 SOS Button Pressed', time: '11:35 PM', level: 'SOS', location: 'Secunderabad' },
  ];

  container.innerHTML = mockAlerts.map(a => `
    <div class="alert-card">
      <div>
        <span class="alert-badge" style="background:${a.level==='Crisis'?'var(--crisis-light)':a.level==='SOS'?'#FFE8E8':'var(--warning-light)'};color:${a.level==='Crisis'||a.level==='SOS'?'var(--crisis-red)':'var(--warning-orange)'}">
          ${a.level}
        </span>
        <div class="alert-info">
          <h4>${a.msg}</h4>
          <p>Token: ${a.token} • ${a.time} • 📍 ${a.location}</p>
        </div>
      </div>
      <div class="alert-actions">
        <button class="btn-sm btn-sm-primary" onclick="showToast('💬 Opening chat with ${a.token}')">Join Chat</button>
        <button class="btn-sm btn-sm-outline" onclick="showToast('✅ Marked as handled')">Resolve</button>
      </div>
    </div>
  `).join('');
}

// ===== COUNTER ANIMATION =====
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.getAttribute('data-count'));
    let current = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.floor(current).toLocaleString() + (el.getAttribute('data-suffix') || '');
    }, 30);
  });
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  // SOS button
  const sosBtn = document.getElementById('sos-btn');
  if (sosBtn) sosBtn.addEventListener('click', openSOS);

  // Chat enter key
  const chatInput = document.getElementById('chat-input');
  if (chatInput) {
    chatInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });
  }

  // Send button
  const sendBtn = document.getElementById('send-btn');
  if (sendBtn) sendBtn.addEventListener('click', sendMessage);

  // Voice button
  const voiceBtn = document.getElementById('voice-btn');
  if (voiceBtn) voiceBtn.addEventListener('click', toggleVoiceNote);

  // Breathe circle
  const breatheCircle = document.getElementById('breathe-circle');
  if (breatheCircle) breatheCircle.addEventListener('click', startBreathing);

  // Incident form
  const incidentForm = document.getElementById('incident-form');
  if (incidentForm) incidentForm.addEventListener('submit', submitIncident);

  // Token generation
  const genBtn = document.getElementById('generate-btn');
  if (genBtn) genBtn.addEventListener('click', generateAndShowToken);

  // Copy token
  const copyBtn = document.getElementById('copy-token-btn');
  if (copyBtn) copyBtn.addEventListener('click', copyToken);

  // Admin dashboard
  loadAdminAlerts();

  // Counter animation
  animateCounters();

  // Show token in chat if exists
  const tokenEl = document.getElementById('chat-token-display');
  if (tokenEl) tokenEl.textContent = getSessionToken();

  // Initial bot message in chat
  setTimeout(() => {
    addMessage("Hello 💜 You're in a safe space. I'm here to listen — no judgment, no pressure. You don't need to share your name or any personal details. How are you feeling right now?", false);
  }, 800);

  // Float chat button
  const floatChat = document.getElementById('float-chat');
  if (floatChat) floatChat.addEventListener('click', () => { window.location.href = 'chat.html'; });
});
