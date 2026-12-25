// The generator and the language of the page. The texts are in data/strings.js.
const ICONS = {
  finger:
    '<path d="M12 11v3a8 8 0 0 1-1.2 4.2"/><path d="M8 9.5a4 4 0 0 1 8 0V12a12 12 0 0 1-.6 3.8"/><path d="M5 12V9.5a7 7 0 0 1 12.5-4.3"/><path d="M19 9.5V12"/>',
  word: '<path d="M4 7V5h16v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  cloud:
    '<path d="M7 18a4 4 0 0 1-.6-8 6 6 0 0 1 11.4 1.5A3.5 3.5 0 0 1 17.5 18H7Z"/><path d="m4 4 16 16"/>',
  clip: '<rect x="7" y="4" width="10" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M10 12h4"/>',
  sliders:
    '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="m3 3 18 18"/>',
  plan: '<path d="M12 12c-2-2.7-3.6-4-5.5-4a4 4 0 0 0 0 8c1.9 0 3.5-1.3 5.5-4Zm0 0c2 2.7 3.6 4 5.5 4a4 4 0 0 0 0-8c-1.9 0-3.5 1.3-5.5 4Z"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3M13.5 9.5l2 2"/>',
  archive:
    '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  shield:
    '<path d="M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
};
const SHOTS = ["generator", "vault", "settings"];

// Same rules as the app: crypto randomness without modulo bias, at least one
// character of each selected type, then a Fisher-Yates shuffle.
const SETS = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  special: "!@#$%^&*()_+[]{}|;:,.<>?",
};
const HINTS = {
  lowercase: "a-z",
  uppercase: "A-Z",
  digits: "0-9",
  special: "!@#",
};
const LEVELS = [
  { min: 0, color: "var(--weak)" },
  { min: 45, color: "var(--fair)" },
  { min: 65, color: "var(--good)" },
  { min: 85, color: "var(--strong)" },
];

const randomInt = (max) => {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= limit);
  return buf[0] % max;
};
const pick = (chars) => chars[randomInt(chars.length)];
const generate = (length, types) => {
  const all = types.map((t) => SETS[t]).join("");
  const chars = types.map((t) => pick(SETS[t]));
  while (chars.length < length) chars.push(pick(all));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
};

const $ = (id) => document.getElementById(id);
const browserLang = (navigator.language || "en").toLowerCase().slice(0, 2);
const state = {
  lang: STRINGS[browserLang] ? browserLang : "en",
  enabled: { lowercase: true, uppercase: true, digits: true, special: true },
  fact: Math.floor(Math.random() * 6),
  hidden: true, // As in the app: only the eye shows it.
  example: true, // Until the person makes the first one.
};
const s = () => STRINGS[state.lang];
let password = "";

// Plays a short animation of the style sheet again, even if it is still running.
const play = (el, name) => {
  el.classList.remove(name);
  void el.offsetWidth;
  el.classList.add(name);
};

// Long passwords get smaller letters to stay in one line. When they would be too
// small to read, they go back to the full size, in two lines of the same length.
const LETTER = 0.6; // width of a letter, for each px of its height
const fitPassword = () => {
  const { length } = password;
  const width = $("pw").parentElement.clientWidth;
  const size = Math.min(20, Math.floor((width / length / LETTER) * 10) / 10);
  const oneLine = size >= 14;
  $("pw").style.fontSize = `${oneLine ? size : 20}px`;
  $("pw").style.maxWidth = oneLine ? "" : `${Math.ceil(length / 2) + 0.5}ch`;
};
addEventListener("resize", () => password && fitPassword());

// Hidden, it keeps its size: one dot for each character.
const showPassword = () => {
  $("pw").textContent = state.hidden ? "•".repeat(password.length) : password;
  $("hide").setAttribute("aria-pressed", state.hidden);
  $("hide").setAttribute("aria-label", state.hidden ? s().show : s().hide);
  fitPassword();
};

// Shows the password there is, or makes another one first.
const render = ({ fresh = true } = {}) => {
  const length = +$("length").value;
  const types = Object.keys(SETS).filter((t) => state.enabled[t]);
  $("lenOut").textContent = length;
  const { min, max } = $("length");
  $("length").style.setProperty(
    "--fill",
    `${((length - min) / (max - min)) * 100}%`,
  );
  $("hide").disabled = $("regen").disabled = $("copy").disabled = !types.length;
  if (!types.length) {
    // The warning takes the password's place; the box keeps its size.
    showPassword();
    $("pw").style.fontSize = $("pw").style.maxWidth = "";
    $("pw").textContent = s().noType;
    $("pw").classList.add("problem");
    $("meterLabel").textContent = "";
    [...$("meter").children].forEach((bar) => (bar.style.background = ""));
    return;
  }
  $("pw").classList.remove("problem");
  if (fresh) {
    state.example = false;
    password = generate(length, types);
    play($("pw"), "fresh");
  } else if (state.example) password = s().example;
  showPassword();
  if (state.example) {
    // Everybody gets the same example, so it is not strong at all.
    $("meterLabel").textContent = s().exampleNote;
    $("meterLabel").style.color = "";
    return;
  }
  const bits =
    length * Math.log2(types.reduce((n, t) => n + SETS[t].length, 0));
  const index = LEVELS.reduce(
    (found, level, i) => (bits >= level.min ? i : found),
    0,
  );
  [...$("meter").children].forEach(
    (bar, i) => (bar.style.background = i <= index ? LEVELS[index].color : ""),
  );
  $("meterLabel").textContent = s().strength[index];
  $("meterLabel").style.color = LEVELS[index].color;
};

const renderChips = () => {
  $("chips").innerHTML = "";
  Object.keys(SETS).forEach((type) => {
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.setAttribute("role", "switch");
    chip.setAttribute("aria-checked", state.enabled[type]);
    chip.innerHTML = `<span class="mark"></span>${HINTS[type]}<span class="chip-name">${s().types[type]}</span>`;
    chip.onclick = () => {
      state.enabled[type] = !state.enabled[type];
      chip.setAttribute("aria-checked", state.enabled[type]);
      render();
    };
    $("chips").appendChild(chip);
  });
};

const showFact = () => {
  const all = $("factStack").children;
  [...all].forEach((p, i) =>
    p.classList.toggle("on", i === state.fact % all.length),
  );
};

// Phones show the main idea of each card, and a tap opens the whole text. Wider
// screens have room for the whole text, so there is nothing to open.
const phone = matchMedia("(max-width: 600px)");
const featureCard = ([icon, title, brief, text, appOnly], id) => {
  const ico = `<div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</svg></div>`;
  if (!phone.matches) {
    const tag = appOnly ? `<span class="tag">${s().onlyApp}</span>` : "";
    return `<div class="feature">${ico}<h3>${title}${tag}</h3><p>${text}</p></div>`;
  }
  return `
    <div class="feature">
      ${ico}
      <h3><button type="button" aria-expanded="false" aria-controls="${id}">${title}</button></h3>
      <div class="fold brief"><p>${brief}</p></div>
      <div class="fold whole" id="${id}"><p>${text}</p></div>
      <svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </div>`;
};
const renderFeatures = () => {
  for (const id of ["features", "moreFeatures"]) {
    const cards = s()[id].map((feature, i) => featureCard(feature, id + i));
    // Two columns on phones. When a card opens, the cards of the other column
    // share the extra height, so that both end together.
    const column = (side) =>
      `<div class="column">${cards.filter((_, i) => i % 2 === side).join("")}</div>`;
    $(id).innerHTML = phone.matches ? column(0) + column(1) : cards.join("");
  }
  levelFeatures();
};
// Closed cards all get the height of the tallest one, to keep the lines even.
const levelFeatures = () => {
  const section = $("recursos");
  section.style.removeProperty("--card-height");
  if (!phone.matches) return;
  section.classList.add("measuring");
  const heights = [...section.querySelectorAll(".feature:not(.open)")].map(
    (card) => card.getBoundingClientRect().height,
  );
  section.classList.remove("measuring");
  section.style.setProperty("--card-height", `${Math.max(...heights)}px`);
};
$("recursos").addEventListener("click", (event) => {
  const button = event.target.closest(".feature button");
  if (!button) return;
  const chosen = button.closest(".feature");
  // One at a time.
  $("recursos")
    .querySelectorAll(".feature")
    .forEach((card) => {
      const open = card === chosen && !card.classList.contains("open");
      card.classList.toggle("open", open);
      card.querySelector("button").setAttribute("aria-expanded", open);
    });
});
phone.addEventListener("change", renderFeatures);
addEventListener("resize", levelFeatures);
document.fonts.ready.then(levelFeatures);

// On phones the screenshots slide to the side, and the dots say which one it is.
const markShot = () => {
  const box = $("shots");
  const middle = box.getBoundingClientRect().left + box.clientWidth / 2;
  const away = [...box.children].map((shot) => {
    const { left, width } = shot.getBoundingClientRect();
    return Math.abs(left + width / 2 - middle);
  });
  const current = away.indexOf(Math.min(...away));
  [...$("dots").children].forEach((dot, i) =>
    dot.setAttribute("aria-current", i === current),
  );
};
$("shots").addEventListener("scroll", markShot, { passive: true });
$("dots").addEventListener("click", (event) => {
  const index = [...$("dots").children].indexOf(event.target);
  if (index < 0) return;
  const box = $("shots");
  const shot = box.children[index].getBoundingClientRect();
  const gap = (box.clientWidth - shot.width) / 2;
  box.scrollBy({ left: shot.left - box.getBoundingClientRect().left - gap });
});

const applyLanguage = () => {
  const strings = s();
  document.documentElement.lang = { pt: "pt-BR", en: "en", es: "es" }[
    state.lang
  ];
  document.title = strings.title;
  document
    .querySelectorAll("[data-i18n]")
    .forEach((el) => (el.textContent = strings[el.dataset.i18n]));
  document
    .querySelectorAll("[data-i18n-html]")
    .forEach((el) => (el.innerHTML = strings[el.dataset.i18nHtml]));
  document
    .querySelectorAll("[data-i18n-label]")
    .forEach((el) =>
      el.setAttribute("aria-label", strings[el.dataset.i18nLabel]),
    );
  document
    .querySelectorAll("[data-lang]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.lang === state.lang),
    );
  renderFeatures();
  $("dots").innerHTML = SHOTS.map(
    (key) =>
      `<button type="button" aria-label="${strings.shots[key][0]}"></button>`,
  ).join("");
  // Screenshot files: img/generator-pt.png, img/vault-en.png... A missing file
  // shows the placeholder text instead.
  $("shots").innerHTML = SHOTS.map(
    (key) => `
    <figure class="shot">
      <div class="phone"><div class="screen">
        <img src="img/${key}-${state.lang}.png" alt="${strings.shots[key][0]}" width="750" height="1624">
      </div></div>
      <figcaption>${strings.shots[key][0]}<span>${strings.shots[key][1]}</span></figcaption>
    </figure>`,
  ).join("");
  $("shots")
    .querySelectorAll("img")
    .forEach((img) => (img.onerror = () => img.replaceWith(strings.shotSoon)));
  markShot();
  $("factStack").innerHTML = strings.facts.map((f) => `<p>${f}</p>`).join("");
  showFact();
  renderChips();
  render({ fresh: false });
};

let toastTimer;
const toast = (text) => {
  $("toast").textContent = text;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 1800);
};

$("length").oninput = () => render();
$("regen").onclick = () => {
  play($("regen"), "spin");
  render();
};
$("hide").onclick = () => {
  state.hidden = !state.hidden;
  showPassword();
};
// "Generate a password" goes to the generator, which lights up for a moment.
document
  .querySelectorAll('a[href="#gerador"]')
  .forEach((link) =>
    link.addEventListener("click", () => play($("gerador"), "called")),
  );
let copyTimer;
$("copy").onclick = async () => {
  if (!Object.values(state.enabled).some(Boolean)) return;
  if (state.example) {
    toast(s().exampleOnly);
    play($("regen"), "nudge");
    return;
  }
  await navigator.clipboard.writeText(password);
  toast(s().copied);
  $("copy").classList.add("done");
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => $("copy").classList.remove("done"), 1800);
};
$("fact").onclick = () => {
  state.fact += 1;
  showFact();
};
document.querySelectorAll("[data-lang]").forEach(
  (b) =>
    (b.onclick = () => {
      state.lang = b.dataset.lang;
      applyLanguage();
    }),
);
applyLanguage();

// A quick tap ends before the button has time to move: the pressed look stays
// for a moment, so that the person sees it.
document.addEventListener("pointerdown", (event) => {
  const pressed = event.target.closest(
    ".btn-primary, .icon-btn, .chip, .fact, .langs button",
  );
  if (!pressed) return;
  pressed.classList.add("pressed");
  const release = () =>
    setTimeout(() => pressed.classList.remove("pressed"), 160);
  addEventListener("pointerup", release, { once: true });
  addEventListener("pointercancel", release, { once: true });
});
