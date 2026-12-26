(() => {
  // ---- 8-bit Web Audio Synthesizer (no external audio files needed) ----
  let soundEnabled = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration = 0.06, type = "square", volume = 0.06, slideTo = null) {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function sfxMove() {
    playTone(520, 0.045, "square", 0.05, 620);
  }

  function sfxConfirm() {
    playTone(660, 0.06, "square", 0.06);
    setTimeout(() => playTone(990, 0.09, "square", 0.06), 55);
  }

  function sfxToggle(on) {
    playTone(on ? 440 : 300, 0.08, "triangle", 0.07, on ? 780 : 180);
  }

  // Sound toggle button
  const soundBtn = document.getElementById("sound-toggle");
  const soundState = document.getElementById("sound-state");
  if (soundBtn && soundState) {
    soundBtn.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      soundBtn.setAttribute("aria-pressed", String(soundEnabled));
      soundState.textContent = soundEnabled ? "ON" : "OFF";
      if (soundEnabled) sfxToggle(true);
    });
  }

  // ---- RPG Menu Navigation ----
  const items = Array.from(document.querySelectorAll("#menu-list .menu-item"));
  let activeIndex = 0;

  function setActive(index, playSound = false) {
    if (!items.length) return;
    activeIndex = (index + items.length) % items.length;
    items.forEach((el, i) => el.classList.toggle("active", i === activeIndex));
    if (playSound) sfxMove();
  }

  items.forEach((el, idx) => {
    el.addEventListener("mouseenter", () => setActive(idx, true));
    el.addEventListener("focus", () => setActive(idx, false));
    el.addEventListener("click", () => sfxConfirm());
  });

  document.querySelectorAll('[data-sfx="confirm"]').forEach((el) => {
    el.addEventListener("click", () => sfxConfirm());
  });

  document.addEventListener("keydown", (e) => {
    if (!items.length) return;
    if (e.key === "ArrowDown" || e.key.toLowerCase() === "j") {
      e.preventDefault();
      setActive(activeIndex + 1, true);
    } else if (e.key === "ArrowUp" || e.key.toLowerCase() === "k") {
      e.preventDefault();
      setActive(activeIndex - 1, true);
    } else if (e.key === "Enter" && document.activeElement === document.body) {
      sfxConfirm();
      items[activeIndex].click();
    }
  });

  // ---- Load cached Google Scholar stats ----
  fetch("scholar.json", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data) return;
      const cit = document.getElementById("stat-citations");
      const hidx = document.getElementById("stat-hindex");
      const i10 = document.getElementById("stat-i10");
      const updated = document.getElementById("stat-updated");

      if (cit && data.citations !== undefined && data.citations !== null) cit.textContent = data.citations;
      if (hidx && data.h_index !== undefined && data.h_index !== null) hidx.textContent = data.h_index;
      if (i10 && data.i10_index !== undefined && data.i10_index !== null) i10.textContent = data.i10_index;
      if (updated && data.updated_at) updated.textContent = `UPDATED: ${data.updated_at}`;
    })
    .catch(() => {
      // Keep default "--" placeholders if scholar.json is unavailable
    });
})();
