/* Speech study — participant page.
   You should not need to edit this file: all texts, questions and prompts are in config.js. */
(function () {
  'use strict';

  var APP_VERSION = 'web-1.18';
  var root = document.getElementById('app');
  var C = window.STUDY_CONFIG;

  // ======================================================================
  // 0. Check the settings file
  // ======================================================================
  if (!C) {
    var ce = window.__configError;
    showConfigProblem(ce
      ? ['config.js has a mistake near line ' + ce.line + ':', ce.message, '',
         'Common causes: a missing comma at the end of the line above it,',
         'a missing quote " , or a missing bracket.']
      : ['config.js could not be loaded. Make sure it was uploaded next to index.html.']);
    return;
  }
  var problems = checkConfig(C);
  if (problems.length) { showConfigProblem(['Please fix config.js:', ''].concat(problems)); return; }

  var DEMO = !/^https:\/\//.test(C.submitUrl || '') || /PASTE/.test(C.submitUrl);
  var MAX_SECONDS = Number(C.recording && C.recording.maxSeconds) || 30;
  var ALLOW_SKIP = !(C.recording && C.recording.allowSkip === false);
  var DEVICE = detectDevice();
  var IN_APP = detectInApp();
  var CAN_RECORD = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia &&
                      (window.AudioContext || window.webkitAudioContext));

  // ======================================================================
  // 1. Participant state (saved only in this browser tab, cleared at the end)
  // ======================================================================
  var STORE_KEY = 'speechStudy.progress.v1';
  var DEVICE_KEY = 'speechStudy.device.v1';   // remembers, on this device, which languages were already recorded
  var S = loadState() || newState();

  function newState() {
    var d = deviceMemory();   // same person coming back for the other language keeps the same ID and answers
    return {
      id: d.id || makeId(), lang: null, screen: 'language', consent: null,
      answers: d.answers || {}, confirmed: d.confirmed || {}, hp: '',
      phase: null, index: 0, done: {}, choseEnglish: null, firstPromptSeen: false
    };
  }
  function deviceMemory() {
    try { var d = JSON.parse(localStorage.getItem(DEVICE_KEY)); return d && d.id && Array.isArray(d.done) ? d : { done: [] }; } catch (e) { return { done: [] }; }
  }
  function langDone(lang) { return deviceMemory().done.indexOf(lang) >= 0; }
  function markLangDone(lang) {
    var d = deviceMemory();
    if (d.id && d.id !== S.id) d = { done: [] };   // a different participant on this device
    d.id = S.id; d.answers = S.answers; d.confirmed = S.confirmed;
    if (d.done.indexOf(lang) < 0) d.done.push(lang);
    try { localStorage.setItem(DEVICE_KEY, JSON.stringify(d)); } catch (e) {}
  }
  function forgetDevice() { try { localStorage.removeItem(DEVICE_KEY); } catch (e) {} }
  function saveState() { try { sessionStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) {} }
  function loadState() {
    try { var s = JSON.parse(sessionStorage.getItem(STORE_KEY)); return s && s.id ? s : null; } catch (e) { return null; }
  }
  function clearState() { try { sessionStorage.removeItem(STORE_KEY); } catch (e) {} }

  function makeId() {
    var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    var b = new Uint8Array(8);
    (window.crypto || window.msCrypto).getRandomValues(b);
    var s = '';
    for (var i = 0; i < 8; i++) { s += A[b[i] % A.length]; if (i === 3) s += '-'; }
    return s;
  }

  // ======================================================================
  // 2. Small helpers
  // ======================================================================
  function t(key, vars) {
    var L = (C.text[S.lang || 'en'] || {});
    var s = (key in L) ? L[key] : (C.text.en[key] !== undefined ? C.text.en[key] : '[' + key + ']');
    return fill(s, vars);
  }
  function tl(lang, key, fallback) { return (C.text[lang] || {})[key] || fallback || ''; }
  function fill(s, vars) {
    if (typeof s !== 'string') return s;
    vars = vars || {};
    vars.email = vars.email || C.contactEmail;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return (k in vars) ? String(vars[k]) : m; });
  }
  function loc(v, lang) { // a text that may be "string" or { he: "...", en: "..." }
    if (v == null) return '';
    if (typeof v === 'string') return v;
    return v[lang] || v[S.lang] || v.en || v.he || '';
  }
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
    el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  // Text with {email} turned into a clickable email link
  function withEmail(str, vars, cls) {
    var parts = fill(str, Object.assign({}, vars, { email: '\u0000' })).split('\u0000');
    var p = h('p', { class: cls || null });
    parts.forEach(function (part, i) {
      if (i > 0) p.appendChild(h('a', { href: 'mailto:' + C.contactEmail, dir: 'ltr', text: C.contactEmail }));
      p.appendChild(document.createTextNode(part));
    });
    return p;
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function idChip() {
    return h('div', { class: 'muted' }, t('yourId') + ' ', h('span', { class: 'pid', text: S.id }));
  }

  function detectDevice() {
    var ua = navigator.userAgent || '';
    var mobile = /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua) ||
                 (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return mobile ? 'phone' : 'computer';
  }
  function detectInApp() {
    var ua = navigator.userAgent || '';
    var rules = [
      [/Instagram/i, 'Instagram'], [/FBAN|FBAV|FB_IAB|FBIOS|FB4A|FBSN/i, 'Facebook'],
      [/Messenger/i, 'Messenger'], [/WhatsApp/i, 'WhatsApp'], [/Telegram/i, 'Telegram'],
      [/musical_ly|BytedanceWebview|TikTok|trill_/i, 'TikTok'], [/LinkedInApp/i, 'LinkedIn'],
      [/Snapchat/i, 'Snapchat'], [/\bLine\//i, 'LINE'], [/Twitter/i, 'X / Twitter'], [/Pinterest/i, 'Pinterest']
    ];
    for (var i = 0; i < rules.length; i++) if (rules[i][0].test(ua)) return rules[i][1];
    if (/Android/i.test(ua) && /; wv\)/.test(ua)) return 'app';
    if (/iPhone|iPad|iPod/i.test(ua) && !/Safari\//.test(ua)) return 'app';
    return null;
  }

  // ======================================================================
  // 3. Prompt lists
  // ======================================================================
  function itemsFor(lang) {
    var out = [];
    (C.prompts[lang] || []).forEach(function (sec) {
      (sec.items || []).forEach(function (it, i) {
        var text = typeof it === 'string' ? it : it.text;
        var num = i + 1;
        out.push({
          lang: lang, sectionId: sec.id, promptNumber: num,
          promptId: (typeof it === 'object' && it.id) ? it.id : sec.id + '_' + (num < 10 ? '0' : '') + num,
          text: text, type: sec.type === 'wordlist' ? 'wordlist' : 'sentence',
          instructions: sec.instructions || (C.promptInstructions && C.promptInstructions[sec.type === 'wordlist' ? 'wordlist' : 'sentence']),
          key: lang + '|' + sec.id + '|' + num
        });
      });
    });
    return out;
  }
  function phasesSoFar() {
    if (S.lang === 'en') return ['en'];
    return S.choseEnglish === 'yes' ? ['he', 'en'] : ['he'];
  }
  function firstMissing(lang) {
    var items = itemsFor(lang);
    for (var i = 0; i < items.length; i++) if (!S.done[items[i].key]) return i;
    return items.length;
  }

  // ======================================================================
  // 4. Uploads (up to two at a time, with retries; recordings stay in memory until saved)
  // ======================================================================
  var uploads = [];         // { kind, key, item, take, choice, state, error }
  var active = 0;           // how many uploads are running now
  var maxActive = 2;        // goes down to 1 for the rest of the visit if an upload fails
  var RETRY_DELAYS = [0, 2000, 4000, 8000, 15000];
  var PERMANENT = ['invalid', 'too_large'];

  function enqueueRecording(item, take) {
    uploads.push({ kind: 'recording', key: item.key, item: item, take: take, state: 'pending' });
    retryFailed(); pump();
  }
  // A skipped sentence: sends a row with quality "skipped" and no audio. Best effort:
  // if it cannot be saved, the participant is not stopped or shown an error.
  function enqueueSkip(item) {
    uploads.push({ kind: 'skip', key: item.key, item: item, state: 'pending' });
    retryFailed(); pump();
  }
  function enqueueChoice(choice) {
    uploads.push({ kind: 'choice', key: 'choice', choice: choice, state: 'pending' });
    retryFailed(); pump();
  }
  function retryFailed() {
    uploads.forEach(function (u) { if (u.state === 'failed' || u.state === 'rejected') u.state = 'pending'; });
  }
  function counts() {
    var c = { total: 0, done: 0, busy: 0, failed: 0 };
    uploads.forEach(function (u) {
      if (u.kind === 'skip') { if (u.state === 'pending' || u.state === 'uploading') c.busy++; return; }
      if (u.kind !== 'recording') { if (u.state === 'pending' || u.state === 'uploading') c.busy++; else if (u.state !== 'done') c.failed++; return; }
      c.total++;
      if (u.state === 'done') c.done++;
      else if (u.state === 'pending' || u.state === 'uploading') c.busy++;
      else c.failed++;
    });
    return c;
  }
  function nextUpload() {
    for (var i = 0; i < uploads.length; i++) {
      if (uploads[i].state !== 'pending') continue;
      // The English choice updates rows that were already saved, so it waits for running uploads.
      return (uploads[i].kind === 'choice' && active > 0) ? null : uploads[i];
    }
    return null;
  }
  function pump() {
    var u;
    while (active < maxActive && (u = nextUpload())) {
      active++;
      u.state = 'uploading'; onUploadChange();
      uploadWithRetries(u).catch(function (e) { u.error = String(e && e.message || e); u.state = 'failed'; })
        .then(function () { active--; onUploadChange(); pump(); });
    }
  }
  async function uploadWithRetries(u) {
    for (var i = 0; i < RETRY_DELAYS.length; i++) {
      if (RETRY_DELAYS[i]) await sleep(RETRY_DELAYS[i] + Math.random() * 1500);   // a little random, so many people do not all retry together
      try {
        var r = await sendOnce(u);
        if (r && r.ok) {
          u.state = 'done';
          if (u.kind === 'recording') {
            S.done[u.key] = 'uploaded'; saveState();
            if (u.take && u.take.url) { /* keep url for playback only while on screen */ }
            u.take = null; // free memory
          }
          if (u.kind === 'choice') { S.choiceSaved = u.choice; saveState(); }
          return;
        }
        u.error = (r && r.error) || 'unknown';
        if (PERMANENT.indexOf(u.error) >= 0) { u.state = 'rejected'; return; }
      } catch (e) {
        u.error = String(e && e.message || e);
        // Sent with the next try, for the "Status" tab. Not the participant's own lost connection.
        if (navigator.onLine !== false) u.retryReason = /^HTTP/.test(u.error) ? u.error.toLowerCase() : e instanceof SyntaxError ? 'not a normal answer' : 'no answer';
      }
      maxActive = 1;
    }
    u.state = 'failed';
  }
  async function sendOnce(u) {
    var t0 = Date.now(), t1 = 0, size = 0, outcome = 'failed', giveUp = 0;
    try {
      var body = u.kind === 'recording' ? await recordingPayload(u) : u.kind === 'skip' ? skipPayload(u) : choicePayload(u);
      t1 = Date.now(); size = body.length;
      if (DEMO) { await sleep(300 + Math.random() * 400); outcome = 'ok (test mode)'; return { ok: true, demo: true }; }
      // A connection that went silent is given up and tried again (the server never saves a recording twice).
      // Long enough for a very slow connection: 2 minutes, plus the time to send at 10 KB a second.
      var stopper = window.AbortController ? new AbortController() : null;
      if (stopper) giveUp = setTimeout(function () { stopper.abort(); }, 120000 + size / 10);
      var res = await fetch(C.submitUrl, {
        method: 'POST', redirect: 'follow', cache: 'no-store',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: body, signal: stopper ? stopper.signal : undefined
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var out = await res.json();
      outcome = (out && out.ok) ? (out.duplicate ? 'duplicate' : 'ok') : 'error: ' + (out && out.error);
      return out;
    } catch (e) {
      outcome = 'failed: ' + String(e && e.message || e).slice(0, 80);
      throw e;
    } finally {
      clearTimeout(giveUp);
      try {
        var what = u.kind === 'choice' ? 'english choice' : u.item.promptId + (u.kind === 'skip' ? ' (skipped)' : '');
        noteTiming(new Date().toLocaleTimeString('en-GB') + '  ' + what + '  |  total ' + secs(Date.now() - t0) +
          '  (prepare ' + secs((t1 || Date.now()) - t0) + ', send + server ' + secs(t1 ? Date.now() - t1 : 0) + ')  |  ' +
          (size / 1048576).toFixed(2) + ' MB  |  ' + outcome);
      } catch (e2) {}
    }
  }

  // ---- Upload timing (measurement only; changes nothing that is sent or saved) ----
  // Every upload writes one line to the browser console. With ?debug=1 at the end
  // of the link, the same lines are also listed at the bottom of the page.
  var DEBUG = /[?&]debug=1(&|$)/.test(location.search);
  var timingLines = [];
  var savingStartedAt = 0;
  function secs(ms) { return (ms / 1000).toFixed(1) + ' s'; }
  function noteTiming(line) {
    timingLines.push(line);
    try { console.log('[upload timing] ' + line); } catch (e) {}
    if (!DEBUG) return;
    var box = document.getElementById('debug-timing');
    if (!box) {
      box = h('div', { id: 'debug-timing', class: 'notice tip', dir: 'ltr' });
      box.style.maxWidth = '560px'; box.style.margin = '0 auto 32px'; box.style.whiteSpace = 'pre-wrap';
      box.style.fontFamily = 'ui-monospace, Menlo, Consolas, monospace'; box.style.fontSize = '.75rem';
      document.body.appendChild(box);   // outside the page area, so changing screens never removes it
    }
    box.textContent = 'Upload timing (shown only with ?debug=1)\n\n' + timingLines.join('\n');
  }
  function choiceLabel() {
    if (S.lang === 'en') return 'n/a (chose English)';
    if (S.choseEnglish === 'already') return 'already recorded English';
    if (S.choseEnglish === 'yes') return 'yes';
    if (S.choseEnglish === 'no') return 'no';
    return 'not answered yet';
  }
  function flatAnswers() {
    var out = {};
    C.questions.forEach(function (q) {
      var a = S.answers[q.id];
      if (!isShown(q) || !a || !a.selected || !a.selected.length) { out[q.id] = ''; return; }
      out[q.id] = a.selected.filter(function (v) { return !excludedBy(q, v); }).map(function (v) {
        var o = q.options.filter(function (x) { return x.value === v; })[0];
        return (o && o.askText) ? v + ': ' + (a.other || '').trim() : v;
      }).join('; ');
    });
    return out;
  }
  function confirmKey() {
    for (var i = 0; i < C.questions.length; i++) {
      var q = C.questions[i], a = S.answers[q.id];
      if (!q.confirmBoxes || !a || !a.selected) continue;
      for (var j = 0; j < a.selected.length; j++) {
        var o = q.options.filter(function (x) { return x.value === a.selected[j]; })[0];
        if (o && o.confirm && S.confirmed[q.id]) return o.confirm;
      }
    }
    return 'none (not needed)';
  }
  function rowFields(type, item) {
    return {
      type: type, hp: S.hp || '',
      participantId: S.id,
      recordingLanguage: item.lang, interfaceLanguage: S.lang,
      sectionId: item.sectionId, promptNumber: item.promptNumber,
      promptId: item.promptId, promptText: item.text, promptSetVersion: C.promptSetVersion || '',
      answers: flatAnswers(), ageConsentCheckbox: confirmKey(),
      choseOptionalEnglish: choiceLabel(),
      consentGiven: 'yes', consentTime: S.consent && S.consent.time, consentVersion: S.consent && S.consent.version,
      deviceType: DEVICE,
      clientVersion: APP_VERSION
    };
  }
  function skipPayload(u) {
    var d = rowFields('skipped', u.item);
    d.quality = 'skipped';
    d.retryReason = u.retryReason;
    return JSON.stringify(d);
  }
  async function recordingPayload(u) {
    var audio = await toBase64(u.take.wav);
    return JSON.stringify({
      type: 'recording', hp: S.hp || '',
      participantId: S.id,
      recordingLanguage: u.item.lang, interfaceLanguage: S.lang,
      sectionId: u.item.sectionId, promptNumber: u.item.promptNumber,
      promptId: u.item.promptId, promptText: u.item.text, promptSetVersion: C.promptSetVersion || '',
      answers: flatAnswers(), ageConsentCheckbox: confirmKey(),
      choseOptionalEnglish: choiceLabel(),
      consentGiven: 'yes', consentTime: S.consent && S.consent.time, consentVersion: S.consent && S.consent.version,
      deviceType: DEVICE,
      sampleRate: u.take.sampleRate, durationSec: u.take.duration, peakLevel: u.take.peak,
      audioSettings: u.take.settings, quality: u.take.quality,
      clientVersion: APP_VERSION,
      retryReason: u.retryReason,
      audio: audio
    });
  }
  function choicePayload(u) {
    return JSON.stringify({ type: 'english_choice', hp: S.hp || '', participantId: S.id, choice: u.choice, retryReason: u.retryReason });
  }
  function toBase64(buf) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(String(r.result).split(',')[1]); };
      r.onerror = function () { reject(r.error); };
      r.readAsDataURL(new Blob([buf], { type: 'audio/wav' }));
    });
  }
  function onUploadChange() {
    if (S.screen === 'saving') updateSaving();
    var bar = document.getElementById('conn');
    if (bar) bar.hidden = !uploads.some(function (u) { return u.state === 'failed'; });
  }
  window.addEventListener('online', function () { if (S.screen === 'error') goSaving(); else { retryFailed(); pump(); } });
  window.addEventListener('beforeunload', function (e) {
    if (uploads.some(function (u) { return u.state !== 'done' && !(u.kind === 'skip' && u.state !== 'pending' && u.state !== 'uploading'); })) { e.preventDefault(); e.returnValue = ''; }
  });

  // ======================================================================
  // 5. Microphone recording -> uncompressed 16-bit mono WAV
  // ======================================================================
  var session = null;

  async function startMic(cb) {
    var AC = window.AudioContext || window.webkitAudioContext;
    var ctx = new AC();                         // created inside the tap (needed on iPhone)
    if (ctx.resume) ctx.resume().catch(function () {});
    var s = { ctx: ctx, chunks: [], length: 0, stopped: false, peak: 0 };
    session = s;
    try {
      s.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 },
        video: false
      });
    } catch (err) { cleanupMic(s); session = null; throw err; }
    if (s.stopped) { cleanupMic(s); return null; }
    if (ctx.state !== 'running') { try { await ctx.resume(); } catch (e) {} }

    var track = s.stream.getAudioTracks()[0];
    var st = (track && track.getSettings) ? track.getSettings() : {};
    s.sampleRate = ctx.sampleRate;
    s.maxSamples = Math.round(MAX_SECONDS * ctx.sampleRate);
    var src = ctx.createMediaStreamSource(s.stream);
    var sink = ctx.createGain(); sink.gain.value = 0; sink.connect(ctx.destination);
    var onData = function (f32) {
      if (s.stopped) return;
      var room = s.maxSamples - s.length;
      if (room <= 0) return;
      var data = f32.length > room ? f32.subarray(0, room) : f32;
      s.chunks.push(data); s.length += data.length;
      var p = 0;
      for (var i = 0; i < data.length; i++) { var a = data[i] < 0 ? -data[i] : data[i]; if (a > p) p = a; }
      cb.onLevel(p, s.length / s.sampleRate);
      if (s.length >= s.maxSamples) cb.onMax();
    };
    var node = null;
    if (window.AudioWorkletNode && ctx.audioWorklet) {
      try {
        await ctx.audioWorklet.addModule('recorder-worklet.js');
        node = new AudioWorkletNode(ctx, 'pcm-capture', {
          numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1],
          channelCount: 1, channelCountMode: 'explicit', channelInterpretation: 'speakers'
        });
        node.port.onmessage = function (e) { onData(e.data); };
        s.engine = 'worklet';
      } catch (e) { node = null; }
    }
    if (!node) {
      node = ctx.createScriptProcessor(4096, 1, 1);
      node.onaudioprocess = function (e) { onData(new Float32Array(e.inputBuffer.getChannelData(0))); };
      s.engine = 'scriptprocessor';
    }
    if (s.stopped) { cleanupMic(s); return null; }
    src.connect(node); node.connect(sink);
    s.src = src; s.node = node; s.sink = sink;
    s.micRate = typeof st.sampleRate === 'number' ? st.sampleRate : null;   // what the microphone itself reports
    s.settings = [
      'echoCancellation=' + fmt(st.echoCancellation),
      'noiseSuppression=' + fmt(st.noiseSuppression),
      'autoGainControl=' + fmt(st.autoGainControl),
      'micSampleRate=' + fmt(st.sampleRate),
      'channelCount=' + fmt(st.channelCount),
      'engine=' + s.engine
    ].join('; ');
    return s;
  }
  function fmt(v) { return v === undefined ? 'not reported' : String(v); }

  function stopMic(s) {
    s.stopped = true;
    var samples = new Float32Array(s.length), o = 0;
    s.chunks.forEach(function (c) { samples.set(c, o); o += c.length; });
    cleanupMic(s);
    if (session === s) session = null;
    return samples;
  }
  function cleanupMic(s) {
    s.stopped = true;
    try { if (s.src) s.src.disconnect(); } catch (e) {}
    try { if (s.node) { s.node.disconnect(); if (s.node.port) s.node.port.onmessage = null; s.node.onaudioprocess = null; } } catch (e) {}
    try { if (s.stream) s.stream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
    try { if (s.ctx && s.ctx.state !== 'closed') s.ctx.close(); } catch (e) {}
  }

  function analyse(samples, rate) {
    var peak = 0, clipped = 0;
    for (var i = 0; i < samples.length; i++) {
      var a = samples[i] < 0 ? -samples[i] : samples[i];
      if (a > peak) peak = a;
      if (a >= 0.98) clipped++;
    }
    var flags = [];
    if (samples.length / rate < 1) flags.push('short');   // shorter than 1 second
    // "Nothing heard" only when almost silent. Some phones record normal speech very softly (peaks of
    // about 0.02), so this must stay well below that: 0.004 still catches a dead or muted microphone.
    if (peak < 0.004) flags.push('quiet');
    if (clipped >= 10) flags.push('clipping');
    return { peak: peak, flags: flags };
  }

  function encodeWav(samples, rate) {
    var buf = new ArrayBuffer(44 + samples.length * 2), v = new DataView(buf);
    function str(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVE');
    str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, samples.length * 2, true);
    for (var i = 0, o = 44; i < samples.length; i++, o += 2) {
      var x = samples[i] > 1 ? 1 : (samples[i] < -1 ? -1 : samples[i]);
      v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7FFF, true);
    }
    return buf;
  }

  // ======================================================================
  // 6. Screens
  // ======================================================================
  function go(screen) {
    // iPhone: close the keyboard and jump to the top before swapping pages, or the new
    // (shorter) page can stay out of view and look like a blank white screen.
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
    window.scrollTo(0, 0);
    S.screen = screen; saveState(); render();
    window.scrollTo(0, 0);
    requestAnimationFrame(function () { window.scrollTo(0, 0); });
    setTimeout(function () { window.scrollTo(0, 0); }, 250);
  }

  function render() {
    stopPlayback();
    var lang = S.lang;
    document.documentElement.lang = lang || 'en';
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    document.title = lang ? t('welcomeTitle') : (tl('en', 'welcomeTitle') || document.title);
    root.textContent = '';
    if (DEMO) root.appendChild(h('div', { class: 'test-banner', dir: 'ltr', text: C.testModeBanner }));
    var fn = { language: rLanguage, consent: rConsent, questions: rQuestions, recording: rRecording,
               offer: rOffer, saving: rSaving, error: rError, thanks: rThanks }[S.screen] || rLanguage;
    try { fn(); } catch (err) { showCrash(err); }
  }
  // Never leave a blank page: if something breaks, say so and offer a fresh start.
  function showCrash(err) {
    try { console.error(err); } catch (e) {}
    root.textContent = '';
    root.appendChild(h('div', { class: 'notice err' },
      h('h2', { dir: 'rtl', text: tl('he', 'crashTitle', 'משהו השתבש בדף') }),
      h('p', { dir: 'rtl', text: tl('he', 'crashText') }),
      h('h2', { dir: 'ltr', text: tl('en', 'crashTitle', 'Something went wrong on this page') }),
      h('p', { dir: 'ltr', text: tl('en', 'crashText') }),
      h('p', { class: 'muted', dir: 'ltr', text: 'Details: ' + String(err && err.message || err).slice(0, 200) })));
    root.appendChild(h('button', { class: 'btn big primary', onclick: function () { clearState(); location.reload(); } },
      tl('he', 'startAgain', 'התחלה מחדש') + ' / ' + tl('en', 'startAgain', 'Start again')));
  }
  window.addEventListener('error', function (e) {
    if (root.childElementCount === 0 || (root.childElementCount === 1 && root.querySelector('.test-banner'))) showCrash(e.error || e.message);
  });

  // ---- Screen 1: language ------------------------------------------------
  function rLanguage() {
    var wrap = h('div', { class: 'lang-screen' },
      h('h1', { dir: 'rtl', text: tl('he', 'welcomeTitle') }),
      h('h1', { dir: 'ltr', text: tl('en', 'welcomeTitle') }),
      h('p', { class: 'muted subtitles' }, h('span', { dir: 'rtl', text: tl('he', 'welcomeSubtitle') }), ' · ',
        h('span', { dir: 'ltr', text: tl('en', 'welcomeSubtitle') }))
    );
    if (IN_APP || !CAN_RECORD) {
      var w = IN_APP ? C.inAppWarning : C.unsupportedWarning;
      var appName = IN_APP === 'app' ? 'app' : IN_APP;
      wrap.appendChild(h('div', { class: 'notice warn' },
        h('p', { dir: 'rtl', text: fill(w.he, { app: appName === 'app' ? 'אפליקציה' : appName }) }),
        h('p', { dir: 'ltr', text: fill(w.en, { app: appName }) })));
    }
    var doneHe = langDone('he'), doneEn = langDone('en');
    if (doneHe && doneEn) wrap.appendChild(h('div', { class: 'notice info' },
      h('p', { dir: 'rtl', text: tl('he', 'allDoneHere') }), h('p', { dir: 'ltr', text: tl('en', 'allDoneHere') })));
    ['he', 'en'].forEach(function (lang) {
      var done = lang === 'he' ? doneHe : doneEn, dir = lang === 'he' ? 'rtl' : 'ltr';
      wrap.appendChild(h('button', { class: 'btn big primary', lang: lang, dir: dir, disabled: done, onclick: function () { chooseLang(lang); } }, tl(lang, 'languageButton')));
      if (done) wrap.appendChild(h('p', { class: 'muted done-note', lang: lang, dir: dir, text: tl(lang, 'doneHere') }));
    });
    if (doneHe || doneEn) wrap.appendChild(h('button', { class: 'btn link', onclick: function () {
      if (!window.confirm(tl('he', 'newParticipantConfirm') + '\n' + tl('en', 'newParticipantConfirm'))) return;
      forgetDevice(); clearState(); S = newState(); go('language');
    } }, h('span', { dir: 'rtl', text: tl('he', 'newParticipant') }), h('br'), h('span', { dir: 'ltr', text: tl('en', 'newParticipant') })));
    root.appendChild(wrap);
  }
  function chooseLang(lang) {
    if (langDone(lang)) { render(); return; }   // a language is recorded only once per person
    S.lang = lang; S.phase = lang; S.index = 0;
    S.choseEnglish = (lang === 'he' && langDone('en')) ? 'already' : null;   // English already recorded: no offer later
    go('consent');
  }

  // "Please don't close this page until you see the thank-you screen."
  function keepOpenNotice() {
    if (tl(S.lang, 'keepOpen')) root.appendChild(h('div', { class: 'notice tip', text: t('keepOpen') }));
  }

  // ---- Screen 2: consent -------------------------------------------------
  function rConsent() {
    var card = h('div', { class: 'card' });
    (C.text[S.lang].consentParagraphs || []).forEach(function (p) { card.appendChild(withEmail(p)); });
    var box = h('input', { type: 'checkbox', id: 'agree' });
    var cont = h('button', { class: 'btn primary grow', disabled: true, onclick: function () {
      S.consent = { time: new Date().toISOString(), version: C.consentVersion };
      go('questions');
    } }, t('continue'));
    box.addEventListener('change', function () { cont.disabled = !box.checked; });
    root.appendChild(h('h1', { text: t('consentTitle') }));
    root.appendChild(card);
    root.appendChild(h('label', { class: 'check', for: 'agree' }, box, h('span', { text: t('consentCheckbox') })));
    root.appendChild(h('div', { class: 'row nav' },
      h('button', { class: 'btn', onclick: function () { S.lang = null; go('language'); } }, t('back')), cont));
  }

  // ---- Screen 3: questions -----------------------------------------------
  function rQuestions() {
    root.appendChild(h('h1', { text: t('questionsTitle') }));
    root.appendChild(h('p', { class: 'muted', text: t('questionsIntro') }));
    var blocks = {};
    C.questions.forEach(function (q) {
      var block = h('div', { class: 'q card', id: 'q_' + q.id });
      blocks[q.id] = block;
      drawQuestion(q, block);
      root.appendChild(block);
    });
    updateShown();
    // Honeypot: invisible to people; bots that fill every field get filtered out by the server.
    var hp = h('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' });
    hp.addEventListener('input', function () { S.hp = hp.value; });
    root.appendChild(h('div', { class: 'hp', 'aria-hidden': 'true' }, h('label', null, 'Website', hp)));

    root.appendChild(h('div', { class: 'row nav' },
      h('button', { class: 'btn', onclick: function () { go('consent'); } }, t('back')),
      h('button', { class: 'btn primary grow', onclick: function () {
        var firstBad = null;
        C.questions.forEach(function (q) {
          var err = questionError(q);
          var b = blocks[q.id];
          b.classList.toggle('has-error', !!err);
          b.querySelector('.error').textContent = err ? t(err) : '';
          if (err && !firstBad) firstBad = b;
        });
        if (firstBad) { firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        S.phase = S.lang; S.index = firstMissing(S.lang);
        go('recording');
      } }, t('continue'))));
  }
  // A question with showIf only appears after a certain answer (or one of a list of answers) to another question.
  function answered(cond) {
    var a = S.answers[cond.question], want = [].concat(cond.answer);
    return !!(a && a.selected && a.selected.some(function (v) { return want.indexOf(v) >= 0; }));
  }
  function isShown(q) { return !q.showIf || answered(q.showIf); }
  // optionalIf: the question is not required after a certain answer to another question.
  function isRequired(q) { return !!q.required && !(q.optionalIf && answered(q.optionalIf)); }
  // notSameAs: an answer already chosen in another question is not offered again ("Other" always is).
  function excludedBy(q, value) {
    if (!q.notSameAs || value === 'Other') return false;
    var other = S.answers[q.notSameAs];
    return !!(other && other.selected && other.selected.indexOf(value) >= 0);
  }
  function refreshDependents(id) {
    C.questions.forEach(function (q) {
      var b = q.notSameAs === id && document.getElementById('q_' + q.id);
      if (b) drawQuestion(q, b);
    });
  }
  // changed: the id of the question just answered (none when the screen is first drawn).
  function updateShown(changed) {
    C.questions.forEach(function (q) {
      var b = q.showIf && document.getElementById('q_' + q.id);
      if (b) b.hidden = !isShown(q);
      // Redraw only when the answer it depends on changed: "(optional)" appears or goes, and an old error is cleared.
      if (b && q.optionalIf && changed === q.optionalIf.question) { b.classList.remove('has-error'); drawQuestion(q, b); }
    });
  }
  function drawQuestion(q, block) {
    block.textContent = '';
    var a = S.answers[q.id] || (S.answers[q.id] = { selected: [], other: '' });
    if (q.notSameAs) a.selected = a.selected.filter(function (v) { return !excludedBy(q, v); });
    block.appendChild(h('span', { class: 'label' }, loc(q.label), isRequired(q) ? null : ' ' + t('optional')));
    var chips = h('div', { class: 'chips', role: q.type === 'multi' ? 'group' : 'radiogroup' });
    q.options.forEach(function (o) {
      if (excludedBy(q, o.value)) return;
      var on = a.selected.indexOf(o.value) >= 0;
      chips.appendChild(h('button', {
        class: 'chip', type: 'button', 'aria-pressed': on ? 'true' : 'false',
        onclick: function () {
          if (q.type === 'multi') {
            a.selected = on ? a.selected.filter(function (v) { return v !== o.value; }) : a.selected.concat([o.value]);
          } else {
            a.selected = on && !isRequired(q) ? [] : [o.value];
          }
          S.confirmed[q.id] = false;
          saveState();
          block.classList.remove('has-error');
          drawQuestion(q, block);
          refreshDependents(q.id);
          updateShown(q.id);
        }
      }, loc(o, S.lang) || o.value));
    });
    block.appendChild(chips);
    var sel = q.options.filter(function (o) { return a.selected.indexOf(o.value) >= 0; });
    var asks = sel.filter(function (o) { return o.askText; })[0];
    if (asks) {
      var inp = h('input', { type: 'text', maxlength: '60', autocomplete: 'off', placeholder: loc(asks.askText), 'aria-label': loc(asks.askText) });
      inp.value = a.other || '';
      inp.addEventListener('input', function () { a.other = inp.value; saveState(); });
      block.appendChild(inp);
    }
    var conf = sel.filter(function (o) { return o.confirm; })[0];
    if (conf && q.confirmBoxes && q.confirmBoxes[conf.confirm]) {
      var cb = h('input', { type: 'checkbox', id: 'cf_' + q.id });
      cb.checked = !!S.confirmed[q.id];
      cb.addEventListener('change', function () { S.confirmed[q.id] = cb.checked; saveState(); });
      block.appendChild(h('label', { class: 'check', for: 'cf_' + q.id }, cb, h('span', { text: loc(q.confirmBoxes[conf.confirm]) })));
    }
    block.appendChild(h('div', { class: 'error' }));
  }
  function questionError(q) {
    if (!isShown(q)) return null;
    var a = S.answers[q.id] || { selected: [] };
    if (isRequired(q) && !a.selected.length) return 'pleaseAnswer';
    var sel = q.options.filter(function (o) { return a.selected.indexOf(o.value) >= 0; });
    if (sel.some(function (o) { return o.askText; }) && !(a.other || '').trim()) return 'pleaseFillText';
    if (sel.some(function (o) { return o.confirm; }) && !S.confirmed[q.id]) return 'pleaseConfirm';
    return null;
  }

  // ---- Recording screens ---------------------------------------------------
  var take = null;          // the current recording, before pressing Next
  var recState = 'idle';    // idle | starting | recording | recorded
  var player = null;
  var meterRaf = 0, lastLevel = 0, lastTime = 0, maxHit = false, micMsg = null;

  function rRecording() {
    var items = itemsFor(S.phase);
    if (S.index >= items.length) { phaseDone(); return; }
    var item = items[S.index];
    var all = phasesSoFar(), totalAll = 0, before = 0;
    all.forEach(function (ph) { var n = itemsFor(ph).length; if (ph === S.phase) before = totalAll; totalAll += n; });
    var nNow = before + S.index + 1;

    root.appendChild(h('div', { class: 'topbar' }, idChip(), h('span', { text: t('progress', { n: nNow, total: totalAll }) })));
    var pb = h('div', { class: 'progressbar' }, h('div'));
    pb.firstChild.style.width = Math.round(100 * (nNow - 1) / totalAll) + '%';
    root.appendChild(pb);
    root.appendChild(h('div', { id: 'conn', class: 'notice warn', hidden: !uploads.some(function (u) { return u.state === 'failed'; }) }, t('connectionProblem')));

    if (S.lang === 'he' && S.phase === 'en' && S.index === 0) root.appendChild(h('div', { class: 'notice warn', text: t('englishPartIntro') }));
    var instr = loc(item.instructions, item.lang); // same language as the prompt itself
    if (instr) root.appendChild(h('p', { class: 'muted', lang: item.lang, dir: item.lang === 'he' ? 'rtl' : 'ltr', text: instr }));
    var promptBox = h('div', { class: 'prompt', lang: item.lang, dir: item.lang === 'he' ? 'rtl' : 'ltr' });
    if (item.type === 'wordlist') {   // words shown spaced apart, one box each
      promptBox.className = 'prompt wordlist';
      item.text.split(/\s*[,\u060C]\s*/).filter(Boolean).forEach(function (w) { promptBox.appendChild(h('span', { class: 'word', text: w })); });
    } else {
      promptBox.textContent = item.text;
    }
    root.appendChild(promptBox);

    var controls = h('div', { class: 'controls', id: 'controls' });
    root.appendChild(controls);
    var nav = h('div', { class: 'row spread nav', id: 'nav' });
    root.appendChild(nav);
    drawControls(item);
  }

  // Silent or shorter than 1 second. The first such take of a prompt must be
  // recorded again; after that Next is allowed anyway (never blocks twice).
  function isEmptyTake(tk) { return !!tk && (tk.flags.indexOf('quiet') >= 0 || tk.flags.indexOf('short') >= 0); }
  function mustRetry(item) { return isEmptyTake(take) && (S.badTries && S.badTries[item.key]) === 1; }
  function resetTake() {
    if (take && take.url) { try { URL.revokeObjectURL(take.url); } catch (e) {} }
    take = null; recState = 'idle'; maxHit = false; micMsg = null;
  }

  function drawControls(item) {
    var controls = document.getElementById('controls'), nav = document.getElementById('nav');
    if (!controls) return;
    controls.textContent = ''; nav.textContent = '';
    cancelAnimationFrame(meterRaf);

    if (recState === 'idle') {
      if (micMsg) controls.appendChild(h('div', { class: 'notice err', text: micMsg }));
      else if (!S.firstPromptSeen) {
        controls.appendChild(h('div', { class: 'notice tip', text: t('micTip') }));   // gentle tip, never blocks
        controls.appendChild(h('p', { class: 'muted', text: t('micHint') }));
      }
      controls.appendChild(h('button', { class: 'btn rec', onclick: function () { beginRecording(item); } }, h('span', { class: 'dot' }), t('record')));
    } else if (recState === 'starting') {
      // Microphone not ready yet: grey button with a spinner, so nobody starts reading too early.
      // It can be pressed (to cancel) only if the microphone takes unusually long.
      var waitBtn = h('button', { class: 'btn rec wait', disabled: true, 'aria-label': t('startingMic'), onclick: function () { endRecording(item); } }, h('span', { class: 'mini-spinner' }));
      controls.appendChild(waitBtn);
      controls.appendChild(h('div', { class: 'status', text: t('startingMic') }));
      setTimeout(function () { if (recState === 'starting' && document.body.contains(waitBtn)) waitBtn.disabled = false; }, 8000);
    } else if (recState === 'recording') {
      controls.appendChild(h('button', { class: 'btn rec', onclick: function () { endRecording(item); } }, h('span', { class: 'square' }), t('stop')));
      var status = h('div', { class: 'status live now' }, h('span', { class: 'pulse' }), t('recordingNow'));
      var meter = h('div', { class: 'meter' }, h('div'));
      var timer = h('div', { class: 'timer', dir: 'ltr', text: '0:00 / ' + clock(MAX_SECONDS) });
      controls.appendChild(status); controls.appendChild(meter); controls.appendChild(timer);
      var tick = function () {
        var db = lastLevel > 0 ? 20 * Math.log10(lastLevel) : -90;
        meter.firstChild.style.width = Math.max(0, Math.min(100, (db + 60) / 60 * 100)) + '%';
        meter.classList.toggle('hot', lastLevel >= 0.98);
        timer.textContent = clock(lastTime) + ' / ' + clock(MAX_SECONDS);
        lastLevel *= 0.85;
        meterRaf = requestAnimationFrame(tick);
      };
      meterRaf = requestAnimationFrame(tick);
    } else if (recState === 'recorded') {
      controls.appendChild(h('p', { class: 'status', text: t('recorded', { sec: take.duration.toFixed(1) }) }));
      if (maxHit) controls.appendChild(h('p', { class: 'muted', text: t('maxReached', { max: MAX_SECONDS }) }));
      var warns = [];
      if (take.flags.indexOf('quiet') >= 0) warns.push(t('warnQuiet'));
      if (take.flags.indexOf('clipping') >= 0) warns.push(t('warnClipping'));
      if (take.flags.indexOf('short') >= 0 && take.flags.indexOf('quiet') < 0) warns.push(t('warnShort'));
      if (warns.length) controls.appendChild(h('div', { class: 'notice warn' }, warns.map(function (w) { return h('p', { text: w }); })));
      var playBtn = h('button', { class: 'btn', onclick: function () { togglePlay(playBtn); } }, '▶ ' + t('play'));
      controls.appendChild(h('div', { class: 'row center' }, playBtn,
        h('button', { class: 'btn', onclick: function () { stopPlayback(); resetTake(); drawControls(item); } }, '↺ ' + t('rerecord'))));
    }

    var busy = recState === 'starting' || recState === 'recording';
    nav.appendChild(ALLOW_SKIP
      ? h('button', { class: 'btn link', disabled: busy, onclick: function () { nextPrompt(item, true); } }, t('skip'))
      : h('span'));
    nav.appendChild(h('button', { class: 'btn primary', disabled: recState !== 'recorded' || mustRetry(item), onclick: function () { nextPrompt(item, false); } }, t('next') + (S.lang === 'he' ? ' ←' : ' →')));
  }
  function clock(sec) { sec = Math.floor(sec); return Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60); }

  async function beginRecording(item) {
    stopPlayback();
    S.firstPromptSeen = true; saveState();
    recState = 'starting'; lastLevel = 0; lastTime = 0; maxHit = false; micMsg = null;
    drawControls(item);
    try {
      var s = await startMic({
        onLevel: function (p, sec) {
          if (p > lastLevel) lastLevel = p;
          lastTime = sec;
          if (recState === 'starting') {
            // The microphone is really recording now: show it clearly, and buzz once where phones allow it (Android).
            recState = 'recording';
            drawControls(item);
            try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) {}
          }
        },
        onMax: function () { maxHit = true; endRecording(item); }
      });
      if (!s) return; // stopped while starting
    } catch (err) {
      recState = 'idle';
      var name = err && err.name;
      micMsg = (name === 'NotAllowedError' || name === 'SecurityError') ? t('micDenied')
             : (name === 'NotFoundError' || name === 'OverconstrainedError') ? t('micNotFound')
             : t('micError', { error: name || String(err) });
      drawControls(item);
    }
  }
  function endRecording(item) {
    var s = session;
    if (recState !== 'starting' && recState !== 'recording') return;
    cancelAnimationFrame(meterRaf);
    if (!s || !s.sampleRate) { // pressed Stop before the microphone was ready
      if (s) cleanupMic(s);
      session = null; recState = 'idle'; drawControls(item); return;
    }
    var samples = stopMic(s);
    if (!samples.length) { recState = 'idle'; drawControls(item); return; }
    var q = analyse(samples, s.sampleRate);
    // Below 32 kHz (recording rate or the microphone's own, e.g. Bluetooth earphones): only noted, never shown or blocked.
    if (s.sampleRate < 32000 || (s.micRate && s.micRate < 32000)) q.flags.push('low_sample_rate');
    var wav = encodeWav(samples, s.sampleRate);
    take = {
      wav: wav, url: URL.createObjectURL(new Blob([wav], { type: 'audio/wav' })),
      sampleRate: s.sampleRate, duration: Math.round(samples.length / s.sampleRate * 100) / 100,
      settings: s.settings, flags: q.flags, quality: q.flags.length ? q.flags.join('; ') : 'ok',
      peak: Math.round(q.peak * 10000) / 10000
    };
    if (isEmptyTake(take)) { S.badTries = S.badTries || {}; S.badTries[item.key] = (S.badTries[item.key] || 0) + 1; saveState(); }
    recState = 'recorded';
    drawControls(item);
  }
  function togglePlay(btn) {
    if (player) { stopPlayback(); btn.textContent = '▶ ' + t('play'); return; }
    player = new Audio(take.url);
    player.onended = function () { player = null; btn.textContent = '▶ ' + t('play'); };
    player.play().catch(function () { player = null; btn.textContent = '▶ ' + t('play'); });
    btn.textContent = '■ ' + t('stopPlay');
  }
  function stopPlayback() { if (player) { try { player.pause(); } catch (e) {} player = null; } }

  var lastNext = 0;
  function nextPrompt(item, skipped) {
    if (skipped && Date.now() - lastNext < 600) return;   // a double tap on "Skip" skips one sentence, not two
    lastNext = Date.now();
    stopPlayback();
    if (skipped) { S.done[item.key] = 'skipped'; enqueueSkip(item); }
    else { enqueueRecording(item, take); take.url && URL.revokeObjectURL(take.url); take.url = null; }
    take = null; resetTake();
    S.index = S.index + 1;
    var items = itemsFor(S.phase);
    while (S.index < items.length && S.done[items[S.index].key]) S.index++;   // after a reload: do not ask again for sentences that are already saved
    saveState();
    if (S.index >= items.length) { phaseDone(); return; }
    go('recording');
  }
  function phaseDone() {
    markLangDone(S.phase);
    if (S.lang === 'he' && S.phase === 'he' && S.choseEnglish == null && langDone('en')) S.choseEnglish = 'already';   // English was already recorded: no offer
    if (S.lang === 'he' && S.phase === 'he' && itemsFor('en').length && S.choseEnglish == null) { go('offer'); return; }
    // After a reload in the English part, a lost Hebrew sentence is recorded again first. Then go on with English.
    if (S.lang === 'he' && S.phase === 'he' && S.choseEnglish === 'yes' && firstMissing('en') < itemsFor('en').length) {
      S.phase = 'en'; S.index = firstMissing('en'); go('recording'); return;
    }
    goSaving();
  }

  // Stop a recording if the phone locks or the tab is hidden
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && (recState === 'recording' || recState === 'starting')) {
      var items = itemsFor(S.phase);
      endRecording(items[S.index]);
    }
  });

  // ---- Hebrew only: continue to English? ---------------------------------------
  function rOffer() {
    root.appendChild(h('div', { class: 'topbar' }, idChip()));
    root.appendChild(h('h1', { text: t('offerTitle') }));
    root.appendChild(h('div', { class: 'card' }, h('p', { text: t('offerText') })));
    var tooSoon = function () { return Date.now() - lastNext < 600; };   // the second half of a double tap on "Next"
    root.appendChild(h('button', { class: 'btn big primary', onclick: function () {
      if (tooSoon()) return;
      S.choseEnglish = 'yes'; enqueueChoice('yes');
      S.phase = 'en'; S.index = firstMissing('en');
      go('recording');
    } }, t('continueEnglish')));
    root.appendChild(h('button', { class: 'btn big', onclick: function () {
      if (tooSoon()) return;
      S.choseEnglish = 'no'; enqueueChoice('no');
      goSaving();
    } }, t('finish')));
  }

  // ---- Saving / error / thank you ---------------------------------------------
  function goSaving() { if (!savingStartedAt) savingStartedAt = Date.now(); retryFailed(); go('saving'); pump(); }

  function rSaving() {
    root.appendChild(h('div', { class: 'topbar' }, idChip()));
    root.appendChild(h('div', { class: 'card center' },
      h('h1', { text: t('savingTitle') }),
      tl(S.lang, 'savingText') ? h('p', { text: t('savingText') }) : null,
      h('div', { class: 'spinner' }),
      h('div', { class: 'progressbar' }, h('div', { id: 'savebar' })),
      h('p', { class: 'muted', id: 'savetext' })));
    keepOpenNotice();   // the blue "don't close until the thank-you screen" note: only here
    updateSaving();
  }
  function updateSaving() {
    var c = counts();
    var bar = document.getElementById('savebar'), txt = document.getElementById('savetext');
    if (bar) bar.style.width = (c.total ? Math.round(100 * c.done / c.total) : 100) + '%';
    if (txt) txt.textContent = t('savingProgress', { done: c.done, total: c.total });
    if (c.busy) return;
    if (c.failed) { S.screen = 'error'; saveState(); render(); return; }
    setTimeout(finishStudy, 400);
  }
  function rError() {
    root.appendChild(h('div', { class: 'topbar' }, idChip()));
    root.appendChild(h('div', { class: 'notice err' }, h('h2', { text: t('errorTitle') }), h('p', { text: t('errorText') })));
    var c = counts();
    root.appendChild(h('p', { class: 'muted', text: t('savingProgress', { done: c.done, total: c.total }) }));
    root.appendChild(h('button', { class: 'btn big primary', onclick: goSaving }, t('tryAgain')));
  }
  function finishStudy() {
    if (S.screen !== 'saving') return;
    var c = counts();
    if (c.busy || c.failed) return;
    if (savingStartedAt) { try { noteTiming('Waited on the "Saving" screen: ' + secs(Date.now() - savingStartedAt)); } catch (e) {} savingStartedAt = 0; }
    clearState();                 // the next person on this device starts fresh
    uploads = [];
    S.screen = 'thanks';
    render();
  }
  function rThanks() {
    var copyBtn = h('button', { class: 'btn', onclick: function () {
      var done = function () { copyBtn.textContent = t('copied'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(S.id).then(done, function () {});
    } }, t('copyId'));
    root.appendChild(h('div', { class: 'card center' },
      h('h1', { text: t('thanksTitle') }),
      h('p', { text: t('thanksText') }),
      h('p', { class: 'muted', text: t('thanksIdLabel') }),
      h('div', { class: 'idbox', text: S.id }),
      copyBtn,
      withEmail(C.text[S.lang].deletionText || C.text.en.deletionText, null, 'muted')));
  }

  // ======================================================================
  // 7. Start (resume after an accidental reload, if any)
  // ======================================================================
  (function resume() {
    if (!S.lang) S.screen = 'language';
    if (['recording', 'offer', 'saving', 'error'].indexOf(S.screen) >= 0) {
      // Recordings that were not yet confirmed as saved are lost on reload: ask for those again.
      var phases = phasesSoFar(), target = null;
      for (var i = 0; i < phases.length; i++) {
        var idx = firstMissing(phases[i]);
        if (idx < itemsFor(phases[i]).length) { target = { phase: phases[i], index: idx }; break; }
      }
      if (target) { S.phase = target.phase; S.index = target.index; S.screen = 'recording'; }
      else if (S.lang === 'he' && S.choseEnglish == null && itemsFor('en').length) S.screen = 'offer';
      else S.screen = 'saving';
    }
    if (S.screen === 'thanks') { clearState(); S = newState(); }
    if (S.lang && langDone(S.lang) && (S.screen === 'consent' || S.screen === 'questions')) { S.lang = null; S.screen = 'language'; }
    saveState();
    render();
    // The page was reloaded before the English choice was saved: send it again.
    if ((S.choseEnglish === 'yes' || S.choseEnglish === 'no') && S.choiceSaved !== S.choseEnglish && S.screen !== 'language') enqueueChoice(S.choseEnglish);
  })();
  // A page brought back from the browser's memory (Back/Forward) may be out of date: reload it from what was saved.
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    var saved = loadState();
    if (S.screen !== 'thanks' && (!saved || saved.id !== S.id || saved.screen !== S.screen)) location.reload();
  });

  // ======================================================================
  // Settings-file checks
  // ======================================================================
  function checkConfig(c) {
    var out = [];
    if (!c.text || !c.text.he || !c.text.en) out.push('- "text" must have both "he" and "en" parts.');
    if (!c.prompts || !Array.isArray(c.prompts.he) || !Array.isArray(c.prompts.en)) out.push('- "prompts" must have both "he" and "en" lists.');
    else ['he', 'en'].forEach(function (lang) {
      var seen = {};
      c.prompts[lang].forEach(function (sec, i) {
        var where = 'prompts.' + lang + ', section ' + (i + 1);
        if (!sec || !/^[A-Za-z0-9_-]{1,40}$/.test(sec.id || '')) out.push('- ' + where + ': id must use only English letters, numbers, _ or - (no spaces). Now: "' + (sec && sec.id) + '"');
        else if (seen[sec.id]) out.push('- ' + where + ': id "' + sec.id + '" is used twice.');
        else seen[sec.id] = true;
        if (!sec || !Array.isArray(sec.items) || !sec.items.length) out.push('- ' + where + ': "items" must list at least one sentence.');
        if (sec && sec.type != null && sec.type !== 'sentence' && sec.type !== 'wordlist') out.push('- ' + where + ': type must be "sentence" or "wordlist". Now: "' + sec.type + '"');
      });
    });
    if (!c.prompts || !c.prompts.he || !c.prompts.he.length) out.push('- prompts.he needs at least one section.');
    if (!c.prompts || !c.prompts.en || !c.prompts.en.length) out.push('- prompts.en needs at least one section.');
    if (!Array.isArray(c.questions)) out.push('- "questions" must be a list.');
    else c.questions.forEach(function (q, i) {
      if (!q.id) out.push('- question ' + (i + 1) + ' has no id.');
      if (!Array.isArray(q.options) || !q.options.length) out.push('- question ' + (q.id || i + 1) + ' has no options.');
      if (q.notSameAs && !c.questions.some(function (x) { return x.id === q.notSameAs; })) out.push('- question ' + (q.id || i + 1) + ': notSameAs must name an existing question id.');
      [['showIf', q.showIf], ['optionalIf', q.optionalIf]].forEach(function (p) {
        if (p[1] && ![].concat(p[1].answer).every(function (ans) { return c.questions.some(function (x) { return x.id === p[1].question && (x.options || []).some(function (o) { return o.value === ans; }); }); })) out.push('- question ' + (q.id || i + 1) + ': ' + p[0] + ' must name an existing question id and its answer values.');
      });
    });
    if (!c.contactEmail) out.push('- contactEmail is empty.');
    if (!c.promptSetVersion) out.push('- promptSetVersion is empty (e.g. "v1").');
    return out;
  }
  function showConfigProblem(lines) {
    root.textContent = '';
    root.appendChild(h('div', { class: 'notice err' },
      h('h2', { dir: 'ltr', text: 'Settings problem (only you should ever see this)' }),
      h('div', { class: 'config-problem', text: lines.join('\n') })));
  }
})();
