(() => {
  // ---- 8-bit Web Audio Synthesizer (always on, no external audio files) ----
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
      const papers = document.getElementById("stat-papers");
      const cit = document.getElementById("stat-citations");
      const hidx = document.getElementById("stat-hindex");
      const i10 = document.getElementById("stat-i10");
      const updated = document.getElementById("stat-updated");

      if (papers && data.papers !== undefined && data.papers !== null) papers.textContent = data.papers;
      if (cit && data.citations !== undefined && data.citations !== null) cit.textContent = data.citations;
      if (hidx && data.h_index !== undefined && data.h_index !== null) hidx.textContent = data.h_index;
      if (i10 && data.i10_index !== undefined && data.i10_index !== null) i10.textContent = data.i10_index;
      if (updated && data.updated_at) updated.textContent = `UPDATED AT: ${data.updated_at} (OPENALEX)`;
    })
    .catch(() => {
      // Keep default "--" placeholders if scholar.json is unavailable
    });

  // ---- Live Jakarta (WIB / UTC+7) Clock ----
  const clockEl = document.getElementById("wib-clock");
  if (clockEl) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => {
      clockEl.textContent = fmt.format(new Date());
    };
    tick();
    setInterval(tick, 1000);
  }
})();
