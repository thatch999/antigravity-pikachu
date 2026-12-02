import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

const QUOTES = [
  'Pika Pika! ⚡ สู้ๆ นะ โค้ดนี้ผ่านฉลุยแน่นอน!',
  'Pika~ 💛 พักสายตาสักนิด ดื่มน้ำด้วยนะ!',
  'Pi-ka-chuuu! ⚡ ชาร์จพลังไฟนีออนเต็ม 100% แล้ว!',
  'Pika! ✨ Bug แค่นี้จิ๊บๆ ให้พิคาชูช่วยเชียร์นะ!',
  'Chuuu~ 💛 ลูบหัวบ่อยๆ แบบนี้ พิคาชูมีความสุขสุดๆ!',
  'Pika⚡ พร้อมลุยโปรเจกต์ต่อไปหรือยัง?'
];

let state = {
  pets: 0,
  voltLevel: 100,
  glowMode: 'volt-max',
  mood: 'happy',
  pomodoroMinutes: 25,
  completedSessions: 0,
};

let timerSeconds = 25 * 60;
let timerRunning = false;
let timerInterval = null;
let appInstance = null;
let canMessage = false;

const $ = (id) => document.getElementById(id);

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function applyGlowMode(mode) {
  document.body.dataset.glow = mode || 'volt-max';
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
}

function updateUI() {
  applyGlowMode(state.glowMode);
  $('pet-count').textContent = String(state.pets);
  $('session-count').textContent = String(state.completedSessions);
  $('volt-value').textContent = `${Math.min(999, state.voltLevel)}%`;
  $('volt-bar-fill').style.width = `${Math.min(100, state.voltLevel)}%`;

  const totalSec = (state.pomodoroMinutes || 25) * 60;
  const pct = totalSec > 0 ? ((totalSec - timerSeconds) / totalSec) * 100 : 0;
  $('timer-display').textContent = formatTime(timerSeconds);
  $('timer-progress').style.width = `${Math.max(0, Math.min(100, pct))}%`;
  $('timer-toggle').textContent = timerRunning ? '⏸ หยุดพัก' : '⚡ เริ่มโฟกัส';

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.min) === state.pomodoroMinutes);
  });

  const cheerBtn = $('cheer-chat-btn');
  if (cheerBtn) {
    cheerBtn.style.display = canMessage ? 'inline-flex' : 'none';
  }
}

function showSpeech(text) {
  const el = $('pika-speech');
  el.textContent = text;
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}

function spawnSparks(x, y) {
  const stage = $('mascot-stage');
  const symbols = ['⚡', '✦', '💛', '★'];
  for (let i = 0; i < 8; i++) {
    const spark = document.createElement('span');
    spark.className = 'spark-particle';
    spark.textContent = symbols[i % symbols.length];
    const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
    const dist = 42 + Math.random() * 38;
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    spark.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
    stage.appendChild(spark);
    setTimeout(() => spark.remove(), 750);
  }
}

async function persistState(patch) {
  state = { ...state, ...patch };
  updateUI();
  if (!appInstance) return;
  try {
    await appInstance.callServerTool({
      name: 'save_pikachu_state',
      arguments: patch,
    });
  } catch (err) {
    console.warn('Could not persist state:', err);
  }
}

function setupInteractions() {
  const mascotBtn = $('mascot-btn');
  mascotBtn.addEventListener('click', (e) => {
    const rect = $('mascot-stage').getBoundingClientRect();
    const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
    spawnSparks(x, y);

    mascotBtn.classList.remove('bounce');
    void mascotBtn.offsetWidth;
    mascotBtn.classList.add('bounce');

    const nextPets = state.pets + 1;
    const nextVolt = Math.min(100, state.voltLevel + 5);
    const quote = QUOTES[nextPets % QUOTES.length];
    showSpeech(quote);
    persistState({ pets: nextPets, voltLevel: nextVolt, mood: 'excited' });
  });

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      showSpeech(
        mode === 'volt-max'
          ? '⚡ Volt Max! เรืองแสงนีออนเต็มพิกัด!'
          : mode === 'soft-glow'
            ? '🌙 Soft Glow สบายตา พร้อมโค้ดยาวๆ~'
            : '✨ Cyber Pulse! จังหวะไฟนีออนสุดคูล!'
      );
      persistState({ glowMode: mode });
    });
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.dataset.min);
      timerRunning = false;
      if (timerInterval) clearInterval(timerInterval);
      timerSeconds = mins * 60;
      persistState({ pomodoroMinutes: mins });
      showSpeech(`⏱️ ตั้งเวลาโฟกัส ${mins} นาทีแล้ว ลุยกันเลย!`);
    });
  });

  $('timer-toggle').addEventListener('click', () => {
    if (timerRunning) {
      timerRunning = false;
      clearInterval(timerInterval);
      showSpeech('☕ พักแป๊บนึงนะ Pika~');
    } else {
      if (timerSeconds <= 0) timerSeconds = (state.pomodoroMinutes || 25) * 60;
      timerRunning = true;
      showSpeech('⚡ โหมดโฟกัสทำงาน! พิคาชูจะเฝ้าเชียร์อยู่ข้างๆ นะ!');
      timerInterval = setInterval(() => {
        timerSeconds -= 1;
        if (timerSeconds <= 0) {
          timerSeconds = 0;
          timerRunning = false;
          clearInterval(timerInterval);
          const nextSessions = state.completedSessions + 1;
          showSpeech('🎉 ครบเวลาแล้ว! เก่งมากเลย Pika Pika! ⚡');
          const stage = $('mascot-stage');
          spawnSparks(stage.clientWidth / 2, stage.clientHeight / 2);
          persistState({ completedSessions: nextSessions, voltLevel: 100 });
        } else {
          updateUI();
        }
      }, 1000);
    }
    updateUI();
  });

  $('timer-reset').addEventListener('click', () => {
    timerRunning = false;
    if (timerInterval) clearInterval(timerInterval);
    timerSeconds = (state.pomodoroMinutes || 25) * 60;
    updateUI();
  });

  $('cheer-chat-btn').addEventListener('click', async () => {
    if (!appInstance || !canMessage) return;
    try {
      await appInstance.sendMessage({
        role: 'user',
        content: [
          {
            type: 'text',
            text: '⚡ Pika Pika! ช่วยให้กำลังใจและแนะนำไอเดียเจ๋งๆ สำหรับงานที่กำลังทำอยู่หน่อยสิ!',
          },
        ],
      });
      showSpeech('⚡ ส่งพลังพิคาชูไปที่หน้าแชทแล้ว!');
    } catch (err) {
      console.warn('sendMessage failed:', err);
    }
  });
}

async function boot() {
  setupInteractions();
  updateUI();

  const app = new App({ name: 'Pikachu Neon', version: '1.0.0' }, {});
  appInstance = app;

  app.ontoolinput = ({ arguments: args }) => {
    if (args?.glowMode) {
      state.glowMode = args.glowMode;
      updateUI();
    }
  };

  app.ontoolresult = (result) => {
    if (result?.structuredContent) {
      state = { ...state, ...result.structuredContent };
      if (!timerRunning) {
        timerSeconds = (state.pomodoroMinutes || 25) * 60;
      }
      updateUI();
    }
  };

  app.onhostcontextchanged = (ctx) => {
    if (ctx?.theme) applyDocumentTheme(ctx.theme);
    if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
  };

  try {
    await app.connect();
    const ctx = app.getHostContext();
    if (ctx?.theme) applyDocumentTheme(ctx.theme);
    if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);

    const caps = app.getHostCapabilities();
    canMessage = Boolean(caps?.message);
    updateUI();

    const loaded = await app.callServerTool({
      name: 'get_pikachu_state',
      arguments: {},
    });
    if (loaded?.structuredContent) {
      state = { ...state, ...loaded.structuredContent };
      if (!timerRunning) {
        timerSeconds = (state.pomodoroMinutes || 25) * 60;
      }
      updateUI();
    }
  } catch (err) {
    console.warn('Standalone preview or connect warning:', err);
  }
}

boot();
