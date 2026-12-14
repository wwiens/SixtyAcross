"use strict";
(function () {
  const $ = selector => document.querySelector(selector);
  const hero = $("[data-hero]");
  const images = hero.querySelectorAll(".hero-img");
  const dots = document.querySelectorAll("[data-dot]");
  const cycle = $("[data-cycle]");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0, timer, playing = !motion.matches;

  function show(index) {
    current = (index + images.length) % images.length;
    images.forEach((image, i) => {
      image.classList.toggle("is-active", i === current);
      image.setAttribute("aria-hidden", String(i !== current));
      dots[i].classList.toggle("is-active", i === current);
      dots[i].setAttribute("aria-current", String(i === current));
    });
    $("[data-hero-name]").textContent = images[current].dataset.name;
    $("[data-face-count]").textContent = String(current+1).padStart(2,"0") + " / " + images.length;
  }
  function playback(enabled) {
    clearInterval(timer);
    playing = enabled;
    cycle.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
    cycle.classList.toggle("paused", !playing);
    if (playing && !document.hidden)
      timer = setInterval(() => show(current+1), Number(hero.dataset.cycleSeconds)*1000);
  }
  function select(index) {
    playback(false);
    show(index);
  }
  dots.forEach((dot, i) => dot.onclick = () => select(i));
  document.querySelectorAll("[data-step]").forEach(b => {
    b.onclick = () => select(current + Number(b.dataset.step));
  });
  cycle.onclick = () => playback(!playing);
  motion.onchange = () => playback(!motion.matches);
  document.addEventListener("visibilitychange", () => playback(playing));
  hero.onkeydown = event => {
    if (!["Enter"," ","ArrowLeft","ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    select(current + (event.key === "ArrowLeft" ? -1 : 1));
  };
  let start;
  hero.onpointerdown = event => {
    if (event.button !== 0) return;
    start = event.clientX;
    hero.setPointerCapture(event.pointerId);
  };
  hero.onpointercancel = () => { start = undefined; };
  hero.onpointerup = event => {
    if (start === undefined) return;
    select(current + (event.clientX - start > 40 ? -1 : 1));
    start = undefined;
  };
  playback(playing);

  const examples = document.querySelectorAll("[data-example]");
  const features = document.querySelectorAll("[data-feature]");
  examples.forEach((button, i) => button.onclick = () => {
    examples.forEach((option, j) => {
      option.setAttribute("aria-pressed", String(i === j));
      features[j].hidden = i !== j;
    });
  });

  const slider = $("[data-time-slider]");
  const live = $("[data-live]");
  const bars = document.querySelectorAll("[data-bars] .bar");
  const startOfDay = 360, endOfDay = 1440;
  const progress = mins => Math.max(0, (mins-startOfDay)/(endOfDay-startOfDay));
  function display(mins) {
    const fraction = progress(mins);
    const time = (Math.floor(mins/60)%12 || 12) + ":" + String(mins%60).padStart(2,"0");
    const mer = mins < 720 ? "AM" : "PM";
    $("[data-now-time]").textContent = time;
    $("[data-now-mer]").textContent = mer;
    $("[data-now-past]").textContent = Math.floor(fraction*100) + "%";
    $("[data-now-fill]").style.width = fraction*100 + "%";
    slider.value = mins;
    slider.setAttribute("aria-valuetext",time+" "+mer);
    slider.classList.toggle("before-day", mins < startOfDay);
    $("[data-physio]").classList.toggle("event-past", mins >= 480);
    const physio = mins < 480;
    const active = physio ? mins >= 420 : mins >= 1320;
    const until = (physio ? (active ? 480 : 420) : (active ? endOfDay : 1320)) - mins;
    $("[data-event]").textContent = physio ? "Physio" : "Night shift";
    $("[data-event-info]").textContent = active ? "in progress" : physio ? "at 7:00 AM" : "at 10:00 PM";
    $("[data-now-until]").textContent = (until >= 60 ? Math.floor(until/60)+"h " : "") + (until%60) + "m";
    $("[data-event-action]").textContent = active ? "until it ends" : "until it starts";
  }
  function update() {
    const now = new Date();
    const mins = now.getHours()*60 + now.getMinutes();
    if (live.disabled) display(mins);
    const index = mins < startOfDay ? -1 : Math.floor(progress(mins)*bars.length);
    bars.forEach((bar,i) => {
      bar.classList.toggle("is-now", i === index);
      bar.style.background = i < index ? "hsl("+Math.round(i/bars.length*140)+", 84%, 58%)" : "";
    });
  }
  slider.onpointerdown = () => slider.classList.remove("before-day");
  slider.oninput = () => {
    live.disabled = false;
    live.textContent = "Back to now";
    display(Number(slider.value));
  };
  live.onclick = () => {
    live.disabled = true;
    live.textContent = "Local time";
    update();
  };
  update();
  setInterval(update, 30000);
})();
