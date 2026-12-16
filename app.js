/* ===== CareGuide A2 prototype — app logic ===== */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- icons ---------------- */
const ICONS = {
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1"/><path d="M12 18v4"/>',
  vol: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  left: '<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>',
  right: '<path d="M5 12h14"/><path d="M12 5l7 7-7 7"/>',
  up: '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>',
  turnleft: '<path d="M20 20v-7a4 4 0 0 0-4-4H5"/><path d="M9 4 4 9l5 5"/>',
  kiosk: '<rect x="5" y="2" width="14" height="20" rx="2"/><rect x="8" y="5" width="8" height="6" rx="1"/><path d="M9 15h6"/><path d="M9 18h6"/>',
  phoneapp: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/><circle cx="12" cy="10" r="2.6"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  shieldok: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15"/><path d="M15 6v15"/>',
  pill: '<path d="M10.5 20.5a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7z"/><path d="M8.5 8.5l7 7"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="M6 6l12 12"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',
  pin: '<path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  screen: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
  micoff: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1"/><path d="M12 18v4"/><path d="M3 3l18 18"/>',
  zoom: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20a15 15 0 0 1 0-20"/>',
  text: '<path d="M4 7V5h16v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 8 0 0 1 16 0v1"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  chev: '<path d="M9 18l6-6-6-6"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------------- language ---------------- */
const T = {
  en: { gm: 'Good morning', ga: 'Good afternoon', ge: 'Good evening', settings: 'Settings', back: 'Back', home: 'Home', hold: 'Hold to Talk', tap: 'Tap to Talk',
    read: 'Read Aloud', stop: 'Stop', machine: 'Help with a Machine', app: 'Help with an App', photo: 'Take a Photo', scam: 'Is This a Scam?', way: 'Find My Way',
    med: 'Medicine', help: 'Get Human Help', nextmed: 'Next medicine', taken: 'I have taken it', cont: 'Continue where you left off', contbtn: 'Continue', seemed: "See today's medicine" },
  ms: { gm: 'Selamat pagi', ga: 'Selamat petang', ge: 'Selamat malam', settings: 'Tetapan', back: 'Kembali', home: 'Utama', hold: 'Tahan untuk Bercakap', tap: 'Ketik untuk Bercakap',
    read: 'Baca Kuat', stop: 'Berhenti', machine: 'Bantuan Mesin', app: 'Bantuan Aplikasi', photo: 'Ambil Gambar', scam: 'Adakah Ini Penipuan?', way: 'Cari Jalan',
    med: 'Ubat', help: 'Dapatkan Bantuan', nextmed: 'Ubat seterusnya', taken: 'Saya sudah makan', cont: 'Sambung dari tadi', contbtn: 'Teruskan', seemed: 'Lihat ubat hari ini' },
  zh: { gm: '早上好', ga: '下午好', ge: '晚上好', settings: '设置', back: '返回', home: '主页', hold: '按住说话', tap: '点击说话',
    read: '朗读', stop: '停止', machine: '机器帮助', app: '应用帮助', photo: '拍照', scam: '这是诈骗吗？', way: '帮我认路',
    med: '药物', help: '找人帮忙', nextmed: '下一次服药', taken: '我已服用', cont: '继续上次的步骤', contbtn: '继续', seemed: '查看今天的药' }
  ,
  ta: { gm: 'காலை வணக்கம்', ga: 'மதிய வணக்கம்', ge: 'மாலை வணக்கம்', settings: 'அமைப்புகள்', back: 'பின்செல்', home: 'முகப்பு', hold: 'அழுத்திப் பேசவும்', tap: 'தட்டிப் பேசவும்',
    read: 'உரக்கப் படி', stop: 'நிறுத்து', machine: 'இயந்திர உதவி', app: 'செயலி உதவி', photo: 'புகைப்படம் எடு', scam: 'இது மோசடியா?', way: 'வழி காட்டு',
    med: 'மருந்து', help: 'மனித உதவி பெறு', nextmed: 'அடுத்த மருந்து', taken: 'எடுத்துக்கொண்டேன்', cont: 'விட்ட இடத்திலிருந்து தொடரவும்', contbtn: 'தொடரவும்', seemed: 'இன்றைய மருந்துகள்' }
};
const t = k => (T[S.lang] && T[S.lang][k]) || T.en[k] || k;

/* ---------------- languages ----------------
   Three separate ideas, kept simple for older users:
   1) Words on the screen  -> one of 4 (S.lang)
   2) Languages I speak    -> tick all that apply (S.speaks). Only helps CareGuide UNDERSTAND the user; mixing (rojak) is fine.
   3) Reading voice        -> follows the screen language; Chinese users may pick a Cantonese voice in Settings (S.voice). */
const SCRIPTS = [['en', 'English'], ['ms', 'Bahasa Melayu'], ['zh', '中文 (Chinese)'], ['ta', 'தமிழ் (Tamil)']];
const SPEAK = [
  { id: 'en', name: 'English' }, { id: 'ms', name: 'Bahasa Melayu' }, { id: 'zh', name: 'Mandarin 华语' }, { id: 'yue', name: 'Cantonese 广东话' },
  { id: 'hok', name: 'Hokkien 福建话' }, { id: 'hak', name: 'Hakka 客家话' }, { id: 'teo', name: 'Teochew 潮州话' }, { id: 'foo', name: 'Foochow 福州话' },
  { id: 'ta', name: 'Tamil தமிழ்' }, { id: 'ms-kel', name: 'Kelantan Malay' }, { id: 'ms-north', name: 'Northern Malay' }];
const ALIASES = {
  en: ['english', 'manglish'], ms: ['malay', 'melayu', 'bahasa', 'baku'], zh: ['mandarin', 'huayu', 'hua yu', '华语', '普通话', '国语'],
  yue: ['cantonese', 'canto', 'guangdong', '广东', '廣東', '粤', '粵'], hok: ['hokkien', 'fujian', 'hock', 'minnan', '福建', '闽南'], hak: ['hakka', 'kek', 'khek', '客家'],
  teo: ['teochew', 'teo chew', 'chiuchow', 'tiechiu', '潮州'], foo: ['foochow', 'fuzhou', 'hokchiu', 'hock chew', '福州'], ta: ['tamil', 'தமிழ்'],
  'ms-kel': ['kelantan', 'kelate', 'klate', 'terengganu', 'ganu', 'tranung'], 'ms-north': ['kedah', 'utara', 'northern', 'penang', 'pulau pinang', 'perlis'] };
const spkName = id => (SPEAK.find(x => x.id === id) || { name: id }).name;
const plainName = id => spkName(id).replace(/ [\u4e00-\u9fff\u0B80-\u0BFF].*/, '');
const VOICES = { en: { tts: 'en-GB', name: 'English' }, ms: { tts: 'ms-MY', name: 'Bahasa Melayu' }, zh: { tts: 'zh-CN', name: 'Mandarin' }, yue: { tts: 'zh-HK', name: 'Cantonese' }, ta: { tts: 'ta-IN', name: 'Tamil' } };
const voiceKey = () => (S.lang === 'zh' && S.voice === 'yue') ? 'yue' : S.lang;
const voiceOf = () => VOICES[voiceKey()];
const scriptPicker = () => SCRIPTS.map(([v, n]) => radio(S.lang === v, n, 'setLang', `data-v="${v}"`)).join('');
/* detect languages from what the user said or typed (simulated AI) */
const SAY_SAMPLE = 'Wah, I very hungry now lah, saya lapar, 我腹肚枵啊!';
function detectLangs(text) {
  const t = ' ' + text.toLowerCase() + ' ', found = [];
  const add = id => { if (!found.includes(id)) found.push(id); };
  if (/[\u0B80-\u0BFF]/.test(text) || /\b(pasikuthu|pasikkudhu|enakku|naan)\b/.test(t)) add('ta');
  if (/\b(i|am|hungry|now|very|right|so)\b/.test(t)) add('en');
  if (/\b(kawe|mu|lapo|gapo)\b/.test(t)) add('ms-kel');
  else if (/\b(hang|aku|lapaq|cheq)\b/.test(t)) add('ms-north');
  else if (/\b(saya|lapar|sekarang|nak|makan|lah|dah)\b/.test(t)) add('ms');
  if (/腹肚|枵|\b(wa|pak tor|iao|yao|beh)\b/.test(t)) add('hok');
  else if (/肚餓|好餓|而家|依家|係|唔|\b(ngo|tou ngo|yi ga)\b/.test(t)) add('yue');
  else if (/我肚子|饿|饿了|現在|现在/.test(text)) add('zh');
  if (/\b(ngai|ngoi)\b/.test(t)) add('hak');
  return found;
}
function parseLangNames(text) {
  const ids = [], other = [];
  text.split(/,|\/|&|\band\b|\bdan\b|和|、|\+/i).map(x => x.trim()).filter(Boolean).forEach(tok => {
    const q = tok.toLowerCase();
    const hit = SPEAK.find(x => x.name.toLowerCase().includes(q) || (ALIASES[x.id] || []).some(a => a === q || a.startsWith(q) || q.startsWith(a)));
    if (hit) { if (!ids.includes(hit.id)) ids.push(hit.id); }
    else if (q.length > 1) other.push(tok.replace(/\b\w/g, c => c.toUpperCase()));
  });
  return { ids, other };
}
function languagesBlock(where) {
  const heard = S.langStep === 'heard' || where === 'settings';
  const others = SPEAK.filter(x => !S.speaks.includes(x.id));
  let h = '';
  if (!heard) {
    h += `<div class="card tint center" style="padding:18px 14px">
      <p class="muted" style="margin:0">Say this in your own way:</p>
      <p style="font-size:1.35rem;font-weight:700;margin:6px 0 4px">"I am hungry right now"</p>
      <p class="muted" style="margin:0 0 14px">Use your dialect, or mix languages like you always do.</p>
      ${S.langStep === 'listening' ? `<div class="wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p style="font-weight:700;margin:0">Listening…</p><p class="muted" style="margin:4px 0 0">“${esc(SAY_SAMPLE)}”</p>`
        : `<button class="btn pri" data-a="sayListen">${ic('mic')}<span>Tap and say it</span></button>`}</div>
      <label class="field" style="margin-bottom:8px"><span>Or type the languages you speak</span><input data-bind="sayTyped" value="${esc(S.draft.sayTyped || '')}" placeholder="e.g. Hokkien, Malay, English" autocomplete="off"></label>
      <button class="btn sec" data-a="sayCheck" data-needs="sayTyped">${ic('plus')}<span>Add these languages</span></button>`;
  } else {
    const mine = S.speaks.map(id => ({ id, name: spkName(id) })).concat(S.speaksOther.map(n => ({ id: 'x:' + n, name: n })));
    h += `<div class="card tint"><div class="label-sm">${where === 'settings' || S.langSource === 'typed' ? 'You speak' : 'I heard'}</div>
      <div class="chips" style="margin-bottom:4px">${mine.length ? mine.map(x => `<button class="chip on" data-a="toggleSpeak" data-v="${esc(x.id)}" aria-label="Remove ${esc(x.name)}">${ic('check')}${esc(x.name)}</button>`).join('') : '<span class="muted">No language yet.</span>'}</div>
      <p class="muted" style="margin:0">Tap a language to remove it.</p>
      ${where === 'setup' ? `<button class="linkbtn" data-a="sayAgain">${S.langSource === 'typed' ? 'Say or type again' : 'Say it again'}</button>` : ''}</div>`;
    if (!S.showAdd) h += `<button class="btn sec" data-a="showAdd">${ic('plus')}<span>${where === 'settings' ? 'Add a language' : 'Missed something? Add a language'}</span></button>`;
    else h += `<div class="card"><div class="h3">Add a language</div><div class="chips">${others.map(x => `<button class="chip" data-a="toggleSpeak" data-v="${x.id}">${ic('plus')}${esc(x.name)}</button>`).join('')}</div>
      <label class="field" style="margin:0 0 8px"><span>Not in the list? Type it</span><input data-bind="speakTyped" value="${esc(S.draft.speakTyped || '')}" placeholder="e.g. Hainanese" autocomplete="off"></label>
      <button class="btn sec small" data-a="addSpeak" data-needs="speakTyped">${ic('plus')}<span>Add</span></button></div>`;
  }
  return h;
}
function learnSpeak(id) { if (S.learn && !['en', 'ms', 'zh', 'ta'].includes(id)) { const m = `You speak ${plainName(id)}.`; if (!S.memory.includes(m)) S.memory.unshift(m); } }

const NUM_ZH = ['零', '一', '两', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const MED_NAMES = { 'Blood pressure medicine': { zh: '降血压药', yue: '血壓藥', ms: 'ubat darah tinggi' }, 'Vitamin D': { zh: '维他命D', yue: '維他命D', ms: 'Vitamin D' },
  'Metformin 500mg': { zh: '糖尿病药', yue: '糖尿藥', ms: 'ubat kencing manis' }, 'Cholesterol medicine': { zh: '胆固醇药', yue: '膽固醇藥', ms: 'ubat kolesterol' } };
function timeIn(lang, time) {
  const m = /(\d+):(\d+) (AM|PM)/.exec(time || ''); if (!m) return time;
  const h = +m[1], mm = +m[2], pm = m[3] === 'PM';
  if (lang === 'ms') return `pukul ${h}${mm ? '.' + String(mm).padStart(2, '0') : ''} ${!pm ? 'pagi' : h >= 7 && h !== 12 ? 'malam' : 'petang'}`;
  const part = !pm ? (lang === 'yue' ? '朝早' : '上午') : h >= 7 && h !== 12 ? (lang === 'yue' ? '夜晚' : '晚上') : (lang === 'yue' ? '下晝' : '下午');
  return `${part}${NUM_ZH[h]}${lang === 'yue' ? '點' : '点'}${mm ? (lang === 'yue' ? mm + '分' : mm + '分') : ''}`;
}
function homeSpoken(lang) {
  const nm = S.meds.filter(x => !x.taken).sort((a, b) => a.sort - b.sort)[0];
  const mn = nm ? ((MED_NAMES[nm.name] || {})[lang] || nm.name) : '';
  const c = mainContact().name;
  if (lang === 'zh') return `陈先生，您好。这里是主页。${nm ? `您下一次服药是${timeIn('zh', nm.time)}的${mn}。` : '今天的药您都吃了。'}您可以选择：机器帮助、应用帮助、拍照、这是诈骗吗、帮我认路，或者药物。最下面的橙色按钮可以找阿${c}帮忙。您也可以按住说话按钮，直接告诉我您需要什么。`;
  if (lang === 'yue') return `陳生，你好。呢度係主頁。${nm ? `你下一次食藥係${timeIn('yue', nm.time)}嘅${mn}。` : '今日啲藥你都食晒喇。'}你可以揀：機器幫手、App幫手、影相、睇吓係咪騙局、帶路，或者睇藥。最底嗰個橙色掣可以搵阿${c}幫手。你都可以㩒住講嘢個掣，直接話我知你要咩。`;
  if (lang === 'ms') return `Selamat datang, Encik Tan. Ini halaman Utama. ${nm ? `Ubat seterusnya ialah ${mn} ${timeIn('ms', nm.time)}.` : 'Semua ubat hari ini sudah diambil.'} Anda boleh pilih Bantuan Mesin, Bantuan Aplikasi, Ambil Gambar, Adakah Ini Penipuan, Cari Jalan, atau Ubat. Butang oren di bawah adalah untuk mendapatkan bantuan daripada ${c}. Anda juga boleh tahan butang bercakap dan beritahu saya apa yang anda perlukan.`;
  return null;
}

/* ---------------- dates ---------------- */
const now = () => new Date();
const fmtTime = d => d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' am', ' AM').replace(' pm', ' PM');
const fmtDay = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = d => {
  const today = new Date(); const y = new Date(); y.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today, ' + fmtTime(d);
  if (d.toDateString() === y.toDateString()) return 'Yesterday, ' + fmtTime(d);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
};
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(15, 20); return d; };

/* ---------------- tasks (step content) ---------------- */
const TASKS = {
  ticket: { short: 'Ticket machine', title: 'Buying an LRT ticket to Pasar Seni', screen: 'm_ar', done: 'm_done', steps: [
    'Tap "Buy Ticket" on the screen.',
    'Tap "English" to choose your language.',
    'Tap your station: "Pasar Seni".',
    'Tap "1" for one ticket.',
    'Put your money into the "Notes" slot on the right. You need to pay RM 2.10.',
    'Take your blue token and your change from the tray at the bottom.'] },
  clinic: { short: 'Clinic appointment', title: 'Booking a clinic appointment', screen: 'a_guide', done: 'a_done', steps: [
    'Tap "Book Appointment". Then send me your next screenshot.',
    'Tap "12" for 12 December, then tap "10:30 AM".',
    'Check the details, then tap "Confirm Booking".'] },
  bill: { short: 'Water bill', title: 'Understanding a water bill', screen: 'steps', done: 'bill_done', steps: [
    'This is your water bill from Syarikat Air Taman Melati.',
    'You need to pay RM 38.40 by 15 December 2026.',
    'You can pay at the post office or a bank counter, or ask Mei to help you pay online.'] },
  textsize: { title: 'Changing the text size', steps: [
    'On the Home page, tap "Settings" at the top right.',
    'Find "Text size".',
    'Choose a bigger size. The words change straight away.'] },
  videocall: { title: 'Video calling Mei', steps: [
    'Open your chat app and tap Mei\'s name.',
    'Tap the camera icon at the top right.',
    'Hold the phone in front of your face. Tap the red button to end the call.'] }
};

/* ---------------- state ---------------- */
function freshState() {
  return {
    user: { name: 'Tan Ah Kow', short: 'Mr Tan', phone: '012-345 6789' },
    newUser: true, lang: 'en', speaks: ['en', 'ms'], speaksOther: [], langStep: 'ask', showAdd: false, voice: 'auto', autoDetect: true, nextDetect: 'hok', lastAdded: null, size: 'normal', talk: 'hold', speed: 'normal', autoRead: true, learn: true,
    contacts: [
      { id: 'mei', name: 'Mei', rel: 'Daughter', phone: '+60 12-345 6789', linked: true },
      { id: 'ahmad', name: 'Ahmad', rel: 'Neighbour', phone: '+60 13-987 6543', linked: false }],
    meds: [
      { id: 1, time: '8:00 AM', sort: 800, name: 'Metformin 500mg', by: 'Mei', taken: '8:03 AM' },
      { id: 2, time: '2:00 PM', sort: 1400, name: 'Blood pressure medicine', by: 'Mei', taken: null },
      { id: 3, time: '9:00 PM', sort: 2100, name: 'Vitamin D', by: null, taken: null }],
    history: [{ id: 'h0', key: 'videocall', title: TASKS.videocall.title, date: daysAgo(3), steps: TASKS.videocall.steps.slice(), done: true }],
    memory: ['You like short answers.', 'You often say "ubat" when you mean medicine.', 'You usually ask for help in the afternoon.'],
    permAsk: { camera: true, screen: true, mic: true, location: true },
    task: null, notify: null, nav: null, mute: false, zoom: false,
    shield: null, draft: { signup: {}, med: {}, station: null, gsel: null, code: '' },
    stack: [], cur: { id: 'welcome', p: {} }, lastAnnounced: ''
  };
}
let S = freshState();

/* ---------------- DOM refs ---------------- */
const frame = $('#frame');
const screenEl = $('#screen');
const abar = $('#abar');
const lockEl = $('#lock');

/* ---------------- helpers for markup ---------------- */
function applySize() {
  document.documentElement.classList.remove('size-large', 'size-xl');
  if (S.size === 'large') document.documentElement.classList.add('size-large');
  if (S.size === 'xl') document.documentElement.classList.add('size-xl');
}
const SIZE_PX = { normal: 18, large: 20, xl: 23 };
const SIZE_NAME = { normal: 'Normal', large: 'Large', xl: 'Extra large' };
const progress = (i, n, label) => `<div class="progress"><span class="steplabel">${label || 'Step ' + (i + 1) + ' of ' + n}</span><span class="dots">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'done' : k === i ? 'cur' : ''}"></i>`).join('')}</span></div>`;
const notice = (type, text, icon) => `<div class="notice ${type}">${ic(icon || ({ ok: 'check', warn: 'alert', bad: 'alert', info: 'info' }[type]))}<div class="grow">${text}</div></div>`;
const radio = (on, label, act, data, small) => `<button class="radio ${on ? 'on' : ''}" data-a="${act}" ${data}><span class="dot"></span><span class="rtxt">${label}${small ? `<small>${small}</small>` : ''}</span></button>`;
const sw = (on, act, data, locked) => `<button class="switch ${on ? 'on' : ''} ${locked ? 'locked' : ''}" role="switch" aria-checked="${on}" data-a="${act}" ${data || ''} aria-label="toggle"></button>`;
const contact = id => S.contacts.find(c => c.id === id) || S.contacts[0];
const mainContact = () => S.contacts[0] || { id: 'mei', name: 'Mei', rel: 'Daughter', phone: '+60 12-345 6789' };

/* ---------------- navigation ---------------- */
let timers = [];
const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
function clearTimers() { timers.forEach(clearTimeout); timers = []; }

function go(id, p = {}, opt = {}) {
  if (!opt.replace) S.stack.push(S.cur);
  S.cur = { id, p };
  render();
}
function back() {
  if (!S.stack.length) return goHome();
  S.cur = S.stack.pop();
  render();
}
function goHome() { S.stack = []; S.cur = { id: 'home', p: {} }; render(); }

function render(keepScroll) {
  const prevScroll = keepScroll ? ($('.content', screenEl) || {}).scrollTop : 0;
  clearTimers();
  closeModal(); closeSheet(true);
  if (S.cur.id !== 'n_nav') stopNav();
  stopSpeak();
  const sc = SC[S.cur.id];
  const p = S.cur.p || {};
  const title = typeof sc.title === 'function' ? sc.title(p) : sc.title;
  let top = '';
  const backB = `<button class="navbtn" data-a="back">${ic('left')}<span>${t('back')}</span></button>`;
  const homeB = `<button class="navbtn" data-a="home">${ic('home')}<span>${t('home')}</span></button>`;
  const ghost = `<button class="navbtn ghost" tabindex="-1" aria-hidden="true">${ic('home')}<span>${t('home')}</span></button>`;
  const kind = sc.top || 'std';
  if (kind === 'home') top = homeTop();
  else if (kind === 'std') top = `<header class="top">${backB}<h1>${title}</h1>${homeB}</header>`;
  else if (kind === 'nohome') top = `<header class="top">${backB}<h1>${title}</h1>${ghost}</header>`;
  else if (kind === 'task') top = `<header class="top">${ghost.replace('ghost', 'ghost')}<h1>${title}</h1>${homeB}</header>`;
  else if (kind === 'plain') top = `<header class="top">${ghost}<h1>${title}</h1>${ghost}</header>`;
  const acts = sc.actions ? sc.actions(p) : '';
  screenEl.innerHTML = `<div class="screen" data-screen="${S.cur.id}">${top}<main class="content ${sc.flush ? 'flush' : ''}">${sc.render(p)}</main>${acts ? `<footer class="actions ${sc.row ? 'row' : ''}">${acts}</footer>` : ''}</div>`;
  renderABar(sc.noBar);
  updateNeeds();
  if (keepScroll) { const c = $('.content', screenEl); if (c) c.scrollTop = prevScroll; }
  if (sc.mount) sc.mount(p);
}

function homeTop() {
  const h = now().getHours();
  const g = h < 12 ? t('gm') : h < 19 ? t('ga') : t('ge');
  return `<header class="top home-top"><h1>${g}, ${S.user.short.replace(' ', '&nbsp;')}<span class="sub">${fmtDay(now())}</span></h1>
    <button class="navbtn" data-a="go" data-to="settings" data-coach="settings">${ic('gear')}<span>${t('settings')}</span></button></header>`;
}

/* ---------------- speech: text-to-speech ---------------- */
let reading = false, capTimer = null;
function pickVoice(lang) {
  try {
    const vs = speechSynthesis.getVoices();
    if (lang && !/^en/i.test(lang)) {
      const L = lang.toLowerCase();
      return vs.find(v => v.lang.toLowerCase().replace('_', '-') === L) || vs.find(v => v.lang.toLowerCase().startsWith(L.slice(0, 2))) || null;
    }
    return vs.find(v => /en-GB/i.test(v.lang) && /female|Libby|Sonia|Serena|Google UK English Female/i.test(v.name)) || vs.find(v => /^en-GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  } catch (e) { return null; }
}
function speak(text, opt = {}) {
  stopSpeak();
  if (opt.caption) showCaption(opt.captionHtml || esc(text));
  reading = true; setReadBtn();
  const done = () => { reading = false; hideCaption(); setReadBtn(); };
  try {
    if (!('speechSynthesis' in window)) throw 0;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = S.speed === 'slow' ? 0.75 : 0.92;
    u.lang = opt.lang || 'en-GB';
    const v = pickVoice(u.lang); if (v) u.voice = v;
    const est = Math.max(2500, text.split(/\s+/).length * (S.speed === 'slow' ? 520 : 400));
    let ended = false;
    u.onend = () => { ended = true; done(); };
    u.onerror = () => { if (!ended) { clearTimeout(capTimer); capTimer = setTimeout(done, est); } };
    speechSynthesis.speak(u);
    // if no voice is available, keep the caption on screen for the estimated reading time
    capTimer = setTimeout(() => { if (reading && !speechSynthesis.speaking) done(); }, est);
  } catch (e) {
    const est = Math.max(2500, text.split(/\s+/).length * 380);
    capTimer = setTimeout(done, est);
  }
}
function stopSpeak() {
  try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { }
  clearTimeout(capTimer); reading = false; hideCaption(); setReadBtn();
}
function showCaption(html) { const c = $('#caption'); if (!c) return; c.innerHTML = `<b>🔊 CareGuide:</b> ${html}`; c.classList.add('show'); }
function hideCaption() { const c = $('#caption'); if (c) c.classList.remove('show'); }
function setReadBtn() {
  const b = $('#readBtn'); if (!b) return;
  b.classList.toggle('reading', reading);
  b.innerHTML = `${ic(reading ? 'stop' : 'vol')}<span>${reading ? t('stop') : t('read')}</span>`;
}
function readPage() {
  const sc = SC[S.cur.id]; const p = S.cur.p || {};
  const title = typeof sc.title === 'function' ? sc.title(p) : sc.title;
  let sum = sc.summary ? sc.summary(p) : `This page is ${title}.`;
  let key = sc.key ? sc.key(p) : '';
  const text = `Hi ${S.user.short}. ${sum}${key ? ' ' + key : ''}`;
  const vk = voiceKey(), v = voiceOf();
  if (vk !== 'en') {
    const local = S.cur.id === 'home' && ['zh', 'yue', 'ms'].includes(vk) ? homeSpoken(vk) : null;
    if (local) return speak(local, { caption: true, lang: v.tts, captionHtml: `<span style="opacity:.8">[${esc(v.name)}]</span> ${esc(local)}` });
    return speak(text, { caption: true, captionHtml: `<span style="opacity:.8">[English — this page is only translated for the Home page in the prototype]</span> ${esc(text)}` });
  }
  speak(text, { caption: true });
}

/* ---------------- assistant bar ---------------- */
function renderABar(hidden) {
  abar.style.display = hidden ? 'none' : 'flex';
  abar.innerHTML = `<div id="caption" aria-live="polite"></div>
    <button class="btn talk" id="talkBtn" aria-label="${S.talk === 'hold' ? t('hold') : t('tap')}">${ic('mic')}<span>${S.talk === 'hold' ? t('hold') : t('tap')}</span></button>
    <button class="btn read" id="readBtn">${ic('vol')}<span>${t('read')}</span></button>`;
  setReadBtn();
}
let holdStart = 0, holding = false;
abar.addEventListener('pointerdown', e => {
  const b = e.target.closest('#talkBtn'); if (!b) return;
  e.preventDefault();
  if (S.talk === 'hold') {
    try { b.setPointerCapture(e.pointerId); } catch (er) { }
    openSheet('listen');
    holding = true; holdStart = Date.now(); b.classList.add('listening');
  }
});
const endHold = e => {
  if (!holding) return;
  holding = false;
  const b = $('#talkBtn'); if (b) b.classList.remove('listening');
  if (Date.now() - holdStart < 450) { stopRec(); setSheetMode('hint'); }
  else finishListening();
};
abar.addEventListener('pointerup', endHold);
abar.addEventListener('pointercancel', endHold);
abar.addEventListener('click', e => {
  if (e.target.closest('#readBtn')) { if (reading) stopSpeak(); else readPage(); return; }
  if (e.target.closest('#talkBtn') && S.talk === 'tap') {
    if (sheet && sheet.mode === 'listen') finishListening();
    else openSheet('listen');
  }
});

/* ---------------- speech recognition (real if the browser supports it) ---------------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, recText = '', recError = '', recDone = Promise.resolve();
function startRec() {
  recText = ''; recError = '';
  if (!SR) { recError = 'Speech recognition is unavailable. Please type instead.'; const tr = $('#sheetTr'); if (tr) tr.textContent = recError; return; }
  try {
    rec = new SR();
    rec.lang = voiceOf().tts === 'zh-HK' ? 'yue-Hant-HK' : voiceOf().tts;
    rec.interimResults = true; rec.continuous = true;
    rec.onresult = ev => { let s = ''; for (const r of ev.results) s += r[0].transcript; recText = s; const tr = $('#sheetTr'); if (tr) tr.textContent = '“' + s + '”'; };
    recDone = new Promise(resolve => { rec.onend = resolve; });
    rec.onerror = ev => { recError = 'Microphone: ' + ev.error + '. Please try again or type.'; const tr = $('#sheetTr'); if (tr) tr.textContent = recError; };
    rec.start();
  } catch (e) { rec = null; recError = 'Could not start microphone.'; recDone = Promise.resolve(); }
}
function stopRec() { if (rec) { try { rec.stop(); } catch (e) { } rec = null; } }

/* ---------------- assistant sheet ---------------- */
let sheet = null;
function suggestions() {
  const sc = SC[S.cur.id];
  return (sc && sc.suggest) || ['What can I do on this page?', 'Make the words bigger', 'Go to the Home page', 'Notify ' + mainContact().name];
}
function openSheet(mode) {
  stopSpeak();
  closeSheet(true);
  const ov = document.createElement('div');
  ov.className = 'overlay'; ov.id = 'sheetOv';
  ov.innerHTML = `<div class="sheet" role="dialog" aria-label="Talk to CareGuide">
    <div class="sheet-head"><div class="h2" id="sheetTitle">${t('hold')}</div><button class="navbtn" data-s="close">${ic('x')}<span>Close</span></button></div>
    <div class="wave" id="sheetWave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="muted center" id="sheetTr"></div>
    <div id="convo"></div>
    <div id="sheetMore"></div>
  </div>`;
  ov.addEventListener('click', e => {
    if (e.target === ov) return closeSheet();
    const c = e.target.closest('[data-s]'); if (!c) return;
    const k = c.dataset.s;
    if (k === 'close') closeSheet();
    else if (k === 'say') { stopRec(); processText(c.dataset.text); }
    else if (k === 'type') setSheetMode('type');
    else if (k === 'send') { const v = ($('#sheetInput') || {}).value || ''; if (v.trim()) processText(v.trim()); }
    else if (k === 'ok') { closeSheet(); render(true); }
    else if (k === 'undoLang') { S.speaks = S.speaks.filter(x => x !== S.lastAdded); S.memory = S.memory.filter(m => m !== `You speak ${plainName(S.lastAdded)}.`); closeSheet(); render(true); }
    else if (k === 'stoplisten') finishListening();
  });
  ov.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'sheetInput') { e.preventDefault(); const v = e.target.value.trim(); if (v) processText(v); } });
  // keep the assistant bar usable above the sheet
  frame.insertBefore(ov, abar);
  ov.style.bottom = abar.offsetHeight + 'px';
  sheet = { mode, el: ov };
  setSheetMode(mode);
  if (mode === 'listen') startRec();
}
function setSheetMode(mode) {
  if (!sheet) return;
  sheet.mode = mode;
  const title = $('#sheetTitle'), wave = $('#sheetWave'), tr = $('#sheetTr'), more = $('#sheetMore');
  const chips = `<div class="label-sm" style="margin-top:6px">Try saying</div><div class="chips">${suggestions().map(s => `<button class="chip" data-s="say" data-text="${esc(s)}">${ic('mic')}${esc(s)}</button>`).join('')}</div>`;
  const typeRow = `<div class="field" style="margin:0"><span>Or type your question</span><input id="sheetInput" placeholder="Type here…" autocomplete="off"></div><button class="btn sec" data-s="send" style="margin-top:10px">${ic('send')}<span>Send</span></button>`;
  if (mode === 'listen') {
    title.textContent = 'Listening…'; wave.classList.remove('idle');
    const mix = S.speaks.map(plainName).concat(S.speaksOther); const mixTxt = mix.length > 1 ? ` Recognition uses the selected voice language; mixed dialects are not guaranteed.` : '';
    tr.textContent = (S.talk === 'hold' ? 'Keep holding and say what you need.' : 'Say what you need. Tap the button again when you finish.') + mixTxt;
    more.innerHTML = chips + (S.talk === 'tap' ? `<button class="btn pri" data-s="stoplisten">${ic('stop')}<span>I have finished talking</span></button>` : '');
  } else if (mode === 'hint') {
    title.textContent = 'How can I help?'; wave.classList.add('idle');
    tr.textContent = S.talk === 'hold' ? 'Hold the button while you talk. Or choose or type below.' : 'Choose or type below.';
    more.innerHTML = chips + `<button class="btn sec-blue" data-s="type">${ic('keyboard')}<span>Type instead</span></button>`;
  } else if (mode === 'type') {
    title.textContent = 'Type your question'; wave.classList.add('idle'); tr.textContent = '';
    more.innerHTML = typeRow + chips;
    setTimeout(() => { const i = $('#sheetInput'); if (i) i.focus(); }, 50);
  } else if (mode === 'busy') {
    title.textContent = 'CareGuide'; wave.classList.add('idle'); more.innerHTML = ''; tr.textContent = '';
  }
}
function closeSheet(silent) {
  stopRec();
  const ov = $('#sheetOv'); if (ov) ov.remove();
  sheet = null; holding = false;
  const b = $('#talkBtn'); if (b) b.classList.remove('listening');
}
async function finishListening() {
  const active = sheet; const done = recDone;
  stopRec();
  const b = $('#talkBtn'); if (b) b.classList.remove('listening');
  if (!active) return;
  setSheetMode('busy');
  await Promise.race([done, sleep(2000)]);
  if (sheet !== active) return;
  const said = recText.trim();
  if (said && !recError) processText(said);
  else { setSheetMode('type'); $('#sheetTr').textContent = recError || 'No speech heard. Please type or try again.'; }
}
function addBubble(cls, html) { const c = $('#convo'); if (!c) return null; const d = document.createElement('div'); d.className = 'bubble ' + cls; d.innerHTML = html; c.appendChild(d); d.scrollIntoView({ block: 'nearest' }); return d; }
async function processText(text) {
  if (!sheet) openSheet('busy');
  setSheetMode('busy');
  addBubble('me', esc(text));
  const typing = addBubble('ai', '<span class="typing"><i></i><i></i><i></i></span>');
  await sleep(750);
  const r = intent(text);
  if (typing) typing.innerHTML = `<b>CareGuide:</b> ${esc(r.reply)}`;
  speak(r.reply);
  if (r.then) {
    await sleep(Math.max(r.wait || 1200, Math.min(3000, r.reply.split(/\s+/).length * 250)));
    closeSheet();
    r.then();
  } else {
    const more = $('#sheetMore');
    if (more) more.innerHTML = (r.extra || '') + `<button class="btn pri" data-s="ok">${ic('check')}<span>OK</span></button>`;
  }
}

/* ---------------- automatic switch while talking (simulated) ---------------- */
async function detectSwitch(newId) {
  if (!S.autoDetect || S.speaks.includes(newId)) return;
  if (!sheet) openSheet('busy');
  setSheetMode('busy');
  addBubble('me', esc(SAMPLE[newId] || ''));
  const typing = addBubble('ai', '<span class="typing"><i></i><i></i><i></i></span>');
  await sleep(800);
  S.speaks.push(newId); S.lastAdded = newId; learnSpeak(newId);
  if (typing) typing.innerHTML = `<b>CareGuide:</b> I heard ${esc(plainName(newId))}, so I added it to the languages you speak. Now I understand you better. The screen and my voice stay the same.`;
  speak(`I heard ${plainName(newId)}, so I added it to the languages you speak.`);
  const more = $('#sheetMore');
  if (more) more.innerHTML = `<button class="btn pri" data-s="ok">${ic('check')}<span>OK</span></button>
    <button class="btn sec" data-s="undoLang">${ic('x')}<span>Remove ${esc(plainName(newId))}</span></button>`;
}

/* ---------------- intent router (simulated AI) ---------------- */
function intent(raw) {
  const s = raw.toLowerCase();
  const id = S.cur.id;
  const m = mainContact();
  const onTask = S.task && !S.task.done && ['m_ar', 'm_text', 'a_guide', 'a_share', 'steps'].includes(id);
  if (/how did i|last time|history|before\b.*steps/.test(s)) {
    const key = /ticket|lrt|machine/.test(s) ? 'ticket' : /text|word|bigger|size/.test(s) ? 'textsize' : /clinic|appointment/.test(s) ? 'clinic' : /video|call/.test(s) ? 'videocall' : null;
    const h = S.history.find(x => !key || x.key === key);
    if (h) return { reply: `Here are the steps you used for "${h.title}".`, then: () => go('history_view', { hid: h.id }) };
    return { reply: 'I could not find that in your Help history. Your past help is in Settings.', then: () => go('settings', { scrollTo: 'sec-history' }) };
  }
  if (/all (the )?steps|show (me )?(all|the) steps|list of steps/.test(s)) {
    if (S.task && !S.task.done) return { reply: 'Here are all the steps.', then: () => go('allsteps', {}) };
    return { reply: 'There are no steps right now. Ask me for help with something first.' };
  }
  if (/\b(next|seterusnya|下一步)\b/.test(s) && !/next medicine/.test(s)) {
    if (onTask) return { reply: 'OK, next step.', wait: 600, then: () => A.stepNext() };
    return { reply: 'There is no next step on this page.' };
  }
  if (/previous|back a step|last step|step back/.test(s)) {
    if (onTask) return { reply: 'OK, going back one step.', wait: 600, then: () => A.stepPrev() };
  }
  if (/repeat|again|ulang|再说/.test(s)) {
    if (onTask) { const st = S.task.steps[S.task.idx]; return { reply: `Step ${S.task.idx + 1}. ${st}` }; }
    return { reply: 'Sure.', wait: 500, then: () => readPage() };
  }
  if (/^(go )?back$|^kembali$|^返回$|take me back|back to where/.test(s.trim())) {
    if (S.returnTo) return { reply: 'Going back to where you were.', wait: 700, then: () => returnToOrigin() };
    return { reply: 'Going back.', wait: 600, then: () => back() };
  }
  if (/(bigger|larger|besar|大)/.test(s) && /(word|text|font|size|letter|huruf|字|bigger|besar)/.test(s)) {
    return { reply: "Sure. I'll show you where it is, then I'll change it for you.", wait: 1200, then: () => aiTextSize(1) };
  }
  if (/(smaller|kecil|小)/.test(s)) return { reply: "OK. I'll show you where it is and make the words smaller.", wait: 1200, then: () => aiTextSize(-1) };
  if (/what can i do|this page|read (the|this) page|explain/.test(s)) return { reply: 'Let me explain this page.', wait: 700, then: () => readPage() };
  if (/what is this building|building|restaurant|nearby|toilet|shop/.test(s)) {
    if (id === 'n_nav') return { reply: 'That is Restoran Seri Melati, a halal restaurant serving rice and noodles. It is open until 10 PM. Your home is 4 minutes away.' };
    return { reply: 'I can tell you about buildings while you use Find My Way. Tap "Find My Way" on the Home page to start.' };
  }
  if (/what is (this|it) (one )?for|what.*medicine.*for/.test(s) && id === 'med') {
    return { reply: `Your 2:00 PM medicine is for blood pressure. ${m.name} added it. If you are not sure, ask ${m.name} or your pharmacist.` };
  }
  const callM = s.match(/call (\w+)/);
  if (callM) { const c = S.contacts.find(x => x.name.toLowerCase() === callM[1]) || m; return { reply: `I will ask you first before I call ${c.name}.`, wait: 900, then: () => A.call({ c: c.id }) }; }
  if (/what do i (press|tap|do)|where do i (press|tap)/.test(s) && onTask) return { reply: `${S.task.steps[S.task.idx]} I circled it in yellow.` };
  if (/scam|suspicious|penipuan|诈骗/.test(s)) return { reply: 'Let us check the message together.', then: () => go('s_choose') };
  if (/ticket|machine|kiosk|lrt|mrt|token/.test(s)) return { reply: 'I can help you with the ticket machine.', then: () => go('m_dest') };
  if (/take me home|way home|find my way|lost|direction|walk to|how do i get|jalan/.test(s)) return { reply: 'I will guide you. Follow me.', then: () => go('n_dest') };
  if (/notify|tell (mei|ahmad)|ask (mei|ahmad)|i need (a )?(human|person|someone)|get human help/.test(s)) {
    return { reply: `I'll show you what ${m.name} will get before anything is sent.`, wait: 1000, then: () => A.notify({ c: m.id }) };
  }
  if (/scam|suspicious|penipuan|诈骗/.test(s)) return { reply: 'Let us check the message together.', then: () => go('s_choose') };
  if (/ticket|machine|kiosk|lrt|mrt|token/.test(s)) return { reply: 'I can help you with the ticket machine.', then: () => go('m_dest') };
  if (/take me home|way home|find my way|lost|direction|walk to|how do i get|jalan/.test(s)) return { reply: 'I will guide you. Follow me.', then: () => go('n_dest') };
  if (/^(go )?(to )?(the )?home( page)?$|home page|main page/.test(s.trim())) return { reply: 'Going to the Home page.', wait: 600, then: () => goHome() };
  if (/medicine|pill|ubat|药/.test(s)) return { reply: "Here is today's medicine.", then: () => go('med') };
  if (/photo|letter|bill|surat|paper/.test(s)) return { reply: 'Show me with a photo.', then: () => go('p_choose') };
  if (/app|screenshot|appointment|clinic|whatsapp|screen/.test(s)) return { reply: 'Show me your app and I will circle where to tap.', then: () => go('a_choose') };
  if (/setting/.test(s)) return { reply: 'Opening Settings.', wait: 600, then: () => go('settings') };
  return { reply: 'I am not sure I understood. You can ask me things like "Make the words bigger", "Help me use the ticket machine" or "Take me home".' };
}

/* ---------------- AI-assisted action: guided text size change ---------------- */
let aiCancel = false;
function lock(on, label) {
  lockEl.classList.toggle('on', on);
  lockEl.innerHTML = on ? `<div class="pill">${ic('spark')}<span>${label || 'CareGuide is showing you'}</span><button data-a="aistop">Stop</button></div>` : '';
}
function coach(sel, tip, pos) {
  const el = $(sel, frame); if (!el) return null;
  el.classList.add('coach');
  const s = document.createElement('span'); s.className = 'coach-tip ' + (pos || 'below'); s.textContent = tip;
  el.appendChild(s);
  return el;
}
function snapshot() { return { stack: S.stack.slice(), cur: { id: S.cur.id, p: Object.assign({}, S.cur.p) } }; }
function returnToOrigin() {
  const r = S.returnTo; S.returnTo = null;
  if (!r) return back();
  S.stack = r.stack; S.cur = r.cur; render();
}
async function aiTextSize(dir) {
  const order = ['normal', 'large', 'xl'];
  const i = order.indexOf(S.size); const ni = Math.max(0, Math.min(2, i + dir));
  if (ni === i) {
    speak(dir > 0 ? 'The words are already at the biggest size.' : 'The words are already at the smallest size.');
    modal({ icon: 'info', iconCls: 'blue', title: dir > 0 ? 'Already the biggest size' : 'Already the smallest size', text: `Text size is "${SIZE_NAME[S.size]}".`, buttons: [{ label: 'OK', cls: 'pri', icon: 'check' }] });
    return;
  }
  aiCancel = false;
  if (S.cur.id !== 'settings' || !S.returnTo) S.returnTo = snapshot();
  const origin = S.returnTo;
  lock(true, 'CareGuide is showing you how');
  if (S.cur.id !== 'home' && S.cur.id !== 'settings') { S.stack = []; S.cur = { id: 'home', p: {} }; render(); await sleep(350); }
  if (aiCancel) return;
  if (S.cur.id === 'home') {
    coach('[data-coach="settings"]', '① This is Settings', 'below');
    speak('First, this is Settings, at the top right of the Home page.');
    await sleep(2600);
    if (aiCancel) return;
    S.stack = [{ id: 'home', p: {} }]; S.cur = { id: 'settings', p: { scrollTo: 'sec-text' } }; render();
    lock(true, 'CareGuide is showing you how');
    await sleep(500);
  } else {
    const sec = $('#sec-text'); if (sec) sec.scrollIntoView({ block: 'center' });
  }
  if (aiCancel) return;
  coach('#sec-text', '② This is Text size', 'inside');
  speak('Next, this is Text size. I will choose a bigger size for you.');
  await sleep(2600);
  if (aiCancel) return;
  const old = S.size; S.size = order[ni]; applySize();
  S.cur.p = { scrollTo: 'sec-text' }; render(true);
  const sec = $('#sec-text'); if (sec) sec.scrollIntoView({ block: 'center' });
  lock(false);
  S.returnTo = origin;
  saveHistory('textsize', true);
  if (S.learn && dir > 0 && !S.memory.includes('You like bigger words.')) S.memory.unshift('You like bigger words.');
  beforeAfter(old, S.size);
}
function beforeAfter(oldS, newS) {
  const sample = 'Take your medicine at 2:00 PM';
  speak('Done. Here is before and after. Do you want to keep it?');
  modal({
    icon: 'spark', iconCls: 'blue', title: 'Before and after',
    html: `<div class="ba"><div><span class="lab">Before · ${SIZE_NAME[oldS]}</span><div class="sample" style="font-size:${Math.round(SIZE_PX[oldS] * 1.1)}px">${sample}</div></div>
      <div class="after"><span class="lab">After · ${SIZE_NAME[newS]}</span><div class="sample" style="font-size:${Math.round(SIZE_PX[newS] * 1.1)}px">${sample}</div></div></div>`,
    buttons: [
      { label: 'Keep it', cls: 'pri', icon: 'check', fn: () => afterChange(true) },
      { label: 'Undo', cls: 'sec', icon: 'history', fn: () => { S.size = oldS; applySize(); render(true); afterChange(false); } }]
  });
}
function afterChange(kept) {
  const canReturn = S.returnTo && S.returnTo.cur.id !== 'settings';
  const btns = [];
  if (canReturn) btns.push({ label: 'Back to where I was', cls: 'pri', icon: 'left', fn: () => returnToOrigin() });
  btns.push({ label: 'Stay in Settings', cls: canReturn ? 'sec' : 'pri', icon: 'gear', fn: () => { S.returnTo = null; } });
  modal({
    icon: kept ? 'check' : 'history', iconCls: kept ? 'ok' : 'blue', title: kept ? 'Done!' : 'Changed back',
    text: kept ? 'The words are now bigger. Next time, you can do it yourself in Settings → Text size.' : 'OK, I changed it back to how it was.',
    buttons: btns
  });
}

/* ---------------- modal / thinking / banner ---------------- */
function modal(o) {
  closeModal();
  const ov = document.createElement('div');
  ov.className = 'overlay center'; ov.id = 'modal';
  ov.innerHTML = `<div class="modal" role="dialog">${o.icon ? `<div class="big-ico ${o.iconCls || ''}">${ic(o.icon)}</div>` : ''}${o.title ? `<div class="h2">${o.title}</div>` : ''}${o.text ? `<p class="lead">${o.text}</p>` : ''}${o.html || ''}
    <div class="btns">${o.buttons.map((b, i) => `<button class="btn ${b.cls || 'sec'}" data-mi="${i}">${b.icon ? ic(b.icon) : ''}<span>${b.label}${b.desc ? `<span class="desc">${b.desc}</span>` : ''}</span></button>`).join('')}</div></div>`;
  ov.addEventListener('click', e => {
    const b = e.target.closest('[data-mi]');
    if (b) { const bt = o.buttons[+b.dataset.mi]; let res; if (bt.fn) res = bt.fn(ov); if (res !== false) closeModal(ov); }
  });
  frame.appendChild(ov);
  if (o.onOpen) o.onOpen(ov);
}
function closeModal(el) { const m = el || $('#modal'); if (m && m.parentNode) m.remove(); }
function think(msg, ms) {
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'thinking';
    d.innerHTML = `<span class="typing"><i></i><i></i><i></i></span><div>${msg || 'CareGuide is thinking…'}</div>`;
    frame.appendChild(d);
    setTimeout(() => { d.remove(); res(); }, ms || 1300);
  });
}
function medBanner() {
  const m = S.meds.find(x => x.id === 2) || S.meds.find(x => !x.taken);
  if (!m) return;
  const old = $('#medBanner'); if (old) old.remove();
  const d = document.createElement('div'); d.className = 'banner'; d.id = 'medBanner';
  d.innerHTML = `<div class="row1"><span class="bi">${ic('bell')}</span><span>It's ${m.time}. Time for your ${esc(m.name)}.</span></div>
   <div class="btn-row"><button class="btn okb small" data-b="taken">${ic('check')}<span>${t('taken')}</span></button><button class="btn sec small" data-b="later">${ic('clock')}<span>Remind me in 10 min</span></button></div>`;
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-b]'); if (!b) return;
    if (b.dataset.b === 'taken') { m.taken = fmtTime(now()); }
    d.remove(); if (['home', 'med'].includes(S.cur.id)) render(true);
  });
  frame.appendChild(d);
  speak(`It's ${m.time}. Time for your ${m.name}.`);
}

/* ---------------- tasks & history ---------------- */
function saveHistory(key, done) {
  const def = TASKS[key];
  const today = new Date().toDateString();
  let h = S.history.find(x => x.key === key && new Date(x.date).toDateString() === today);
  const st = S.draft.station || 'Pasar Seni';
  const fix = x => key === 'ticket' ? x.replace(/Pasar Seni/g, st) : x;
  if (!h) { h = { id: 'h' + Date.now(), key, title: fix(def.title), date: new Date(), steps: def.steps.map(fix), done: !!done }; S.history.unshift(h); }
  else { h.title = fix(def.title); h.steps = def.steps.map(fix); h.date = new Date(); if (done) h.done = true; S.history.splice(S.history.indexOf(h), 1); S.history.unshift(h); }
  return h.id;
}
function startTask(key, screen) {
  const def = TASKS[key];
  const st = S.draft.station || 'Pasar Seni';
  const fix = x => key === 'ticket' ? x.replace(/Pasar Seni/g, st) : x;
  S.task = { key, title: fix(def.title), short: def.short || def.title, steps: def.steps.map(fix), idx: 0, done: false, screen: screen || def.screen };
  S.task.hid = saveHistory(key, false);
  S.lastAnnounced = '';
}
function announceStep() {
  const tk = S.task; if (!tk || !S.autoRead) return;
  const k = tk.key + tk.idx;
  if (S.lastAnnounced === k) return;
  S.lastAnnounced = k;
  setTimeout(() => speak(`Step ${tk.idx + 1}. ${tk.steps[tk.idx]}`), 250);
}
function finishTask() {
  const tk = S.task; tk.done = true;
  const h = S.history.find(x => x.id === tk.hid); if (h) h.done = true;
  go(TASKS[tk.key].done, {}, { replace: true });
}
const stepText = () => S.task ? S.task.steps[S.task.idx] : '';
function stepPanel(extra, noAll) {
  const tk = S.task;
  return `<div class="steppanel">${progress(tk.idx, tk.steps.length)}
    ${noAll ? `<div class="steptext">${esc(stepText())}</div>` : `<button class="steptext" data-a="go" data-to="allsteps">${esc(stepText())}<span class="see">${ic('list')}See all steps</span></button>`}${extra || ''}</div>`;
}
const stepActions = () => {
  const tk = S.task; const last = tk.idx === tk.steps.length - 1;
  return `<button class="btn sec" data-a="stepPrev" ${tk.idx === 0 ? 'disabled' : ''}>${ic('left')}<span>Back</span></button>
          <button class="btn pri" data-a="stepNext"><span>${last ? 'Finish' : 'Next'}</span>${ic(last ? 'check' : 'right')}</button>`;
};

/* ---------------- drawings ---------------- */
const ARROW = '<svg viewBox="0 0 60 36"><path d="M2 18 L22 2 V11 H58 V25 H22 V34 Z" fill="#FFD400" stroke="#000" stroke-width="3" stroke-linejoin="round"/></svg>';
function kiosk(step, opts = {}) {
  const ar = !opts.plain;
  const tgt = (on, dir) => (ar && on) ? `<span class="ar-arrow ${dir || 'left'}">${ARROW}</span><span class="ar-badge">${step}</span>` : '';
  const B = (on, label, cls, dir) => `<div class="kbtn ${cls || ''} ${ar && on ? 'ar-t' : ''}">${label}${tgt(on, dir)}</div>`;
  let scr = '', scrHasT = ar && step <= 4;
  if (step === 1) scr = `<div class="kt">Welcome</div>${B(true, 'Buy Ticket', 'blue')}${B(false, 'Top Up Card')}${B(false, 'Language')}`;
  else if (step === 2) scr = `<div class="kt">Choose language</div>${B(false, 'Bahasa Melayu')}${B(true, 'English')}${B(false, '中文')}`;
  else if (step === 3) {
    const st = S.draft.station || 'Pasar Seni';
    const list = ['KL Sentral', 'Pasar Seni', 'Masjid Jamek', 'KLCC', 'Bangsar', 'Ampang Park'];
    if (!list.includes(st)) list[4] = st;
    scr = `<div class="kt">Choose station</div><div class="kgrid ${scrHasT ? 'has-t' : ''}">${list.map(s => B(s === st, esc(s))).join('')}</div>`;
  }
  else if (step === 4) scr = `<div class="kt">How many tickets?</div><div class="kgrid4 ${scrHasT ? 'has-t' : ''}">${['1', '2', '3', '4'].map(n => B(n === '1', n, '', 'down')).join('')}</div>`;
  else if (step === 5) scr = `<div class="kt">${esc(S.draft.station || 'Pasar Seni')} · 1 ticket</div><div class="kbtn" style="flex:2;font-size:3.3cqh">Please pay<br>RM 2.10</div>`;
  else scr = `<div class="kt">Thank you!</div><div class="kbtn" style="flex:2">Please take your token and change</div>`;
  const notesT = ar && step === 5, trayT = ar && step === 6;
  return `<div class="kiosk ${ar ? 'ar-on' : ''} ${opts.cls || ''}"><div class="kbody"></div><div class="khead">LRT TICKET MACHINE</div>
    <div class="kpart kscreen ${scrHasT ? 'has-t' : ''}">${scr}</div>
    <div class="kpart kslot knotes ${notesT ? 'ar-t' : ''}">NOTES<span class="slit"></span>${notesT ? `<span class="ar-arrow right">${ARROW}</span><span class="ar-badge">5</span>` : ''}</div>
    <div class="kpart kslot kcoins">COINS<span class="slit" style="width:30%"></span></div>
    <div class="kpart kslot kcard">CARD</div>
    <div class="kpart kkeys">${'<i></i>'.repeat(8)}</div>
    <div class="kpart ktray ${trayT ? 'ar-t' : ''}">${step === 6 ? '<span class="tok"></span>' : ''}TOKEN &amp; CHANGE${trayT ? `<span class="ar-arrow down">${ARROW}</span><span class="ar-badge">6</span>` : ''}</div></div>`;
}
const camBanner = (txt, extra, cls) => `<div class="cam-banner ${cls || ''}"><span class="rec"></span><span class="grow">${txt}</span>${extra || `<button data-a="stopcam">Stop camera</button>`}</div>`;
const brackets = '<div class="brackets"><i></i><i></i><i></i><i></i></div>';

/* screenshots: fields with data-f can be hidden by the Privacy Shield */
const SENS = { klinik1: ['ic', 'phone'], klinik2: [], klinik3: ['ic'], bill: ['acct', 'addr'], sms: [] };
const SENS_LABEL = { ic: 'IC number', phone: 'Phone number', acct: 'Account number', addr: 'Home address', name: 'Your name', x1: 'Selected text', x2: 'Selected text', x3: 'Selected text' };
function F(f, inner, o, tag = 'div', cls = '') {
  const hidden = o.hidden && o.hidden.has(f);
  const tg = o.targets && o.targets[f];
  return `<${tag} class="${cls} ${hidden ? 'sens-hidden' : ''} ${o.shown && o.shown.has(f) ? 'sens-shown' : ''} ${tg ? 'g-t' : ''} ${o.interactive ? 'tapable' : ''}" data-f="${f}" ${o.interactive ? 'data-a="shieldtap"' : ''}>${inner}${tg ? `<span class="g-badge">${tg}</span>` : ''}</${tag}>`;
}
function shotInner(kind, o = {}) {
  if (kind === 'klinik1') return `<div class="kc-head">KlinikCare</div><div class="kc-body">
     ${F('name', 'Hello, Tan Ah Kow', o, 'div', '')}
     <div class="kc-prof">${F('ic', 'IC 560812-10-5521', o)}${F('phone', 'Phone 012-345 6789', o)}</div>
     <div class="kc-grid">${F('book', '<span class="kci"></span>Book Appointment', o, 'div', 'kc-b')}${F('rec', '<span class="kci"></span>My Records', o, 'div', 'kc-b')}${F('medb', '<span class="kci"></span>Medicine', o, 'div', 'kc-b')}${F('pay', '<span class="kci"></span>Payments', o, 'div', 'kc-b')}</div>
     </div><div class="kc-nav"><span>Home</span><span>Clinics</span><span>Profile</span></div>`;
  if (kind === 'klinik2') {
    let cal = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span style="font-weight:700">${d}</span>`).join('');
    for (let d = 1; d <= 21; d++) cal += d === 12 ? F('d12', '12', o, 'span', 'av') : `<span class="${[9, 10, 15, 16].includes(d) ? 'av' : ''}">${d}</span>`;
    return `<div class="kc-head">Book Appointment</div><div class="kc-body"><div style="font-weight:700">December 2026</div><div class="kc-cal">${cal}</div>
      <div class="kc-times">${F('t9', '9:00 AM', o, 'div', 'kc-t')}${F('t1030', '10:30 AM', o, 'div', 'kc-t')}${F('t2', '2:00 PM', o, 'div', 'kc-t')}</div>
      <div class="kc-cta" style="opacity:.6">Continue</div></div>`;
  }
  if (kind === 'klinik3') return `<div class="kc-head">Confirm booking</div><div class="kc-body">
      <div class="kc-prof"><b>Dr Lim Wei Ling</b><br>Klinik Taman Melati<br>12 Dec 2026 · 10:30 AM</div>
      <div class="kc-prof">Patient: Tan Ah Kow${F('ic', 'IC 560812-10-5521', o)}</div>
      ${F('confirm', 'Confirm Booking', o, 'div', 'kc-cta')}</div>`;
  if (kind === 'bill') return `<div class="paper"><div class="ph">Syarikat Air Taman Melati</div><div style="font-weight:700">WATER BILL · NOVEMBER 2026</div>
      ${F('name', 'Name: Tan Ah Kow', o)}${F('addr', 'No. 12, Jalan Melati 3, 47000', o)}${F('acct', 'Account no: 4402 1187 5530', o)}
      <div>Amount due:</div><div class="amt">RM 38.40</div><div>Pay by: <b>15 Dec 2026</b></div><div class="bar"></div></div>`;
  if (kind === 'sms') return `<div class="sms-head">+60 11-2345 8890</div><div class="sms-b">${F('x1', 'MyPos Express: Your parcel is on hold due to unpaid tax RM2.50.', o)} ${F('x2', 'Pay within 24 hours or it will be returned:', o)} ${F('x3', '<span class="lnk">http://mypos-redeliver.top</span>', o)}</div>`;
  return '';
}
const shot = (kind, o = {}, cls = '') => `<div class="shotwrap"><div class="shot ${cls}"><div class="shot-in">${shotInner(kind, o)}</div></div></div>`;

/* avatar (original character) */
const AVATAR = `<svg viewBox="0 0 72 96"><ellipse cx="34" cy="91" rx="17" ry="4" fill="rgba(0,0,0,.25)"/>
 <path d="M52 34V8" stroke="#2b3a38" stroke-width="2.4"/><path d="M52 8l15 5.5-15 5.5z" fill="#FFD400" stroke="#2b3a38" stroke-width="1.5"/>
 <path d="M34 10c13.5 0 21 10.5 21 25v30c0 11-9 20-21 20S13 76 13 65V35C13 20.5 20.5 10 34 10z" fill="#12A089" stroke="#074B47" stroke-width="2.4"/>
 <path d="M18 30c4-9 9-13 16-13s12 4 16 13" fill="#0E8A76" opacity=".5"/>
 <circle cx="26.5" cy="38" r="6" fill="#fff"/><circle cx="41.5" cy="38" r="6" fill="#fff"/><circle cx="27.5" cy="39" r="3" fill="#14211F"/><circle cx="42.5" cy="39" r="3" fill="#14211F"/>
 <path d="M27 50q7 6 14 0" stroke="#14211F" stroke-width="2.8" fill="none" stroke-linecap="round"/>
 <path d="M14 58h40v8H14z" fill="#FFD400" stroke="#074B47" stroke-width="1.5"/><path d="M44 66l3 10-8-10z" fill="#FFD400" stroke="#074B47" stroke-width="1.5"/>
 <path d="M55 46l7-8" stroke="#074B47" stroke-width="5" stroke-linecap="round"/></svg>`;

/* ---------------- navigation simulation ---------------- */
const WP = [
  { x: 50, y: 144, text: 'Walk straight. Follow me.', dist: 350, dir: 'up' },
  { x: 50, y: 114, text: 'Busy road ahead. Cross at the traffic light.', dist: 290, dir: 'warn', busy: true },
  { x: 50, y: 92, text: 'Keep walking straight.', dist: 230, dir: 'up' },
  { x: 50, y: 66, text: 'Turn left after the bakery.', dist: 150, dir: 'left' },
  { x: 24, y: 66, text: 'Walk straight. Your destination is at the end of this road.', dist: 90, dir: 'up' },
  { x: 24, y: 28, text: 'You have arrived.', dist: 0, dir: 'up', arrive: true }];
const DEST = { home: { name: 'Home', arrive: 'You have arrived home.', label: 'Home' }, lrt: { name: 'Pasar Seni LRT station', arrive: 'You have arrived at Pasar Seni LRT station.', label: 'LRT station' }, clinic: { name: 'Klinik Kesihatan Taman Melati', arrive: 'You have arrived at the clinic.', label: 'Klinik' } };
let navTimer = null;
function stopNav() { clearTimeout(navTimer); navTimer = null; if (S.nav) S.nav.running = false; }
const pos = (x, y) => `left:${x}%;top:${(y / 150) * 100}%`;
function mapHTML() {
  const n = S.nav; const w = n.wrongPos || WP[n.i]; const me = n.mePos || WP[Math.max(0, n.i - 1)];
  const d = DEST[n.dest];
  return `<div class="map3d" id="map3d"><div class="plane">
   <svg viewBox="0 0 100 150" preserveAspectRatio="none">
    <rect width="100" height="150" fill="#EAE4D3"/>
    <rect x="4" y="4" width="14" height="52" fill="#F3E7D2"/><rect x="30" y="4" width="16" height="22" fill="#CFE6C8"/><rect x="30" y="30" width="16" height="28" fill="#F3E7D2"/>
    <rect x="58" y="4" width="38" height="50" fill="#CFE6C8"/><rect x="58" y="74" width="38" height="22" fill="#F3E7D2"/><rect x="4" y="74" width="40" height="22" fill="#F3E7D2"/>
    <rect x="4" y="118" width="40" height="30" fill="#F3E7D2"/><rect x="58" y="118" width="38" height="30" fill="#CFE6C8"/>
    <rect x="46" y="58" width="8" height="92" fill="#fff"/><rect x="18" y="60" width="36" height="8" fill="#fff"/><rect x="20" y="10" width="8" height="58" fill="#fff"/>
    <rect x="0" y="100" width="100" height="12" fill="#8E9A98"/><path d="M0 106h100" stroke="#fff" stroke-width=".6" stroke-dasharray="3 3"/>
    ${[0, 1, 2, 3, 4].map(k => `<rect x="${46.5 + k * 1.6}" y="100" width=".9" height="12" fill="#fff"/>`).join('')}
    <polyline points="50,146 50,66 24,66 24,26" fill="none" stroke="#1A4D2E" stroke-width="3" stroke-linejoin="round" stroke-dasharray="4 2.4" opacity=".9"/>
   </svg>
   <div class="upright" style="${pos(64, 70)}"><span class="maplabel">Bakery</span></div>
   <div class="upright" style="${pos(74, 92)}"><span class="maplabel">Restoran Seri Melati</span></div>
   <div class="upright" style="${pos(84, 112)}"><span class="maplabel busy">⚠ Busy road</span></div>
   <div class="upright" style="${pos(24, 24)}"><span class="maplabel dest">📍 ${d.label}</span></div>
   <div class="upright medot" id="meDot" style="${pos(me.x, me.y + 6)}"><i></i></div>
   <div class="upright avatar ${n.paused ? 'stop' : ''} ${n.wrong ? 'turned' : ''}" id="avatar" style="${pos(w.x, w.y)}">${AVATAR}</div>
  </div></div>`;
}
function streetHTML() {
  const n = S.nav; const w = WP[n.i];
  const busy = w.busy, left = w.dir === 'left', near = n.i >= 3;
  const arrows = left
    ? `<path d="M195 400 C195 330 190 300 120 290" fill="none" stroke="#FFD400" stroke-width="22" stroke-linecap="round" opacity=".9"/><path d="M128 266 L92 291 L130 312 Z" fill="#FFD400"/>`
    : `<path d="M170 395 L195 345 L220 395" fill="none" stroke="#FFD400" stroke-width="14" stroke-linejoin="round" opacity=".95"/><path d="M178 340 L195 305 L212 340" fill="none" stroke="#FFD400" stroke-width="10" stroke-linejoin="round" opacity=".8"/>`;
  return `<div class="street" id="street"><svg class="scene" viewBox="0 0 390 420" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8EC5E6"/><stop offset="1" stop-color="#D7ECF5"/></linearGradient></defs>
    <rect width="390" height="420" fill="url(#sky)"/>
    <rect x="150" y="120" width="90" height="70" fill="#C9D5D9"/><rect x="165" y="105" width="30" height="85" fill="#B7C6CC"/>
    <polygon points="0,40 150,150 150,215 0,300" fill="#E9D6B5"/><polygon points="0,40 150,150 150,160 0,70" fill="#C98F5B"/>
    <polygon points="390,30 240,150 240,215 390,300" fill="#D6E2D0"/><polygon points="390,30 240,150 240,160 390,60" fill="#6E9C7A"/>
    ${[0, 1, 2].map(k => `<rect x="${20 + k * 40}" y="${120 + k * 12}" width="22" height="${40 - k * 8}" fill="#9DB7C4" opacity=".8" transform="skewY(${18 - k * 2})"/>`).join('')}
    <rect x="30" y="${near ? 150 : 170}" width="${near ? 80 : 112}" height="26" rx="5" fill="#1A4D2E"/><text x="${near ? 70 : 86}" y="${near ? 168 : 188}" font-size="12" fill="#fff" text-anchor="middle" font-family="Arial" font-weight="700">${near ? 'BAKERY' : 'SERI MELATI'}</text>
    <polygon points="150,215 240,215 390,420 0,420" fill="#7D8886"/><polygon points="0,300 150,215 150,222 0,330" fill="#CBD3CF"/><polygon points="390,300 240,215 240,222 390,330" fill="#CBD3CF"/>
    <path d="M195 220 V420" stroke="#fff" stroke-width="5" stroke-dasharray="22 18" opacity=".7"/>
    ${busy ? `${[0, 1, 2, 3, 4, 5, 6].map(k => `<rect x="${60 + k * 40}" y="330" width="22" height="40" fill="#fff" opacity=".9"/>`).join('')}<rect x="300" y="200" width="8" height="120" fill="#333"/><rect x="290" y="170" width="28" height="56" rx="6" fill="#222"/><circle cx="304" cy="186" r="8" fill="#E53935"/><circle cx="304" cy="210" r="8" fill="#555"/>` : arrows}
   </svg>
   <div class="avatar ${n.paused ? 'stop' : ''} ${n.wrong ? 'turned' : ''} ${near ? 'far' : ''}" id="avatar">${AVATAR}</div></div>`;
}
function navPanel() {
  const n = S.nav; const w = WP[n.i];
  let text = n.wrong ? 'This is the wrong way. Let\'s go back this way.' : w.text;
  if (w.arrive) text = DEST[n.dest].arrive;
  const dir = n.wrong ? 'left' : w.dir;
  const icn = dir === 'warn' ? 'alert' : dir === 'left' ? 'turnleft' : 'up';
  return `<div class="instr"><div class="dir ${dir === 'warn' || n.wrong ? 'warn' : ''}">${ic(icn)}</div><div><div class="itext" id="navText">${esc(text)}</div>
    <div class="dist">${w.dist ? `${w.dist} m to ${DEST[n.dest].name}` : 'Destination reached'}</div></div></div>
    ${w.busy && !n.wrong ? `<div class="small-note" style="margin-top:8px;color:#4d3b00">${ic('alert')}<span>Wait for the green man. I cannot tell if it is safe, so always look yourself.</span></div>` : ''}`;
}
function navTick() {
  const n = S.nav; if (!n || !n.running) return;
  if (n.wrong === 'pending') {
    n.wrong = true; n.paused = true; n.wrongPos = { x: WP[n.i].x + 16, y: WP[n.i].y };
    refreshNav(); speak("This is the wrong way. Let's go back this way.");
    navTimer = setTimeout(() => { n.wrong = false; n.paused = false; n.wrongPos = null; refreshNav(); navTimer = setTimeout(navTick, 2400); }, 3200);
    return;
  }
  if (n.i >= WP.length - 1) { stopNav(); go('n_done', {}, { replace: true }); return; }
  n.i++;
  const w = WP[n.i];
  n.paused = !!w.busy;
  refreshNav();
  speak(w.arrive ? DEST[n.dest].arrive : w.busy ? w.text + ' Wait for the green man, and always look at the road yourself.' : w.text);
  navTimer = setTimeout(navTick, w.busy ? 6500 : w.arrive ? 2600 : 3600);
}
function refreshNav() {
  if (S.cur.id !== 'n_nav') return;
  const n = S.nav;
  if (n.view === 'map') {
    const av = $('#avatar'), me = $('#meDot');
    const w = n.wrongPos || WP[n.i], m = WP[Math.max(0, n.i - 1)];
    if (av) { av.setAttribute('style', pos(w.x, w.y)); av.classList.toggle('stop', !!n.paused); av.classList.toggle('turned', !!n.wrong); }
    if (me) me.setAttribute('style', pos(m.x, m.y + 6));
  } else {
    const st = $('#street'); if (st) st.outerHTML = streetHTML();
  }
  const p = $('#navPanel'); if (p) p.innerHTML = navPanel();
}

/* ---------------- help summary for Notify ---------------- */
function helpSummary(ctx) {
  const u = S.user.short;
  if (ctx === 'arrived') return { msg: `${u} has arrived home safely.`, loc: 'Home — No. 12, Jalan Melati 3' };
  if (ctx === 'scam') return { msg: `${u} received a message that may be a scam (asks to pay RM2.50 parcel tax through a link). CareGuide says: likely a scam. Please check it with him.`, loc: 'Home — No. 12, Jalan Melati 3' };
  if (ctx === 'nav' || (S.nav && S.cur.id === 'n_nav')) return { msg: `${u} is walking to ${DEST[(S.nav || { dest: 'home' }).dest].name} and may need help finding the way.`, loc: 'Jalan Melati 3, near Restoran Seri Melati' };
  if (S.task && !S.task.done) {
    const loc = S.task.key === 'ticket' ? 'Pasar Seni LRT station' : 'Home — No. 12, Jalan Melati 3';
    return { msg: `${u} needs help with: ${S.task.title}. He is stuck on step ${S.task.idx + 1} of ${S.task.steps.length}: "${S.task.steps[S.task.idx]}"`, loc };
  }
  return { msg: `${u} would like some help. Please call him when you can.`, loc: 'Home — No. 12, Jalan Melati 3' };
}

/* ================================================================
   SCREENS
   ================================================================ */
const SC = {};

/* ---------- welcome / sign up / sign in ---------- */
SC.welcome = {
  title: 'Welcome', top: 'none', flush: true,
  render: () => `<div class="welcome"><div class="logo">${ic('heart')}</div><h1>CareGuide</h1><p class="lead">Help when you need it,<br>one step at a time.</p>
     <p class="muted">Talk to me on any page. I can show you where to tap, guide you at machines, and help you find your way.</p></div>`,
  actions: () => `<button class="btn pri" data-a="go" data-to="signup">${ic('plus')}<span>I am new — Sign up</span></button>
     <button class="btn sec" data-a="go" data-to="signin">${ic('user')}<span>I have used CareGuide before</span></button>`,
  summary: () => 'Welcome to CareGuide. If you are new, tap "I am new, Sign up". If you have used CareGuide before, tap the second button.'
};
SC.signup = {
  title: 'Sign up', top: 'nohome',
  render: () => `<div class="h2">Let's get started</div><p class="lead">No password needed. We will send you a code by SMS.</p>
    <label class="field"><span>Your name</span><input data-bind="signup.name" value="${esc(S.draft.signup.name || '')}" placeholder="e.g. Tan Ah Kow" autocomplete="off"></label>
    <label class="field"><span>Phone number</span><input data-bind="signup.phone" inputmode="numeric" value="${esc(S.draft.signup.phone || '')}" placeholder="012-345 6789" autocomplete="off"></label>
    <p class="muted" id="needMsg">Please fill in both boxes.</p>`,
  actions: () => `<button class="btn pri" data-a="signupNext" data-needs="signup.name,signup.phone"><span>Next</span>${ic('right')}</button>`,
  summary: () => 'This page is for signing up. Type your name and your phone number, then tap Next. You do not need a password.'
};
SC.signin = {
  title: 'Welcome back', top: 'nohome',
  render: p => `<div class="big-ico blue">${ic('phone')}</div><div class="h2 center">Is this your phone number?</div>
    <p class="lead center" style="font-size:1.5rem;font-weight:700">${S.user.phone}</p>
    ${p.other ? `<label class="field"><span>Your phone number</span><input data-bind="signup.phone" inputmode="numeric" placeholder="012-345 6789"></label>` : ''}`,
  actions: p => p.other ? `<button class="btn pri" data-a="go" data-to="code" data-p='{"returning":true}' data-needs="signup.phone">${ic('send')}<span>Send me a code</span></button>`
    : `<button class="btn pri" data-a="go" data-to="code" data-p='{"returning":true}'>${ic('check')}<span>Yes, send me a code</span></button>
       <button class="btn sec" data-a="signinOther">${ic('edit')}<span>No, use another number</span></button>`,
  summary: () => 'Check if this is your phone number. If yes, we will send you a 6 digit code by SMS.'
};
SC.code = {
  title: 'Enter code', top: 'nohome',
  render: p => `<div class="big-ico">${ic('msg')}</div><div class="h2 center">Enter the 6-digit code</div>
    <p class="lead center">We sent it by SMS to <b>${esc(S.draft.signup.phone || S.user.phone)}</b>.</p>
    <div class="code-boxes" id="codeBoxes">${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" maxlength="1" aria-label="Digit ${i + 1}" data-ci="${i}">`).join('')}</div>
    <div id="codeMsg">${p.resent ? notice('ok', 'New code sent ✓') : ''}</div>
    <div class="center"><button class="linkbtn" data-a="resend">Send the code again</button></div>
    <p class="muted center">Demo: type any 6 numbers.</p>`,
  actions: p => `<button class="btn pri" data-a="codeNext" data-ret="${p.returning ? 1 : 0}"><span>Next</span>${ic('right')}</button>`,
  summary: () => 'Type the 6 numbers from the SMS we sent you, then tap Next. If you did not get it, tap "Send the code again".'
};

/* ---------- first-time setup ---------- */
const SETUP_N = 5;
SC.setup1 = {
  title: 'Set up CareGuide', top: 'nohome',
  render: () => `${progress(0, SETUP_N)}<div class="h2">Choose your language</div>
    <div class="h3" style="margin-top:10px">Words on the screen</div>${scriptPicker()}
    <div class="h3" style="margin-top:18px">Languages you speak</div>${languagesBlock('setup')}
    <p class="small-note" style="margin-top:14px">${ic('gear')}<span>You can change this later in Settings.</span></p>`,
  actions: () => `<button class="btn pri" data-a="setupLangNext"><span>Next</span>${ic('right')}</button>`,
  summary: () => S.langStep === 'heard' ? `Choose the language for the words on the screen. I heard you speak ${S.speaks.map(plainName).concat(S.speaksOther).join(', ')}. If I missed one, tap Add a language. Then tap Next.` : 'Choose the language for the words on the screen. Then tap the button and say "I am hungry right now" in your own way, using your dialect or mixing languages. Or type it. Then tap Next.'
};
SC.setup2 = {
  title: 'Set up CareGuide', top: 'nohome',
  render: () => `${progress(1, SETUP_N)}<div class="h2">How big should the words be?</div>
    ${radio(S.size === 'normal', 'Normal', 'setSize', 'data-v="normal"')}${radio(S.size === 'large', 'Large', 'setSize', 'data-v="large"')}${radio(S.size === 'xl', 'Extra large', 'setSize', 'data-v="xl"')}
    <div class="preview-box">This is how your words will look.</div>`,
  actions: () => `<button class="btn pri" data-a="go" data-to="setup3"><span>Next</span>${ic('right')}</button>`,
  summary: () => `Choose how big the words should be. The words change straight away so you can see. Now it is ${SIZE_NAME[S.size]}.`
};
SC.setup3 = {
  title: 'Set up CareGuide', top: 'nohome',
  render: () => `${progress(2, SETUP_N)}<div class="h2">How do you want to talk to me?</div><p class="muted">The talk button is at the bottom of every page.</p>
    ${radio(S.talk === 'hold', 'Hold to Talk', 'setTalk', 'data-v="hold"', 'Press and hold while you talk, then let go. Like a walkie-talkie.')}
    ${radio(S.talk === 'tap', 'Tap to Talk', 'setTalk', 'data-v="tap"', 'Tap once to start and tap again to stop. Easier if holding is hard.')}`,
  actions: () => `<button class="btn pri" data-a="go" data-to="setup4"><span>Next</span>${ic('right')}</button>`,
  summary: () => 'Choose how you want to talk to me. Hold to Talk means you press and hold the button while you talk. Tap to Talk means you tap once to start and once to stop.'
};
SC.setup4 = {
  title: 'Set up CareGuide', top: 'nohome',
  render: () => `${progress(3, SETUP_N)}<div class="h2">Add someone you trust</div><p class="muted">This person can help when you need it. You can do this later.</p>
    <p class="small-note">${ic('info')}<span>They get your help requests by SMS, with no app needed. To add medicine reminders for you, they install CareGuide and link to your account.</span></p>
    <label class="field"><span>Name</span><input data-bind="tp.name" value="${esc((S.draft.tp || {}).name || '')}" placeholder="e.g. Mei" autocomplete="off"></label>
    <label class="field"><span>Phone number</span><input data-bind="tp.phone" inputmode="numeric" value="${esc((S.draft.tp || {}).phone || '')}" placeholder="012-345 6789"></label>
    <div class="field"><span>Relationship</span><div class="chips">${['Daughter', 'Son', 'Spouse', 'Friend', 'Neighbour', 'Caregiver'].map(r => `<button class="chip ${(S.draft.tp || {}).rel === r ? 'on' : ''}" data-a="tpRel" data-v="${r}">${r}</button>`).join('')}</div></div>`,
  actions: () => `<button class="btn pri" data-a="tpSave" data-needs="tp.name,tp.phone">${ic('check')}<span>Save and continue</span></button>
     <button class="btn sec" data-a="go" data-to="setup5"><span>Skip for now</span></button>`,
  summary: () => 'You can add a family member or friend you trust. Type their name and phone number and choose the relationship. Or tap Skip for now.'
};
SC.setup5 = {
  title: 'Set up CareGuide', top: 'nohome',
  render: () => `${progress(4, SETUP_N)}<div class="big-ico blue">${ic('spark')}</div><div class="h2 center">Can I learn how you like to be helped?</div>
    <ul class="bullets"><li>${ic('check')}<span>I learn the words you often use, like "ubat" for medicine.</span></li>
    <li>${ic('check')}<span>I remember if you like short or detailed answers.</span></li>
    <li>${ic('lock')}<span>You can see and delete what I remember in Settings at any time.</span></li></ul>`,
  actions: () => `<button class="btn pri" data-a="setupDone" data-v="1">${ic('check')}<span>Yes, allow</span></button>
     <button class="btn sec" data-a="setupDone" data-v="0"><span>Not now</span></button>`,
  summary: () => 'I can slowly learn how you like to be helped, for example the words you often use. You can delete this any time in Settings. Tap Yes, allow, or Not now.'
};

/* ---------- home ---------- */
SC.home = {
  title: 'Home', top: 'home',
  render: () => {
    const m = mainContact();
    let h = '<div class="home-cards">';
    if (S.notify) {
      const c = contact(S.notify.c);
      h += `<div class="card blue compact"><div class="medcard"><div class="ic">${ic('bell')}</div><div class="grow"><b>You notified ${esc(c.name)}</b><div class="muted">SMS sent at ${S.notify.at}. ${esc(c.name)} will call you.</div></div></div>
        <div class="btn-row" style="margin-top:10px"><button class="btn sec-blue small" data-a="call" data-c="${c.id}">${ic('phone')}<span>Call ${esc(c.name)}</span></button><button class="btn sec small" data-a="notifyOk">${ic('check')}<span>OK</span></button></div></div>`;
    }
    if (S.task && !S.task.done) {
      h += `<button class="card tint compact contcard" data-a="continueTask"><span class="grow"><span class="label-sm">${t('cont')}</span><b>${esc(S.task.short)}</b><span class="muted">Step ${S.task.idx + 1} of ${S.task.steps.length}</span></span>
        <span class="btn pri small inline">${t('contbtn')}${ic('right')}</span></button>`;
    }
    const nm = S.meds.filter(x => !x.taken).sort((a, b) => a.sort - b.sort)[0];
    h += `<div class="card compact"><div class="medcard"><div class="ic">${ic('pill')}</div><div class="grow"><div class="label-sm">${t('nextmed')}${nm && nm.by ? ` · Added by ${nm.by}` : ''}</div>
      ${nm ? `<div class="h3" style="margin:2px 0 0">${nm.time} — ${esc(nm.name)}</div>` : `<div class="h3" style="margin:2px 0">All medicine taken today ✓</div>`}</div></div>
      ${nm ? `<button class="btn okb small" style="margin-top:10px" data-a="takeMed" data-id="${nm.id}">${ic('check')}<span>${t('taken')}</span></button>` : ''}</div>`;
    const tiles = [['m_dest', 'kiosk', 't1', t('machine'), 'AR'], ['a_choose', 'phoneapp', 't2', t('app')], ['p_choose', 'camera', 't3', t('photo')], ['s_choose', 'shield', 't4', t('scam')], ['n_dest', 'map', 't5', t('way'), 'AR'], ['med', 'pill', 't6', t('med')]];
    h += `<div class="tiles">${tiles.map(x => `<button class="tile" data-a="go" data-to="${x[0]}"><span class="ti ${x[2]}">${ic(x[1])}</span><span class="tl">${x[3]}${x[4] ? `<span class="tag yellow ar-tag">${x[4]}</span>` : ''}</span>${ic('chev')}</button>`).join('')}</div>`;
    return h + '</div>';
  },
  actions: () => `<button class="btn help help-btn" data-a="go" data-to="h_main">${ic('users')}<span>${t('help')}</span></button>`,
  summary: () => {
    const nm = S.meds.filter(x => !x.taken).sort((a, b) => a.sort - b.sort)[0];
    return `This is your Home page. ${nm ? `Your next medicine is ${nm.name} at ${nm.time}.` : 'You have taken all your medicine today.'} You can get help with a machine, with an app on your phone, take a photo of something, check if a message is a scam, find your way, or see your medicine. The orange button at the bottom is to get help from ${mainContact().name}. You can also hold the talk button and just tell me what you need.`;
  },
  suggest: ['Make the words bigger', 'Help me use the ticket machine', 'Take me home', 'Is this message a scam?', 'How did I buy the ticket last time?']
};

/* ---------- step screens (shared) ---------- */
SC.allsteps = {
  title: 'All steps', top: 'std',
  render: () => {
    const tk = S.task; if (!tk) return notice('info', 'There are no steps right now.');
    return `<div class="h2">${esc(tk.title)}</div><ul class="slist">${tk.steps.map((s, i) => `<li class="${i < tk.idx ? 'done' : i === tk.idx ? 'cur' : ''}"><span class="n">${i < tk.idx ? ic('check') : i + 1}</span><span>${esc(s)}${i === tk.idx ? '<br><span class="tag here">You are here</span>' : ''}</span></li>`).join('')}</ul>`;
  },
  actions: () => S.task ? `<button class="btn pri" data-a="back">${ic('left')}<span>Back to my step</span></button>` : '',
  summary: () => S.task ? `These are all the steps for ${S.task.title}. You are on step ${S.task.idx + 1} of ${S.task.steps.length}.` : 'There are no steps right now.',
  key: () => S.task ? S.task.steps.map((s, i) => `Step ${i + 1}. ${s}`).join(' ') : ''
};
SC.steps = {
  title: () => S.task ? S.task.short : 'Steps', top: 'task', row: true,
  render: () => `${progress(S.task.idx, S.task.steps.length)}<div class="bigstep"><div class="num">${S.task.idx + 1}</div>
     ${S.task.key === 'ticket' ? `<div class="steptext">${esc(stepText())}</div>` : `<button class="steptext" data-a="go" data-to="allsteps">${esc(stepText())}<span class="see">${ic('list')}See all steps</span></button>`}</div>
     ${S.task.key === 'ticket' ? `<button class="btn sec-blue" data-a="retryCam">${ic('camera')}<span>Try the camera again</span></button>` : ''}
     <p class="small-note" style="margin-top:14px">${ic('info')}<span>CareGuide can make mistakes. If unsure, ask ${mainContact().name}.</span></p>`,
  actions: stepActions,
  mount: announceStep,
  summary: () => `You are on step ${S.task.idx + 1} of ${S.task.steps.length}. Tap Next when you are ready, or Back to go back.`,
  key: () => stepText(),
  suggest: ['Next', 'Repeat', 'Show me all the steps', 'Make the words bigger']
};

/* ---------- Help with a Machine (AR) ---------- */
SC.m_dest = {
  title: 'Help with a Machine', top: 'std',
  render: () => `<div class="card tint" style="display:flex;gap:12px;align-items:center"><span class="big-ico" style="margin:0;width:60px;height:60px;background:#fff">${ic('kiosk')}</span><div><b>LRT / MRT ticket machine</b><div class="muted">I will show you which button to press.</div></div></div>
    <a class="btn sec" href="webar.html" style="text-decoration:none">Try live AR camera (training demo)</a><div class="h2">Where are you going?</div>
    <div class="chips">${['Pasar Seni', 'KL Sentral', 'Masjid Jamek', 'KLCC'].map(s => `<button class="chip ${S.draft.station === s ? 'on' : ''}" data-a="pickStation" data-v="${s}">${S.draft.station === s ? ic('check') : ''}${s}</button>`).join('')}</div>
    <label class="field"><span>Or type your station</span><input data-bind="stationTyped" value="${esc(S.draft.stationTyped || '')}" placeholder="e.g. Bukit Bintang" autocomplete="off"></label>
    <p class="muted">Or hold the talk button and say it.</p>
    <button class="linkbtn" data-a="go" data-to="p_choose">Another kind of machine? Take a photo instead</button>`,
  actions: () => `<button class="btn pri" data-a="machineStart" data-needsany="station,stationTyped"><span>Next</span>${ic('right')}</button>`,
  summary: () => 'Here I help you use a ticket machine. Choose the station you are going to, then tap Next. Then point your camera at the machine and I will show you which button to press.'
};
SC.perm = {
  title: 'Permission', top: 'std',
  render: p => {
    const k = PERM[p.kind];
    return `<div class="big-ico blue">${ic(k.icon)}</div><div class="h2 center">${k.q}</div><ul class="bullets">${k.points.map(x => `<li>${ic(x[0])}<span>${x[1]}</span></li>`).join('')}</ul>`;
  },
  actions: p => `<button class="btn pri" data-a="permYes">${ic('check')}<span>Yes, start</span></button><button class="btn sec" data-a="back">${ic('x')}<span>No, go back</span></button>`,
  summary: p => `I am asking for your permission. ${PERM[p.kind].q} ${PERM[p.kind].points.map(x => x[1]).join(' ')} Tap Yes, start, or No, go back.`
};
const PERM = {
  camera_machine: { icon: 'camera', q: 'Let CareGuide see your camera?', perm: 'camera', points: [['kiosk', 'I use the camera to find the buttons on the machine.'], ['shieldok', 'A picture is only sent when I need to work out the next step. Private details are hidden first.'], ['lock', 'Nothing is saved. You can stop at any time.']] },
  camera_photo: { icon: 'camera', q: 'Let CareGuide use your camera?', perm: 'camera', points: [['camera', 'You take one photo of what you need help with.'], ['shieldok', 'You check the photo and hide private details before sending.'], ['lock', 'The photo is deleted after your help session.']] },
  screen: { icon: 'screen', q: 'Let CareGuide see your screen and hear you?', perm: 'screen', points: [['screen', 'I can see your screen while sharing is on.'], ['mic', 'Your microphone turns on too, so you can just talk to me.'], ['shieldok', 'Passwords and private boxes are hidden.'], ['x', 'Tap "Stop sharing" to turn off both at any time.']] },
  location: { icon: 'pin', q: 'Let CareGuide use your location and camera?', perm: 'location', points: [['pin', 'Your location is used to guide you while you walk.'], ['camera', 'The camera is only used if you choose "Camera view".'], ['lock', 'Your location is not saved and not shared unless you choose to notify someone.']] }
};
function withPerm(kind, next, np) {
  if (S.permAsk[PERM[kind].perm]) go('perm', { kind, next, np: np || {} });
  else go(next, np || {});
}
SC.m_scan = {
  title: 'Point at the machine', top: 'std', flush: true,
  render: () => `<div class="cam station" id="scanCam">${camBanner('Demo camera · Simulated')}${brackets}<div id="kioskSlot" style="height:100%;width:100%;display:flex;align-items:center;justify-content:center"></div>
     <div class="cam-pill" id="scanPill">Point your phone at the ticket machine</div></div>`,
  actions: () => `<button class="btn pri" data-a="scanStart" id="scanStartBtn" disabled>${ic('right')}<span>Start</span></button>`,
  mount: () => {
    later(() => {
      const slot = $('#kioskSlot'); if (!slot) return;
      slot.innerHTML = kiosk(1, { plain: true, cls: 'fade-in' });
      const pill = $('#scanPill'); pill.textContent = 'Demo: ticket machine found'; pill.classList.add('ok');
      const b = $('#scanStartBtn'); if (b) b.disabled = false;
      speak("This is a simulated ticket machine. Let's start.");
      later(() => A.scanStart(), 2600);
    }, 1900);
  },
  summary: () => 'Point your phone camera at the ticket machine. When I find it, I will start guiding you.'
};
SC.m_ar = {
  title: () => 'To ' + (S.draft.station || 'Pasar Seni'), top: 'task', flush: true, row: true,
  render: () => `<div class="cam station ar-cam">${camBanner('Demo camera · Simulated')}<div class="kzoom z${S.task.idx + 1}">${kiosk(S.task.idx + 1)}</div></div>
     ${stepPanel(`<div class="privline">${ic('lock')}<span>A picture is only sent when needed. Private details hidden. Not saved.</span></div>`, true)}`,
  actions: stepActions,
  mount: () => { S.task.screen = 'm_ar'; announceStep(); },
  summary: () => `I am showing you which button to press on the ticket machine. Look for the yellow arrow. You are on step ${S.task.idx + 1} of ${S.task.steps.length}. Tap Next when you have done it.`,
  key: () => stepText(),
  suggest: ['Next', 'Repeat', 'Go back a step', 'Notify Mei']
};
SC.m_lost = {
  title: 'Find the machine', top: 'task', flush: true,
  render: () => `<div class="cam station">${camBanner('Demo camera · Simulated')}<div class="lost-veil"></div>
     <div style="position:relative;z-index:4;padding:0 18px;width:100%">${notice('warn', "<b>I can't see the machine.</b><br>Please point your phone at the machine again.")}</div></div>`,
  actions: () => `<button class="btn pri" data-a="lostRetry">${ic('camera')}<span>Try again</span></button><button class="btn sec" data-a="useText">${ic('list')}<span>Use voice and text steps instead</span></button>`,
  mount: () => speak("I can't see the machine. Please point your phone at the machine again."),
  summary: () => "I can't see the ticket machine. Point your phone at it again and tap Try again. Or use voice and text steps without the camera."
};
SC.m_done = {
  title: 'Done', top: 'plain',
  render: () => `<div class="big-ico ok">${ic('check')}</div><div class="h2 center">You did it, ${S.user.short}!</div><p class="lead center">Your token is ready.</p>
     <div class="card tint"><b>Tip:</b> Tap your token on the gate to go in. Keep it — you need it to exit at ${esc(S.draft.station || 'Pasar Seni')}.</div>
     <p class="muted center">These steps are saved in your Help history.</p>`,
  actions: () => `<button class="btn pri" data-a="home">${ic('home')}<span>Back to Home</span></button>`,
  mount: () => speak(`You did it, ${S.user.short}! Your token is ready. Tap your token on the gate to go in.`),
  summary: () => 'You finished buying your ticket. Tap your token on the gate to go in, and keep it to exit.'
};

/* ---------- Help with an App ---------- */
SC.a_choose = {
  title: 'Help with an App', top: 'std',
  render: p => `${p.notice ? notice('ok', p.notice) : ''}<label class="field"><span>What do you want to do?</span><input value="Book a clinic appointment"></label>
    <div class="h3">How do you want to show me?</div>
    <button class="radio" data-a="go" data-to="a_gallery" style="min-height:96px"><span class="ti" style="color:var(--blue)">${ic('image')}</span><span class="rtxt">Send a screenshot <span class="tag green">Recommended</span><small>You choose exactly what I see.</small></span>${ic('chev')}</button>
    <button class="radio" data-a="shareStart" style="min-height:96px"><span class="ti" style="color:var(--teal)">${ic('screen')}</span><span class="rtxt">Share my screen live<small>I watch while you tap. Your microphone turns on too.</small></span>${ic('chev')}</button>`,
  summary: () => 'Here I help you with an app on your phone. Send me a screenshot and I will circle the button to tap. Or share your screen live and talk to me while you use the app.'
};
SC.a_gallery = {
  title: 'Choose a screenshot', top: 'std',
  render: () => `<p class="lead">Tap the screenshot you want help with.</p><div class="gallery">${['klinik1', 'g2', 'g3', 'g4', 'g5', 'g6'].map((g, i) => `
     <button class="gthumb ${S.draft.gsel === g ? 'on' : ''}" data-a="gsel" data-v="${g}" aria-label="Screenshot ${i + 1}">
       <span class="gt" style="background:${['#fff', '#DCE9F5', '#F5E6DC', '#E4F1DE', '#EEE', '#E9E4F5'][i]}">${i === 0 ? '<span style="background:#2E7D5B;height:18%;display:block"></span>' : ''}</span>
       <span class="lab">${['KlinikCare · Latest', 'Photos', 'Chat', 'Bank', 'Calendar', 'News'][i]}</span>${S.draft.gsel === g ? `<span class="tick">${ic('check')}</span>` : ''}</button>`).join('')}</div>`,
  actions: () => `<button class="btn pri" data-a="useShot" ${S.draft.gsel ? '' : 'disabled'}>${ic('check')}<span>Use this screenshot</span></button>`,
  summary: () => 'Choose the screenshot you want help with. The newest one is first. Then tap Use this screenshot.'
};
SC.shield = {
  title: 'Check before sending', top: 'std',
  render: p => {
    const sh = S.shield; const det = SENS[p.src];
    const list = det.length ? det.map(f => `<div class="toggle-row"><span class="grow">${SENS_LABEL[f]}<small>${sh.hidden.has(f) ? 'Hidden' : 'Shown'}</small></span>${sw(sh.hidden.has(f), 'shieldSw', `data-f="${f}"`)}</div>`).join('') : '';
    return `${det.length ? notice('info', `<b>I hid ${det.length} private detail${det.length > 1 ? 's' : ''}.</b> Tap any box to show or hide it. Tap any other text to hide it too.`, 'shieldok') : notice('ok', '<b>No private details found.</b> You can still tap any text to hide it.', 'shieldok')}
      <div class="shield">${shot(p.src, { hidden: sh.hidden, shown: sh.shown, interactive: true })}</div>
      ${list ? `<div class="card" style="padding:4px 16px">${list}</div>` : ''}
      <p class="small-note">${ic('lock')}<span>Only this picture is sent. It is deleted after your help session.</span></p>`;
  },
  actions: p => `<button class="btn pri col" data-a="shieldSend"><span style="display:flex;gap:8px;align-items:center">${ic('send')}Send to CareGuide</span><span class="desc">Hidden parts are never sent</span></button>
     <button class="btn sec" data-a="back">${ic('image')}<span>Choose another picture</span></button>`,
  summary: p => SENS[p.src].length ? `Before anything is sent, I hide private details. I hid your ${SENS[p.src].map(f => SENS_LABEL[f]).join(' and ')}. Tap a dark box to show it, or tap other text to hide it. Then tap Send to CareGuide.` : 'I did not find any private details in this picture. You can tap any text to hide it. Then tap Send to CareGuide.'
};
SC.a_guide = {
  title: () => S.task ? S.task.short : 'Help with an App', top: 'task', row: true,
  render: () => {
    const i = S.task.idx; const kinds = ['klinik1', 'klinik2', 'klinik3'];
    const targets = [{ book: '1 Tap here' }, { d12: '2a', t1030: '2b' }, { confirm: '3 Tap here' }][i];
    return `${progress(i, 3)}${i > 0 ? notice('ok', 'New screenshot received. Private details hidden.', 'shieldok') : ''}
      ${shot(kinds[i], { hidden: new Set(SENS[kinds[i]]), targets })}
      <div class="card"><button class="steptext" data-a="go" data-to="allsteps">${esc(stepText())}<span class="see">${ic('list')}See all steps</span></button></div>
      <div class="btn-row"><button class="btn sec-blue small" data-a="zoom">${ic('zoom')}<span>${S.zoom ? 'Zoom out' : "I can't find it"}</span></button><button class="btn sec small" data-a="notify" data-c="${mainContact().id}">${ic('bell')}<span>Notify ${mainContact().name}</span></button></div>`;
  },
  actions: stepActions,
  mount: () => { S.task.screen = 'a_guide'; applyZoom(); announceStep(); },
  summary: () => `This is your screenshot. I circled the button to tap in yellow. You are on step ${S.task.idx + 1} of 3. Tap it in your app, then tap Next to send me the next screenshot.`,
  key: () => stepText(),
  suggest: ['Next', 'Repeat', 'Show me all the steps', 'Notify Mei']
};
SC.a_share = {
  title: 'Sharing your screen', top: 'task', flush: true, row: true,
  render: () => {
    const i = S.task.idx; const kinds = ['klinik1', 'klinik2', 'klinik3'];
    const targets = [{ book: '1 Tap here' }, { d12: '2a', t1030: '2b' }, { confirm: '3 Tap here' }][i];
    return `<div class="sharewrap">${camBanner(`CareGuide can see your screen · ${S.mute ? 'Mic off' : 'Mic on'}`, `<button class="mute" data-a="mute">${ic(S.mute ? 'mic' : 'micoff')}${S.mute ? 'Unmute' : 'Mute'}</button><button data-a="stopShare">Stop sharing</button>`, 'wrap')}
      <div class="shot"><div class="shot-in">${shotInner(kinds[i], { hidden: new Set(SENS[kinds[i]]), targets })}</div></div></div>
      ${stepPanel(`<div class="privline">${ic(S.mute ? 'micoff' : 'mic')}<span>${S.mute ? 'Microphone is off.' : 'Just talk — "What do I press now?"'}</span></div>`)}`;
  },
  actions: stepActions,
  mount: () => { S.task.screen = 'a_share'; announceStep(); },
  summary: () => `You are sharing your screen and your microphone is ${S.mute ? 'off' : 'on'}. I circled the button to tap. To stop, tap Stop sharing at the top.`,
  key: () => stepText(),
  suggest: ['What do I press now?', 'Next', 'Show me all the steps']
};
SC.a_done = {
  title: 'Done', top: 'plain',
  render: () => `<div class="big-ico ok">${ic('check')}</div><div class="h2 center">Your appointment is booked</div>
    <div class="card tint center"><b>Dr Lim Wei Ling</b><br>Klinik Taman Melati<br><b>12 December 2026, 10:30 AM</b></div><p class="muted center">These steps are saved in your Help history.</p>`,
  actions: () => `<button class="btn pri" data-a="home">${ic('home')}<span>Back to Home</span></button>`,
  mount: () => speak('Well done. Your appointment with Dr Lim is booked for 12 December at 10:30 AM.'),
  summary: () => 'Your appointment is booked with Dr Lim on 12 December at 10:30 AM.'
};

/* ---------- Take a Photo ---------- */
SC.p_choose = {
  title: 'Take a Photo', top: 'std',
  render: () => `<p class="lead">For paper letters, bills, another phone, or anything in front of you.</p>
    <button class="radio" data-a="photoCam" data-doc="bill" style="min-height:96px"><span class="ti" style="color:var(--teal)">${ic('camera')}</span><span class="rtxt">Take a photo<small>Use the camera now.</small></span>${ic('chev')}</button>
    <button class="radio" data-a="go" data-to="p_gallery" style="min-height:96px"><span class="ti" style="color:var(--blue)">${ic('image')}</span><span class="rtxt">Choose from my photos<small>Use a photo you already took.</small></span>${ic('chev')}</button>`,
  summary: () => 'Take a photo of something you need help with, like a letter or a bill. Or choose a photo you already have.'
};
SC.p_gallery = {
  title: 'Choose a photo', top: 'std',
  render: () => `<p class="lead">Tap the photo you want help with.</p><div class="gallery">${['bill', 'q2', 'q3'].map((g, i) => `<button class="gthumb ${S.draft.psel === g ? 'on' : ''}" data-a="psel" data-v="${g}"><span class="gt" style="background:${['#FDFCF8', '#DCE9F5', '#E4F1DE'][i]}">${i === 0 ? '<span style="margin:16% 10% 0;height:6px;background:#1E5AA8;display:block"></span>' : ''}</span><span class="lab">${['Water bill · Latest', 'Garden', 'Family'][i]}</span>${S.draft.psel === g ? `<span class="tick">${ic('check')}</span>` : ''}</button>`).join('')}</div>`,
  actions: () => `<button class="btn pri" data-a="usePhoto" ${S.draft.psel ? '' : 'disabled'}>${ic('check')}<span>Use this photo</span></button>`,
  summary: () => 'Choose the photo you want help with, then tap Use this photo.'
};
SC.p_camera = {
  title: 'Take a photo', top: 'std', flush: true,
  render: p => `<div class="cam" style="background:linear-gradient(#5b4a3c,#3c3128)">${camBanner('Demo camera · Simulated')}${brackets}
     <div style="height:74%;transform:rotate(-4deg)"><div class="shot sm" style="height:100%;border:0;border-radius:4px"><div class="shot-in">${shotInner(p.doc || 'bill')}</div></div></div>
     <div class="cam-pill">${p.doc === 'sms' ? 'Point at the message' : 'Point at the paper you need help with'}</div></div>`,
  actions: p => `<button class="btn pri" data-a="go" data-to="p_preview" data-p='{"doc":"${p.doc || 'bill'}","next":"${p.next || 'p_start'}"}' data-replace="1">${ic('camera')}<span>Take photo</span></button>`,
  summary: () => 'Point your camera at the paper so I can see all of it, then tap Take photo.'
};
SC.p_preview = {
  title: 'Check your photo', top: 'std',
  render: p => `<p class="lead center"><b>Can you read it clearly?</b></p>${shot(p.doc, {}, 'sm')}`,
  actions: p => `<button class="btn pri" data-a="toShield" data-src="${p.doc}" data-next="${p.next}">${ic('check')}<span>Use this photo</span></button><button class="btn sec" data-a="go" data-to="p_camera" data-p='{"doc":"${p.doc}","next":"${p.next}"}' data-replace="1">${ic('camera')}<span>Take again</span></button>`,
  summary: () => 'Check if your photo is clear. If yes, tap Use this photo. If not, tap Take again.'
};
SC.bill_done = {
  title: 'Done', top: 'plain',
  render: () => `<div class="big-ico ok">${ic('check')}</div><div class="h2 center">That's everything</div><div class="card tint"><b>Remember:</b> Pay RM 38.40 by 15 December 2026.</div>`,
  actions: () => `<button class="btn sec" data-a="notify" data-c="${mainContact().id}">${ic('bell')}<span>Notify ${mainContact().name} to help me pay</span></button><button class="btn pri" data-a="home">${ic('home')}<span>Back to Home</span></button>`,
  summary: () => 'You have finished. Remember to pay RM 38.40 by 15 December.'
};

/* ---------- Is This a Scam? ---------- */
SC.s_choose = {
  title: 'Is This a Scam?', top: 'std',
  render: () => `<p class="lead">Show me the message. Where is it?</p>
    <button class="radio" data-a="go" data-to="shieldGo" data-p='{"src":"sms","next":"scam"}' style="min-height:90px"><span class="ti" style="color:var(--blue)">${ic('phoneapp')}</span><span class="rtxt">On this phone<small>Send me a screenshot.</small></span>${ic('chev')}</button>
    <button class="radio" data-a="photoCam" data-doc="sms" data-next="scam" style="min-height:90px"><span class="ti" style="color:var(--teal)">${ic('camera')}</span><span class="rtxt">On paper or another phone<small>Take a photo of it.</small></span>${ic('chev')}</button>
    <button class="radio" data-a="go" data-to="s_type" style="min-height:90px"><span class="ti" style="color:#9E2018">${ic('keyboard')}</span><span class="rtxt">I'll read or type it<small>Tell me what it says.</small></span>${ic('chev')}</button>`,
  summary: () => 'I can check if a message is a scam. Tell me where the message is: on this phone, on paper or another phone, or read it to me.'
};
SC.shieldGo = { title: '', render: () => '', mount: p => { S.cur = { id: 'shield', p }; initShield(p.src); render(); } };
SC.s_type = {
  title: 'Is This a Scam?', top: 'std',
  render: () => `<label class="field"><span>Type or paste the message</span><textarea>MyPos Express: Your parcel is on hold due to unpaid tax RM2.50. Pay within 24 hours or it will be returned: http://mypos-redeliver.top</textarea></label>
     <p class="muted">Or hold the talk button and read it to me.</p>`,
  actions: () => `<button class="btn pri" data-a="checkScam">${ic('shield')}<span>Check this message</span></button>`,
  summary: () => 'Type the message here, or read it to me with the talk button. Then tap Check this message.'
};
SC.s_result = {
  title: 'Result', top: 'std',
  render: () => `<div class="card" style="border-color:#EDB5AF;background:var(--bad-l)"><div style="display:flex;gap:12px;align-items:center"><span class="big-ico bad" style="margin:0;width:64px;height:64px;background:#fff">${ic('alert')}</span>
      <div><div class="h2" style="margin:0;color:var(--bad)">Likely a scam</div></div></div>
      <p style="font-weight:700;font-size:1.2rem;margin:12px 0 0">Do not click the link. Do not reply. Do not pay.</p></div>
    <div class="h3">Why I think so</div><ul class="bullets">
      <li>${ic('alert')}<span>It asks you to pay through a link.</span></li><li>${ic('clock')}<span>It rushes you: "within 24 hours".</span></li><li>${ic('globe')}<span>The web address looks strange (".top").</span></li></ul>
    <div class="card tint"><b>What you can do instead:</b> If you are expecting a parcel, call the courier using the phone number on their official website.</div>
    <p class="small-note">${ic('info')}<span>CareGuide can make mistakes. If unsure, ask someone you trust.</span></p>`,
  actions: () => `<button class="btn help" data-a="notify" data-c="${mainContact().id}" data-ctx="scam">${ic('bell')}<span>Notify ${mainContact().name} to check</span></button><button class="btn sec" data-a="home">${ic('home')}<span>Back to Home</span></button>`,
  mount: () => speak('This message is likely a scam. Do not click the link. Do not reply. Do not pay.'),
  summary: () => 'I checked the message. It is likely a scam.',
  key: () => 'Do not click the link. Do not reply. Do not pay. It asks you to pay through a link, it rushes you, and the web address looks strange.'
};

/* ---------- Find My Way ---------- */
SC.n_dest = {
  title: 'Find My Way', top: 'std',
  render: () => `<p class="lead">Where do you want to go? I will walk in front of you. Just follow me.</p>
    <div style="display:flex;justify-content:center;margin:-4px 0 6px"><div style="width:70px;height:94px">${AVATAR}</div></div>
    ${[['home', 'home', 'Take me home', 'No. 12, Jalan Melati 3 · 350 m'], ['lrt', 'kiosk', 'Pasar Seni LRT station', 'Saved place'], ['clinic', 'pill', 'Klinik Kesihatan Taman Melati', 'Saved place']].map(d => `<button class="radio" data-a="navGo" data-v="${d[0]}" style="min-height:80px"><span class="ti" style="color:var(--teal)">${ic(d[1])}</span><span class="rtxt">${d[2]}<small>${d[3]}</small></span>${ic('chev')}</button>`).join('')}
    <label class="field" style="margin-top:6px"><span>Or type a place</span><input data-bind="placeTyped" value="${esc(S.draft.placeTyped || '')}" placeholder="e.g. Pasar Besar Taman Melati" autocomplete="off"></label>
    <button class="btn pri" data-a="navTyped" data-needs="placeTyped">${ic('right')}<span>Go to this place</span></button>
    <p class="muted" style="margin-top:12px">Or hold the talk button and say a place.</p>`,
  summary: () => 'Choose where you want to go, or type the place. I will walk in front of you on the map. Just follow me.'
};
SC.n_nav = {
  title: () => 'To ' + DEST[(S.nav || { dest: 'home' }).dest].name, top: 'task', flush: true,
  render: () => `<div class="viewtoggle"><button class="${S.nav.view === 'map' ? 'on' : ''}" data-a="navView" data-v="map">${ic('map')}3D map</button><button class="${S.nav.view === 'ar' ? 'on' : ''}" data-a="navView" data-v="ar">${ic('camera')}Camera view</button></div>
    ${S.nav.view === 'map' ? mapHTML() : streetHTML()}<div class="navpanel" id="navPanel">${navPanel()}</div>`,
  actions: () => `<button class="btn help col" data-a="notify" data-c="${mainContact().id}" data-ctx="nav"><span style="display:flex;gap:8px;align-items:center">${ic('pin')}Notify ${mainContact().name} with my location</span><span class="desc">Shares where you are once</span></button>`,
  mount: () => {
    if (!S.nav.running) {
      S.nav.running = true;
      if (!S.nav.started) { S.nav.started = true; speak('Walk straight. Follow me.'); }
      navTimer = setTimeout(navTick, 3600);
    }
  },
  summary: () => `I am guiding you to ${DEST[S.nav.dest].name}. Follow the green guide on the map. The directions change by themselves as you walk. ${S.nav.view === 'map' ? 'You can switch to camera view to see the guide on the street.' : ''}`,
  key: () => $('#navText') ? $('#navText').textContent : '',
  suggest: ['What is this building?', 'Notify Mei', 'Make the words bigger']
};
SC.n_done = {
  title: 'Arrived', top: 'plain',
  render: () => `<div class="big-ico ok">${ic('pin')}</div><div class="h2 center">${DEST[(S.nav || { dest: 'home' }).dest].arrive}</div><div style="display:flex;justify-content:center"><div style="width:80px;height:108px">${AVATAR}</div></div>`,
  actions: () => `<button class="btn sec" data-a="notify" data-c="${mainContact().id}" data-ctx="arrived">${ic('bell')}<span>Let ${mainContact().name} know I arrived</span></button><button class="btn pri" data-a="home">${ic('home')}<span>Back to Home</span></button>`,
  mount: () => speak(DEST[(S.nav || { dest: 'home' }).dest].arrive),
  summary: () => DEST[(S.nav || { dest: 'home' }).dest].arrive
};

/* ---------- Get Human Help ---------- */
SC.h_main = {
  title: 'Get Human Help', top: 'std',
  render: () => `<p class="lead">Who do you want to contact?</p>
    ${S.contacts.map(c => `<div class="card"><div class="contact"><span class="ini">${esc(c.name[0])}</span><div><div class="nm">${esc(c.name)}</div><div class="muted">${esc(c.rel)} · ${esc(c.phone)}</div></div></div>
      <div class="btn-row"><button class="btn okb small" data-a="call" data-c="${c.id}">${ic('phone')}<span>Call</span></button><button class="btn blue small" data-a="notify" data-c="${c.id}">${ic('bell')}<span>Notify</span></button></div></div>`).join('')}
    ${notice('info', '<b>Notify</b> sends a short message with what you need help with and where you are. They can then call you.', 'info')}`,
  actions: () => `<button class="btn sec" data-a="go" data-to="settings" data-p='{"scrollTo":"sec-people"}'>${ic('users')}<span>Add or change trusted people</span></button>`,
  summary: () => `On this page you can get help from someone you trust. You can call ${mainContact().name} directly, or notify ${mainContact().name}. Notifying sends a message with what you need help with and where you are.`
};
SC.h_notify = {
  title: p => 'Notify ' + contact(p.c).name, top: 'std',
  render: p => {
    const c = contact(p.c); const hs = helpSummary(p.ctx); const loc = S.draft.shareLoc !== false;
    return `<p class="lead">This is what ${esc(c.name)} will get:</p>
      <div class="card blue"><div class="label-sm" style="margin-bottom:6px">SMS from CareGuide</div><div style="font-size:1.08rem">${esc(hs.msg)}</div>
      ${loc ? `<div class="minimap"><span class="pin">${ic('pin')}</span></div><div class="muted"><b>Location:</b> ${esc(hs.loc)}</div>` : '<div class="muted" style="margin-top:8px">Location not included.</div>'}</div>
      <div class="card" style="padding:4px 16px"><div class="toggle-row"><span class="grow">Include my location<small>Shared once, not tracked</small></span>${sw(loc, 'locSw')}</div></div>
      <p class="small-note">${ic('info')}<span>${esc(c.name)} gets this as an SMS, so ${esc(c.name)} does not need the CareGuide app to receive it. ${esc(c.name)} can then call you.</span></p>`;
  },
  actions: p => `<button class="btn help col" data-a="notifySend" data-c="${p.c}"><span style="display:flex;gap:8px;align-items:center">${ic('send')}Send to ${esc(contact(p.c).name)}</span><span class="desc">Sends one message now</span></button><button class="btn sec" data-a="back">${ic('x')}<span>Cancel</span></button>`,
  summary: p => `Before anything is sent, here is what ${contact(p.c).name} will get. Check it, then tap Send. Or tap Cancel.`,
  key: p => helpSummary(p.ctx).msg
};
SC.h_sent = {
  title: 'Sent', top: 'plain',
  render: p => `<div class="big-ico ok">${ic('check')}</div><div class="h2 center">${esc(contact(p.c).name)} has been notified</div><p class="lead center">${esc(contact(p.c).name)} will get your SMS and can call you.</p>`,
  actions: () => `${S.helpReturn && S.helpReturn.cur.id !== 'home' ? `<button class="btn pri" data-a="helpReturn">${ic('left')}<span>Back to where I was</span></button>` : ''}<button class="btn ${S.helpReturn && S.helpReturn.cur.id !== 'home' ? 'sec' : 'pri'}" data-a="home">${ic('home')}<span>Back to Home</span></button>`,
  mount: p => speak(`${contact(p.c).name} has been notified.`),
  summary: p => `${contact(p.c).name} has been notified by SMS and can call you.`
};
SC.h_call = {
  title: 'Calling', top: 'none', flush: true, noBar: true,
  render: p => `<div class="call"><div class="avatar-c">${esc(contact(p.c).name[0])}</div><div style="font-size:1.6rem;font-weight:700;margin-top:24px">Calling ${esc(contact(p.c).name)}…</div>
     <div style="font-size:1.1rem;opacity:.9">${esc(contact(p.c).phone)}</div><div id="callT" style="font-size:1.3rem;font-weight:700">00:00</div></div>`,
  actions: () => `<button class="btn" style="background:var(--bad);color:#fff;min-height:70px" data-a="back">${ic('phone')}<span>End call</span></button>`,
  mount: () => { let s = 0; const tick = () => { s++; const e = $('#callT'); if (e) e.textContent = `00:${String(s).padStart(2, '0')}`; if (s < 59) later(tick, 1000); }; later(tick, 1000); }
};

/* ---------- Medicine ---------- */
SC.med = {
  title: "Today's Medicine", top: 'std',
  render: p => `${p.saved ? notice('ok', 'Reminder saved.') : ''}<p class="muted" style="margin-top:0">${fmtDay(now())}</p>
    ${S.meds.slice().sort((a, b) => a.sort - b.sort).map(m => `<div class="card" ${m.taken ? 'style="background:var(--ok-l);border-color:#B5DCBE"' : ''}><div class="med"><div class="time">${m.time}</div><div class="grow"><div class="nm">${esc(m.name)}</div>
      ${m.by ? `<div class="med-lock">${ic('lock')}<span>Added by ${m.by} from ${m.by}'s CareGuide app. Only ${m.by} can change it.</span></div>` : ''}
      ${m.taken ? `<div style="color:var(--ok);font-weight:700;display:flex;gap:6px;align-items:center">${ic('check')}Taken at ${m.taken}</div><button class="linkbtn" data-a="undoMed" data-id="${m.id}">Undo</button>`
        : `<button class="btn okb small" data-a="takeMed" data-id="${m.id}">${ic('check')}<span>${t('taken')}</span></button>${m.by ? '' : `<button class="btn danger small" style="margin-top:8px" data-a="removeMed" data-id="${m.id}">${ic('trash')}<span>Remove this reminder</span></button>`}`}
      </div></div></div>`).join('')}`,
  actions: () => `<button class="btn pri" data-a="medAdd">${ic('plus')}<span>Add medicine</span></button>`,
  summary: () => `This page shows the medicine you need to take today. When you take one, tap "I have taken it". Medicine added by ${mainContact().name} from her own CareGuide app can only be changed by ${mainContact().name}. To add a new one, tap Add medicine.`,
  key: () => S.meds.slice().sort((a, b) => a.sort - b.sort).map(m => `${m.time}, ${m.name}, ${m.taken ? 'taken' : 'not taken yet'}.`).join(' '),
  suggest: ['What is this one for?', 'Make the words bigger', 'Notify Mei']
};
SC.med1 = {
  title: 'Add medicine', top: 'std',
  render: () => `${progress(0, 3)}<div class="h2">What medicine?</div>
    <label class="field"><span>Medicine name</span><input data-bind="med.name" value="${esc(S.draft.med.name || '')}" placeholder="e.g. Cholesterol medicine" autocomplete="off"></label>
    <div class="chips">${['Cholesterol medicine', 'Vitamin C', 'Eye drops'].map(x => `<button class="chip ${S.draft.med.name === x ? 'on' : ''}" data-a="medName" data-v="${x}">${x}</button>`).join('')}</div>`,
  actions: () => `<button class="btn pri" data-a="go" data-to="med2" data-needs="med.name"><span>Next</span>${ic('right')}</button>`,
  summary: () => 'Type the name of the medicine, or tap one of the examples. You can also hold the talk button and say it. Then tap Next.'
};
SC.med2 = {
  title: 'Add medicine', top: 'std',
  render: () => {
    const d = S.draft.med;
    return `${progress(1, 3)}<div class="h2">What time?</div>
    <div class="chips">${[['Morning', 8, 0, 'AM'], ['Afternoon', 2, 0, 'PM'], ['Night', 9, 0, 'PM']].map(x => `<button class="chip ${d.h === x[1] && d.ap === x[3] ? 'on' : ''}" data-a="medQuick" data-h="${x[1]}" data-ap="${x[3]}">${x[0]} ${x[1]}:00 ${x[3]}</button>`).join('')}</div>
    <div class="timepick"><div class="tp-col"><button data-a="tp" data-k="h" data-d="1" aria-label="Hour up">▲</button><div class="tp-val">${d.h}</div><button data-a="tp" data-k="h" data-d="-1" aria-label="Hour down">▼</button></div>
      <div class="tp-colon">:</div><div class="tp-col"><button data-a="tp" data-k="m" data-d="15" aria-label="Minute up">▲</button><div class="tp-val">${String(d.m).padStart(2, '0')}</div><button data-a="tp" data-k="m" data-d="-15" aria-label="Minute down">▼</button></div>
      <div class="ampm"><button class="${d.ap === 'AM' ? 'on' : ''}" data-a="tpAp" data-v="AM">AM</button><button class="${d.ap === 'PM' ? 'on' : ''}" data-a="tpAp" data-v="PM">PM</button></div></div>`;
  },
  actions: () => `<button class="btn pri" data-a="go" data-to="med3"><span>Next</span>${ic('right')}</button>`,
  summary: () => `Choose what time to take it. Now it is ${S.draft.med.h}:${String(S.draft.med.m).padStart(2, '0')} ${S.draft.med.ap}. Then tap Next.`
};
SC.med3 = {
  title: 'Add medicine', top: 'std',
  render: () => { const d = S.draft.med; return `${progress(2, 3)}<div class="h2">Is this correct?</div><div class="card tint"><div class="med"><div class="time">${d.h}:${String(d.m).padStart(2, '0')} ${d.ap}</div><div class="grow"><div class="nm">${esc(d.name)}</div><div class="muted">Every day</div></div></div></div>`; },
  actions: () => `<button class="btn pri" data-a="medSave">${ic('check')}<span>Save</span></button><button class="btn sec" data-a="medChange">${ic('edit')}<span>Change</span></button>`,
  summary: () => { const d = S.draft.med; return `Check your reminder: ${d.name}, every day at ${d.h}:${String(d.m).padStart(2, '0')} ${d.ap}. If it is correct, tap Save. If not, tap Change.`; }
};

/* ---------- Settings (one page) ---------- */
SC.settings = {
  title: () => t('settings'), top: 'std',
  render: () => `
   <div class="card set-sec" id="sec-profile"><div class="h3">${ic('user')}Profile</div><div class="listrow"><div class="grow"><b>${esc(S.user.name)}</b><small>${esc(S.user.phone)}</small></div><button class="btn sec" data-a="editProfile">${ic('edit')}<span>Edit</span></button></div></div>
   <div class="card set-sec" id="sec-lang"><div class="h3">${ic('globe')}Language</div>
     <div class="label-sm" style="margin-bottom:8px">Words on the screen</div>${scriptPicker()}
     <div class="label-sm" style="margin:14px 0 8px">Languages you speak</div>${languagesBlock('settings')}
     <div class="toggle-row" style="margin-top:6px"><span class="grow">Add languages when you hear them<small>If I hear a language that is not in your list, I add it and tell you.</small></span>${sw(S.autoDetect, 'autoDetectSw')}</div>
     ${S.lang === 'zh' ? `<div class="label-sm" style="margin:14px 0 6px">My reading voice</div>` + radio(S.voice !== 'yue', 'Mandarin 华语', 'setVoice', 'data-v="auto"') + radio(S.voice === 'yue', 'Cantonese 广东话', 'setVoice', 'data-v="yue"') : ''}</div>
   <div class="card set-sec" id="sec-text"><div class="h3">${ic('text')}Text size</div>${radio(S.size === 'normal', 'Normal', 'setSize', 'data-v="normal" data-keep="1"')}${radio(S.size === 'large', 'Large', 'setSize', 'data-v="large" data-keep="1"')}${radio(S.size === 'xl', 'Extra large', 'setSize', 'data-v="xl" data-keep="1"')}<div class="preview-box">This is how your words look.</div></div>
   <div class="card set-sec" id="sec-talk"><div class="h3">${ic('mic')}How I talk to CareGuide</div>${radio(S.talk === 'hold', 'Hold to Talk', 'setTalk', 'data-v="hold" data-keep="1"', 'Press and hold while talking.')}${radio(S.talk === 'tap', 'Tap to Talk', 'setTalk', 'data-v="tap" data-keep="1"', 'Tap to start, tap to stop.')}</div>
   <div class="card set-sec" id="sec-read"><div class="h3">${ic('vol')}Reading aloud</div>${radio(S.speed === 'normal', 'Normal speed', 'setSpeed', 'data-v="normal"')}${radio(S.speed === 'slow', 'Slower', 'setSpeed', 'data-v="slow"')}
     <div class="toggle-row"><span class="grow">Read steps aloud automatically</span>${sw(S.autoRead, 'autoRead')}</div></div>
   <div class="card set-sec" id="sec-people"><div class="h3">${ic('users')}My trusted people</div>${S.contacts.map(c => `<div class="listrow"><div class="grow"><b>${esc(c.name)}</b><small>${esc(c.rel)} · ${esc(c.phone)}</small><small style="display:block;margin-top:2px">${c.linked ? '✓ Linked CareGuide app · can add your medicine reminders' : 'Gets help requests by SMS'}</small></div><button class="btn sec" data-a="editPerson" data-c="${c.id}">${ic('edit')}<span>Edit</span></button><button class="btn danger" data-a="removePerson" data-c="${c.id}" aria-label="Remove ${esc(c.name)}">${ic('trash')}</button></div>`).join('')}
     <button class="btn sec" style="margin-top:8px" data-a="editPerson">${ic('plus')}<span>Add a trusted person</span></button>
     <p class="small-note" style="margin-top:10px">${ic('info')}<span>Everyone here gets your help requests by SMS. To add medicine reminders for you, they install CareGuide and link to your account.</span></p></div>
   <div class="card set-sec" id="sec-perm"><div class="h3">${ic('lock')}Camera, screen, microphone and location</div>
     ${[['camera', 'Camera'], ['screen', 'Screen sharing'], ['mic', 'Microphone'], ['location', 'Location']].map(x => `<div class="toggle-row"><span class="grow">${x[1]}<small>${S.permAsk[x[0]] ? 'Ask me every time (recommended)' : 'Allowed without asking'}</small></span>${sw(S.permAsk[x[0]], 'permSw', `data-k="${x[0]}"`)}</div>`).join('')}
     <div class="toggle-row"><span class="grow">Hide private details before sending<small>Always on. Cannot be turned off.</small></span>${sw(true, 'lockedSw', '', true)}</div></div>
   <div class="card set-sec" id="sec-history"><div class="h3">${ic('history')}Help history</div><p class="muted" style="margin-top:0">I keep the steps of things you asked for help with, so you can see them again. Only the steps are saved — never photos, screenshots or location. Deleted after 90 days.</p>
     ${S.history.length ? S.history.map(h => `<div class="listrow"><div class="grow"><b>${esc(h.title)}</b><small>${fmtShort(new Date(h.date))} · ${h.done ? 'Finished' : 'Not finished'}</small></div><button class="btn sec" data-a="go" data-to="history_view" data-p='{"hid":"${h.id}"}'>${ic('list')}<span>Open</span></button></div>`).join('') + `<button class="btn danger" style="margin-top:8px" data-a="clearHistory">${ic('trash')}<span>Clear all history</span></button>` : '<p class="muted">No help history yet.</p>'}</div>
   <div class="card set-sec" id="sec-memory"><div class="h3">${ic('spark')}What CareGuide remembers</div>
     <div class="toggle-row"><span class="grow">Learn how I like to be helped</span>${sw(S.learn, 'learnSw')}</div>
     ${S.learn && S.memory.length ? S.memory.map((m, i) => `<div class="listrow"><div class="grow">${esc(m)}</div><button class="btn sec" data-a="forget" data-i="${i}">${ic('x')}<span>Forget this</span></button></div>`).join('') + `<button class="btn danger" style="margin-top:8px" data-a="forgetAll">${ic('trash')}<span>Forget everything</span></button>` : `<p class="muted">${S.learn ? 'Nothing remembered yet.' : 'Learning is off. Nothing is remembered.'}</p>`}</div>
   <button class="btn danger" data-a="signout">${ic('logout')}<span>Sign out</span></button>`,
  mount: p => { if (p.scrollTo) { const el = $('#' + p.scrollTo); if (el) el.scrollIntoView({ block: 'start' }); } },
  summary: () => 'This is Settings. Everything is on this one page. You can change your language, the size of the words, how you talk to me, your trusted people, your privacy, your Help history, and what I remember about you.',
  suggest: ['Make the words bigger', 'How did I buy the ticket last time?', 'Go to the Home page']
};
SC.history_view = {
  title: 'Help history', top: 'std',
  render: p => { const h = S.history.find(x => x.id === p.hid); if (!h) return notice('info', 'This was deleted.');
    return `<div class="h2">${esc(h.title)}</div><p class="muted">${fmtShort(new Date(h.date))} · ${h.done ? 'Finished' : 'Not finished'}</p><ul class="slist">${h.steps.map((s, i) => `<li><span class="n">${i + 1}</span><span>${esc(s)}</span></li>`).join('')}</ul>`; },
  actions: p => S.history.find(x => x.id === p.hid) ? `<button class="btn danger" data-a="delHistory" data-hid="${p.hid}">${ic('trash')}<span>Delete this</span></button>` : '',
  summary: p => { const h = S.history.find(x => x.id === p.hid); return h ? `These are the steps you used for ${h.title}.` : 'This was deleted.'; },
  key: p => { const h = S.history.find(x => x.id === p.hid); return h ? h.steps.map((s, i) => `Step ${i + 1}. ${s}`).join(' ') : ''; }
};

/* ================================================================
   ACTIONS
   ================================================================ */
function initShield(src) { S.shield = { src, hidden: new Set(SENS[src]), shown: new Set() }; }
function applyZoom() {
  const inn = $('.shot-in'), tg = $('.shot .g-t');
  if (!inn) return;
  if (S.zoom && tg) {
    const a = inn.getBoundingClientRect(), b = tg.getBoundingClientRect();
    const ox = ((b.left + b.width / 2 - a.left) / a.width) * 100, oy = ((b.top + b.height / 2 - a.top) / a.height) * 100;
    inn.style.transformOrigin = `${ox}% ${oy}%`; inn.style.transform = 'scale(1.7)';
  } else inn.style.transform = '';
}
const A = {
  go: d => go(d.to, d.p ? JSON.parse(d.p) : {}, { replace: !!d.replace }),
  back: () => back(),
  home: () => goHome(),
  aistop: () => { aiCancel = true; lock(false); stopSpeak(); $$('.coach').forEach(e => { e.classList.remove('coach'); $$('.coach-tip', e).forEach(x => x.remove()); }); },
  /* auth */
  signupNext: () => { S.user.name = S.draft.signup.name || S.user.name; const first = (S.draft.signup.name || '').trim().split(' ').pop(); go('code', {}); },
  signinOther: () => go('signin', { other: true }, { replace: true }),
  resend: () => { const m = $('#codeMsg'); if (m) m.innerHTML = notice('ok', 'New code sent ✓'); },
  codeNext: d => {
    const v = $$('#codeBoxes input').map(i => i.value).join('');
    if (!/^\d{6}$/.test(v)) { $('#codeMsg').innerHTML = notice('warn', 'The code needs 6 numbers. Please check your SMS.'); speak('The code needs 6 numbers. Please check your SMS.'); return; }
    if (d.ret === '1') { S.newUser = false; goHome(); } else { S.stack = []; S.cur = { id: 'setup1', p: {} }; render(); }
  },
  setLang: d => { S.lang = d.v; render(true); },
  setVoice: d => { S.voice = d.v; render(true); speak(d.v === 'yue' ? '你好！我會用廣東話讀俾你聽。' : '你好！我会用华语读给您听。', { lang: voiceOf().tts }); },
  toggleSpeak: d => {
    if (d.v.startsWith('x:')) S.speaksOther = S.speaksOther.filter(n => n !== d.v.slice(2));
    else if (S.speaks.includes(d.v)) S.speaks = S.speaks.filter(x => x !== d.v);
    else { S.speaks.push(d.v); learnSpeak(d.v); }
    render(true);
  },
  sayListen: () => {
    if (S.langStep === 'listening') return;
    S.langStep = 'listening'; render(true);
    later(() => { S.langSource = 'said'; S.speaks = detectLangs(SAY_SAMPLE); S.speaks.forEach(learnSpeak); S.langStep = 'heard'; S.showAdd = false; render(true);
      speak(`I heard ${S.speaks.map(plainName).join(', ')}.`); }, 2400);
  },
  sayCheck: () => {
    const txt = (S.draft.sayTyped || '').trim(); if (!txt) return;
    const r = parseLangNames(txt);
    S.speaks = r.ids.length || r.other.length ? r.ids : [S.lang];
    r.other.forEach(n => { if (!S.speaksOther.includes(n)) S.speaksOther.push(n); });
    S.speaks.forEach(learnSpeak);
    S.langStep = 'heard'; S.langSource = 'typed'; S.showAdd = false; S.draft.sayTyped = ''; render(true);
  },
  sayAgain: () => { S.langStep = 'ask'; S.showAdd = false; render(true); },
  showAdd: () => { S.showAdd = true; render(true); },
  setupLangNext: () => { if (S.langStep !== 'heard' && !S.speaks.includes(S.lang)) S.speaks.push(S.lang); go('setup2'); },
  addSpeak: () => {
    const q = (S.draft.speakTyped || '').trim(); if (!q) return;
    const ql = q.toLowerCase();
    const hit = SPEAK.find(x => x.name.toLowerCase().includes(ql) || (ALIASES[x.id] || []).some(a => a.startsWith(ql) || ql.startsWith(a)));
    if (hit) { if (!S.speaks.includes(hit.id)) { S.speaks.push(hit.id); learnSpeak(hit.id); } }
    else if (!S.speaksOther.some(n => n.toLowerCase() === ql)) S.speaksOther.push(q.replace(/\b\w/g, c => c.toUpperCase()));
    S.draft.speakTyped = ''; render(true);
  },
  autoDetectSw: () => { S.autoDetect = !S.autoDetect; render(true); },

  setSize: d => { S.size = d.v; applySize(); render(true); },
  setTalk: d => { S.talk = d.v; render(true); },
  setSpeed: d => { S.speed = d.v; render(true); speak('This is how fast I will read.'); },
  tpRel: d => { S.draft.tp = S.draft.tp || {}; S.draft.tp.rel = d.v; render(true); },
  tpSave: () => { const tp = S.draft.tp || {}; S.contacts = [{ id: 'mei', name: tp.name || 'Mei', rel: tp.rel || 'Family', phone: tp.phone || '+60 12-345 6789', linked: true }, S.contacts[1]]; go('setup5'); },
  setupDone: d => { S.learn = d.v === '1'; S.newUser = false; goHome(); speak(`Welcome, ${S.user.short}. This is your Home page. You can talk to me on any page.`); },
  /* home */
  continueTask: () => go(S.task.screen),
  notifyOk: () => { S.notify = null; render(true); },
  takeMed: d => {
    const m = S.meds.find(x => x.id === +d.id);
    modal({ icon: 'pill', title: `Mark ${m.name} as taken?`, buttons: [{ label: 'Yes, I have taken it', cls: 'okb', icon: 'check', fn: () => { m.taken = fmtTime(now()); render(true); } }, { label: 'Not yet', cls: 'sec' }] });
  },
  undoMed: d => { const m = S.meds.find(x => x.id === +d.id); m.taken = null; render(true); },
  removeMed: d => {
    const m = S.meds.find(x => x.id === +d.id);
    modal({ icon: 'trash', iconCls: 'bad', title: `Remove the ${m.name} reminder?`, text: 'You will not be reminded about it any more.', buttons: [{ label: 'Yes, remove it', cls: 'danger', icon: 'trash', fn: () => { S.meds = S.meds.filter(x => x !== m); render(true); } }, { label: 'Keep it', cls: 'pri' }] });
  },
  medAdd: () => { S.draft.med = { name: '', h: 9, m: 0, ap: 'PM' }; go('med1'); },
  medName: d => { S.draft.med.name = d.v; render(true); },
  medQuick: d => { S.draft.med.h = +d.h; S.draft.med.m = 0; S.draft.med.ap = d.ap; render(true); },
  tp: d => { const m = S.draft.med; if (d.k === 'h') { m.h = ((m.h - 1 + +d.d + 12) % 12) + 1; } else { m.m = (m.m + +d.d + 60) % 60; } render(true); },
  tpAp: d => { S.draft.med.ap = d.v; render(true); },
  medChange: () => { S.stack.pop(); S.stack.pop(); S.cur = { id: 'med1', p: {} }; render(); },
  medSave: () => {
    const d = S.draft.med; const h24 = (d.h % 12) + (d.ap === 'PM' ? 12 : 0);
    S.meds.push({ id: Date.now(), time: `${d.h}:${String(d.m).padStart(2, '0')} ${d.ap}`, sort: h24 * 100 + d.m, name: d.name, by: null, taken: null });
    S.stack = [{ id: 'home', p: {} }]; S.cur = { id: 'med', p: { saved: true } }; render(); speak('Reminder saved.');
  },
  /* steps */
  stepNext: async () => {
    const tk = S.task; if (!tk) return;
    if (tk.idx >= tk.steps.length - 1) return finishTask();
    if (S.cur.id === 'a_guide') { S.zoom = false; await think('Checking your new screenshot…<br><span class="muted">Hiding private details first</span>', 1100); }
    tk.idx++; render();
  },
  stepPrev: () => { const tk = S.task; if (!tk || tk.idx === 0) return; tk.idx--; S.zoom = false; render(); },
  /* machine */
  pickStation: d => { S.draft.station = d.v; S.draft.stationTyped = ''; render(true); },
  machineStart: () => { const typed = (S.draft.stationTyped || '').trim(); if (typed) S.draft.station = typed.replace(/\b\w/g, ch => ch.toUpperCase()); withPerm('camera_machine', 'm_scan'); },
  permYes: () => { const p = S.cur.p; go(p.next, p.np || {}, { replace: true }); },
  scanStart: () => { if (S.cur.id !== 'm_scan') return; startTask('ticket', 'm_ar'); go('m_ar', {}, { replace: true }); },
  stopcam: () => goHome(),
  lost: () => go('m_lost', {}, { replace: true }),
  lostRetry: () => { S.lastAnnounced = ''; go('m_ar', {}, { replace: true }); },
  useText: () => { S.task.screen = 'steps'; S.lastAnnounced = ''; go('steps', {}, { replace: true }); },
  retryCam: () => { S.task.screen = 'm_ar'; S.lastAnnounced = ''; go('m_scanResume', {}, { replace: true }); },
  /* app */
  gsel: d => { S.draft.gsel = d.v; render(true); },
  useShot: () => { if (S.draft.gsel !== 'klinik1') { modal({ icon: 'image', title: 'Demo', text: 'In this demo, please choose the KlinikCare screenshot.', buttons: [{ label: 'OK', cls: 'pri' }] }); return; } initShield('klinik1'); go('shield', { src: 'klinik1', next: 'clinic' }); },
  shareStart: () => withPerm('screen', 'a_shareGo'),
  zoom: () => { S.zoom = !S.zoom; render(true); },
  mute: () => { S.mute = !S.mute; render(true); },
  stopShare: () => { S.mute = false; S.stack = [{ id: 'home', p: {} }]; S.cur = { id: 'a_choose', p: { notice: 'Sharing stopped. CareGuide can no longer see your screen or hear you.' } }; render(); },
  shieldtap: (d, el) => {
    const f = el.dataset.f; const sh = S.shield; if (!sh) return;
    if (sh.hidden.has(f)) { sh.hidden.delete(f); sh.shown.add(f); } else { sh.hidden.add(f); sh.shown.delete(f); }
    render(true);
  },
  shieldSw: d => A.shieldtap(d, { dataset: { f: d.f } }),
  shieldSend: async () => {
    const p = S.cur.p;
    await think('Sending your picture…<br><span class="muted">Hidden parts are not sent</span>', 1300);
    if (p.next === 'clinic') { startTask('clinic', 'a_guide'); S.zoom = false; go('a_guide', {}, { replace: true }); }
    else if (p.next === 'p_start') { startTask('bill', 'steps'); go('steps', {}, { replace: true }); }
    else if (p.next === 'scam') { go('s_result', {}, { replace: true }); }
  },
  /* photo */
  photoCam: d => withPerm('camera_photo', 'p_camera', { doc: d.doc || 'bill', next: d.next || 'p_start' }),
  psel: d => { S.draft.psel = d.v; render(true); },
  usePhoto: () => { if (S.draft.psel !== 'bill') { modal({ icon: 'image', title: 'Demo', text: 'In this demo, please choose the water bill photo.', buttons: [{ label: 'OK', cls: 'pri' }] }); return; } initShield('bill'); go('shield', { src: 'bill', next: 'p_start' }); },
  toShield: d => { initShield(d.src); go('shield', { src: d.src, next: d.next }); },
  checkScam: async () => { await think('Checking the message…', 1300); go('s_result'); },
  /* nav */
  navTyped: () => {
    const name = (S.draft.placeTyped || '').trim(); if (!name) return;
    DEST.custom = { name, arrive: `You have arrived at ${name}.`, label: name.length > 18 ? name.slice(0, 16) + '…' : name };
    A.navGo({ v: 'custom' });
  },
  navGo: d => { S.nav = { dest: d.v, i: 0, view: 'map', running: false, started: false, paused: false, wrong: false }; withPerm('location', 'n_nav'); },
  navView: d => { S.nav.view = d.v; render(); },
  /* help */
  call: d => {
    const c = contact(d.c);
    modal({ icon: 'phone', iconCls: 'ok', title: `Call ${c.name} now?`, text: c.phone, buttons: [{ label: 'Call now', cls: 'okb', icon: 'phone', fn: () => go('h_call', { c: c.id }) }, { label: 'Cancel', cls: 'sec', icon: 'x' }] });
  },
  notify: d => { S.helpReturn = S.cur.id === 'h_main' ? { stack: S.stack.slice(0, -1), cur: S.stack[S.stack.length - 1] || { id: 'home', p: {} } } : snapshot(); S.draft.shareLoc = true; go('h_notify', { c: d.c || mainContact().id, ctx: d.ctx || '' }); },
  locSw: () => { S.draft.shareLoc = S.draft.shareLoc === false; render(true); },
  notifySend: async d => {
    await think('Sending…', 900);
    S.notify = { c: d.c, at: fmtTime(now()) };
    go('h_sent', { c: d.c }, { replace: true });
  },
  helpReturn: () => { const r = S.helpReturn; S.helpReturn = null; if (r) { S.stack = r.stack; S.cur = r.cur; render(); } else goHome(); },
  /* settings */
  autoRead: () => { S.autoRead = !S.autoRead; render(true); },
  permSw: d => { S.permAsk[d.k] = !S.permAsk[d.k]; render(true); },
  lockedSw: () => modal({ icon: 'lock', title: 'Always on', text: 'Hiding private details keeps you safe, so it cannot be turned off.', buttons: [{ label: 'OK', cls: 'pri' }] }),
  learnSw: () => { S.learn = !S.learn; render(true); },
  forget: d => { S.memory.splice(+d.i, 1); render(true); },
  forgetAll: () => modal({ icon: 'trash', iconCls: 'bad', title: 'Forget everything?', text: 'CareGuide will forget everything it learned about how you like to be helped.', buttons: [{ label: 'Yes, forget everything', cls: 'danger', icon: 'trash', fn: () => { S.memory = []; render(true); } }, { label: 'Cancel', cls: 'pri' }] }),
  clearHistory: () => modal({ icon: 'trash', iconCls: 'bad', title: 'Clear all Help history?', text: 'All saved steps will be deleted.', buttons: [{ label: 'Yes, clear all', cls: 'danger', icon: 'trash', fn: () => { S.history = []; render(true); } }, { label: 'Cancel', cls: 'pri' }] }),
  delHistory: d => modal({ icon: 'trash', iconCls: 'bad', title: 'Delete these steps?', buttons: [{ label: 'Yes, delete', cls: 'danger', icon: 'trash', fn: () => { S.history = S.history.filter(h => h.id !== d.hid); back(); } }, { label: 'Cancel', cls: 'pri' }] }),
  removePerson: d => { const c = contact(d.c); modal({ icon: 'trash', iconCls: 'bad', title: `Remove ${c.name}?`, text: `${c.name} will no longer get your help requests.`, buttons: [{ label: 'Yes, remove', cls: 'danger', icon: 'trash', fn: () => { S.contacts = S.contacts.filter(x => x !== c); render(true); } }, { label: 'Cancel', cls: 'pri' }] }); },
  editPerson: d => {
    const c = d.c ? contact(d.c) : { name: '', phone: '', rel: 'Friend' };
    let rel = c.rel;
    modal({
      icon: 'users', title: d.c ? `Edit ${c.name}` : 'Add a trusted person',
      html: `<label class="field"><span>Name</span><input id="pName" value="${esc(c.name)}"></label><label class="field"><span>Phone number</span><input id="pPhone" inputmode="tel" value="${esc(c.phone)}"></label>
        <p class="small-note">${ic('info')}<span>They will get your help requests by SMS. To add medicine reminders for you, they install CareGuide and link to your account.</span></p><div class="field"><span>Relationship</span><div class="chips" id="pRel">${['Daughter', 'Son', 'Spouse', 'Friend', 'Neighbour', 'Caregiver'].map(r => `<button class="chip ${r === rel ? 'on' : ''}" data-r="${r}">${r}</button>`).join('')}</div></div>`,
      onOpen: ov => { $('#pRel', ov).addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; rel = b.dataset.r; $$('#pRel .chip', ov).forEach(x => x.classList.toggle('on', x === b)); }); },
      buttons: [{ label: 'Save', cls: 'pri', icon: 'check', fn: ov => { const n = $('#pName', ov).value.trim(), ph = $('#pPhone', ov).value.trim(); if (!n || !ph) return false; if (d.c) { c.name = n; c.phone = ph; c.rel = rel; } else S.contacts.push({ id: 'c' + Date.now(), name: n, phone: ph, rel, linked: false }); render(true); } }, { label: 'Cancel', cls: 'sec' }]
    });
  },
  editProfile: () => modal({
    icon: 'user', title: 'Edit profile',
    html: `<label class="field"><span>Name</span><input id="uName" value="${esc(S.user.name)}"></label><label class="field"><span>Phone number</span><input id="uPhone" value="${esc(S.user.phone)}"></label>`,
    buttons: [{ label: 'Save', cls: 'pri', icon: 'check', fn: ov => { S.user.name = $('#uName', ov).value.trim() || S.user.name; S.user.phone = $('#uPhone', ov).value.trim() || S.user.phone; render(true); } }, { label: 'Cancel', cls: 'sec' }]
  }),
  signout: () => modal({ icon: 'logout', title: 'Sign out?', text: 'You will need a code by SMS to sign in again.', buttons: [{ label: 'Yes, sign out', cls: 'danger', icon: 'logout', fn: () => { const keep = S; S = freshState(); S.contacts = keep.contacts; S.newUser = false; applySize(); render(); } }, { label: 'Cancel', cls: 'pri' }] })
};
/* helper screens that redirect */
SC.a_shareGo = { title: '', render: () => '', mount: () => { if (!S.task || S.task.key !== 'clinic' || S.task.done) startTask('clinic', 'a_share'); S.task.screen = 'a_share'; S.cur = { id: 'a_share', p: {} }; render(); } };
SC.m_scanResume = { title: '', render: () => '', mount: () => { S.cur = { id: 'm_scan', p: { resume: true } }; render(); } };
// resume scanning continues the existing task instead of restarting it
const _scanStart = A.scanStart;
A.scanStart = () => { if (S.cur.id !== 'm_scan') return; if (S.cur.p.resume && S.task && S.task.key === 'ticket' && !S.task.done) { S.task.screen = 'm_ar'; S.lastAnnounced = ''; go('m_ar', {}, { replace: true }); } else _scanStart(); };

/* ---------------- event delegation ---------------- */
screenEl.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const fn = A[el.dataset.a];
  if (fn) { e.preventDefault(); fn(el.dataset, el); }
});
lockEl.addEventListener('click', e => { if (e.target.closest('[data-a="aistop"]')) A.aistop(); });
const getPath = (path) => path.split('.').reduce((o, k) => (o || {})[k], S.draft);
function setPath(path, v) { const ks = path.split('.'); let o = S.draft; ks.slice(0, -1).forEach(k => { o[k] = o[k] || {}; o = o[k]; }); o[ks[ks.length - 1]] = v; }
function updateNeeds() {
  $$('[data-needs]', screenEl).forEach(b => { b.disabled = !b.dataset.needs.split(',').every(p => String(getPath(p) || '').trim()); });
  $$('[data-needsany]', screenEl).forEach(b => { b.disabled = !b.dataset.needsany.split(',').some(p => String(getPath(p) || '').trim()); });
  const nm = $('#needMsg'); if (nm) { const b = $('[data-needs]', screenEl); nm.style.visibility = b && b.disabled ? 'visible' : 'hidden'; }
}
screenEl.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.bind) {
    setPath(el.dataset.bind, el.value);
    if (el.dataset.bind === 'stationTyped' && el.value.trim()) { S.draft.station = null; $$('[data-a="pickStation"]', screenEl).forEach(c => { c.classList.remove('on'); const s = c.querySelector('svg'); if (s) s.remove(); }); }
    updateNeeds();
  }
  if (el.dataset.ci !== undefined) {
    el.value = el.value.replace(/\D/g, '').slice(0, 1);
    if (el.value) { const n = $(`[data-ci="${+el.dataset.ci + 1}"]`, screenEl); if (n) n.focus(); }
  }
});
screenEl.addEventListener('keydown', e => {
  const el = e.target;
  if (el.dataset && el.dataset.ci !== undefined && e.key === 'Backspace' && !el.value) { const p = $(`[data-ci="${+el.dataset.ci - 1}"]`, screenEl); if (p) p.focus(); }
});

/* ---------------- presenter panel ---------------- */
$('#presenter').addEventListener('click', e => {
  const b = e.target.closest('[data-p]'); if (!b) return;
  const k = b.dataset.p;
  if (k === 'restart') { S = freshState(); applySize(); render(); }
  else if (k === 'home') { S.newUser = false; goHome(); }
  else if (k === 'med') medBanner();
  else if (k === 'lost') { if (S.cur.id === 'm_ar') A.lost(); else modal({ icon: 'info', iconCls: 'blue', title: 'Not in AR steps', text: 'Start "Help with a Machine" first, then use this.', buttons: [{ label: 'OK', cls: 'pri' }] }); }
  else if (k.startsWith('det-')) {
    S.nextDetect = k.slice(4);
    if (['welcome', 'signup', 'signin', 'code'].includes(S.cur.id)) return modal({ icon: 'info', iconCls: 'blue', title: 'Sign in first', text: 'Try this after sign up, on any page.', buttons: [{ label: 'OK', cls: 'pri' }] });
    if (S.speaks.includes(S.nextDetect)) modal({ icon: 'info', iconCls: 'blue', title: 'Already ticked', text: `${plainName(S.nextDetect)} is already in the languages you speak.`, buttons: [{ label: 'OK', cls: 'pri' }] });
    else if (!S.autoDetect) modal({ icon: 'info', iconCls: 'blue', title: 'Turned off', text: 'Turn on "Add languages when you hear them" in Settings to try this.', buttons: [{ label: 'OK', cls: 'pri' }] });
    else detectSwitch(S.nextDetect);
  }
  else if (k === 'wrong') { if (S.cur.id === 'n_nav' && S.nav) { S.nav.wrong = 'pending'; clearTimeout(navTimer); S.nav.running = true; navTimer = setTimeout(navTick, 300); } else modal({ icon: 'info', iconCls: 'blue', title: 'Not navigating', text: 'Start "Find My Way" first, then use this.', buttons: [{ label: 'OK', cls: 'pri' }] }); }
  else if (k === 'ai') { openSheet('busy'); processText('Can you make the words bigger?'); }
  else if (['normal', 'large', 'xl'].includes(k)) { S.size = k; applySize(); render(true); }
});

/* ---------------- fit to window ---------------- */
function fit() {
  const w = window.innerWidth, h = window.innerHeight;
  const stage = $('#stage');
  if (w < 520) { document.body.classList.add('mobile'); stage.style.transform = 'none'; return; }
  document.body.classList.remove('mobile');
  const showP = w >= 980;
  $('#presenter').style.display = showP ? 'block' : 'none';
  const tw = showP ? 414 + 36 + 250 : 414;
  const s = Math.min(1, (h - 24) / 868, (w - 24) / tw);
  stage.style.transform = `scale(${s})`;
}
window.addEventListener('resize', fit);
function clock() { const e = $('#sbTime'); if (e) e.textContent = now().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
setInterval(clock, 20000);
try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch (e) { }

applySize(); fit(); clock(); render();
window.__CG = { S: () => S, go, A, intent }; // for testing
})();
