// The living mesh of the opening, and the light that follows the pointer.
// Each drawing below is a line in a 200 x 200 square. A tube follows that line,
// made of rings of points tied to each other, like a 3D model.
const DRAWINGS = [
  // Idea: a light bulb
  "M100 18A56 56 0 0 0 66 119C75 127 78 134 78 144H122C122 134 125 127 134 119A56 56 0 0 0 100 18ZM80 162H120M88 180H112M84 88L100 104 116 88M100 104V142",
  // Drawing: a pencil
  "M30 170L42 126 134 34A10 10 0 0 1 148 34L166 52A10 10 0 0 1 166 66L74 158ZM116 52L148 84M42 126L74 158",
  // Code
  "M64 48L16 100 64 152M136 48L184 100 136 152M116 30L84 170",
  // Test: a lab flask
  "M76 20H124M84 20V76L36 158A15 15 0 0 0 49 180H151A15 15 0 0 0 164 158L116 76V20M58 128C72 118 86 118 100 128S128 138 142 128M92 104A6 6 0 1 0 104 104A6 6 0 1 0 92 104",
  // App: a phone with a padlock
  "M62 12H138A16 16 0 0 1 154 28V172A16 16 0 0 1 138 188H62A16 16 0 0 1 46 172V28A16 16 0 0 1 62 12ZM90 28H110M80 92H120A6 6 0 0 1 126 98V130A6 6 0 0 1 120 136H80A6 6 0 0 1 74 130V98A6 6 0 0 1 80 92ZM84 92V78A16 16 0 0 1 116 78V92",
];
const RING = 8; // points around the tube
const RINGS = 200;
const POINTS = RING * RINGS;
const THICK = 6.5; // of the tube
const CHANGE = 1500; // ms to go from one drawing to the next
const REST = 5200; // ms before it changes by itself
const SHAKE = 900; // px the pointer travels over it to make it change
// From the shadow, bottom left, to the light, top right.
const INKS = [
  ...["#3B4C9C", "#4A60C0", "#5B78DE", "#6C93EA", "#5FAEDC"],
  ...["#4CBFC8", "#3CC9B7", "#6EDCCB", "#A5EFE0", "#E6FFF8"],
];

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const hero = document.querySelector(".hero");
const canvas = document.getElementById("malha");
const pen = canvas.getContext("2d");

// Turns one line of a drawing into many tiny straight steps. The browser can
// measure a line by itself, but on a phone that took seconds.
const STEPS = 48; // for each curve
const stepsOf = (line) => {
  const tokens = line.match(/[A-Z]|-?[\d.]+/g);
  const steps = [];
  let [x, y, command, bendX, bendY] = [0, 0, "", 0, 0];
  const number = () => Number(tokens.shift());
  const go = (toX, toY) => steps.push([(x = toX), (y = toY)]);
  const curve = (at) => {
    for (let i = 1; i <= STEPS; i++) steps.push(at(i / STEPS));
    [x, y] = steps.at(-1);
  };
  const bezier = (x1, y1, x2, y2, x3, y3) => {
    const [x0, y0] = [x, y];
    const mix = (t, p0, p1, p2, p3) =>
      (1 - t) ** 3 * p0 +
      3 * (1 - t) ** 2 * t * p1 +
      3 * (1 - t) * t ** 2 * p2 +
      t ** 3 * p3;
    curve((t) => [mix(t, x0, x1, x2, x3), mix(t, y0, y1, y2, y3)]);
    [bendX, bendY] = [2 * x3 - x2, 2 * y3 - y2];
  };
  // Every arc here is part of a circle.
  const arc = (radius, large, clockwise, toX, toY) => {
    const [halfX, halfY] = [(toX - x) / 2, (toY - y) / 2];
    const half = Math.hypot(halfX, halfY);
    const r = Math.max(radius, half);
    const off = Math.sqrt(r * r - half * half) / half;
    const side = large === clockwise ? -1 : 1;
    const centerX = x + halfX - side * off * halfY;
    const centerY = y + halfY + side * off * halfX;
    const start = Math.atan2(y - centerY, x - centerX);
    let turn = Math.atan2(toY - centerY, toX - centerX) - start;
    if (clockwise && turn < 0) turn += 2 * Math.PI;
    if (!clockwise && turn > 0) turn -= 2 * Math.PI;
    curve((t) => [
      centerX + r * Math.cos(start + turn * t),
      centerY + r * Math.sin(start + turn * t),
    ]);
  };
  while (tokens.length) {
    if (/[A-Z]/.test(tokens[0])) command = tokens.shift();
    if (command === "M" || command === "L") go(number(), number());
    else if (command === "H") go(number(), y);
    else if (command === "V") go(x, number());
    else if (command === "Z") go(...steps[0]);
    else if (command === "C")
      bezier(number(), number(), number(), number(), number(), number());
    else if (command === "S")
      bezier(bendX, bendY, number(), number(), number(), number());
    else {
      const radius = number();
      tokens.splice(0, 2); // The other radius, equal, and the rotation.
      arc(radius, number(), number(), number(), number());
    }
  }
  return steps;
};
// The line, with its length and the point at any distance from its start.
const measure = (line) => {
  const steps = stepsOf(line);
  const reached = [0];
  for (let i = 1; i < steps.length; i++)
    reached.push(
      reached[i - 1] +
        Math.hypot(
          steps[i][0] - steps[i - 1][0],
          steps[i][1] - steps[i - 1][1],
        ),
    );
  const pointAt = (distance) => {
    let i = reached.findIndex((far) => far >= distance);
    if (i < 0) i = reached.length - 1;
    if (i === 0) return { x: steps[0][0], y: steps[0][1] };
    const part = Math.min(
      1,
      (distance - reached[i - 1]) / (reached[i] - reached[i - 1] || 1),
    );
    const [from, to] = [steps[i - 1], steps[i]];
    return {
      x: from[0] + (to[0] - from[0]) * part,
      y: from[1] + (to[1] - from[1]) * part,
    };
  };
  return { length: reached.at(-1), pointAt };
};

// Every point of a drawing: where it is, and which way it faces.
const pointsOf = (drawing) => {
  const lines = drawing.split(/(?=M)/).map(measure);
  const lengths = lines.map((line) => line.length);
  let length = lengths.reduce((sum, one) => sum + one, 0);
  let left = RINGS;
  return lines.flatMap((line, n) => {
    // Each line gets rings according to its size, so they are evenly spaced.
    const rings = Math.round((left * lengths[n]) / length);
    left -= rings;
    length -= lengths[n];
    return Array.from({ length: rings }, (_, r) => {
      const at = (lengths[n] * r) / Math.max(1, rings - 1);
      const { x, y } = line.pointAt(at);
      // Looking a little to each side also softens the corners.
      const a = line.pointAt(Math.max(0, at - 2));
      const b = line.pointAt(Math.min(lengths[n], at + 2));
      const far = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return Array.from({ length: RING }, (_, i) => {
        const turn = (i / RING) * Math.PI * 2;
        const face = [
          (-(b.y - a.y) / far) * Math.cos(turn),
          ((b.x - a.x) / far) * Math.cos(turn),
          Math.sin(turn),
        ];
        return {
          x: x - 100 + face[0] * THICK,
          y: y - 100 + face[1] * THICK,
          z: face[2] * THICK,
          face,
        };
      });
    }).flat();
  });
};
const shapes = DRAWINGS.map(pointsOf);

let size = 0;
let shape = 0;
let before = 0;
let changedAt = -CHANGE;
let restFrom = 0;
let bornAt = 0; // when it was first drawn
let shaken = 0;
let frame = 0;
let visible = false;
const mouse = { x: 0, y: 0, on: 0 }; // on goes from 0 to 1, in the canvas
const target = { x: 0, y: 0, on: 0 };

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

const draw = (now) => {
  const scale = size / 236;
  const half = size / 2;
  mouse.x += (target.x - mouse.x) * 0.12;
  mouse.y += (target.y - mouse.y) * 0.12;
  mouse.on += (target.on - mouse.on) * 0.08;
  // It shows still, facing the person, and comes to life little by little.
  const age = Math.max(0, now - bornAt);
  const awake = ease(Math.min(1, age / 5000));
  const sway = calm.matches ? 0 : Math.sin(age / 2400) * 0.22 * awake;
  const yaw = sway + ((mouse.x - half) / (size || 1)) * 0.9 * mouse.on;
  const pitch = -((mouse.y - half) / (size || 1)) * 0.6 * mouse.on;
  const [cosY, sinY] = [Math.cos(yaw), Math.sin(yaw)];
  const [cosX, sinX] = [Math.cos(pitch), Math.sin(pitch)];
  const time = (now - changedAt) / CHANGE;
  const from = shapes[before];
  const to = shapes[shape];
  const reach = size * 0.09;

  const dots = INKS.map(() => []);
  const behind = [];
  const placed = new Array(POINTS);
  for (let i = 0; i < POINTS; i++) {
    // The points leave one after the other, so the shape flows into the next.
    const late = (i / POINTS) * 0.4;
    const t = ease(Math.min(1, Math.max(0, (time - late) / 0.6)));
    const loose = Math.sin(t * Math.PI) * 14;
    const [a, b] = [from[i], to[i]];
    const [sx, sy, sz] = b.face;
    const x0 = a.x + (b.x - a.x) * t + sx * loose;
    const y0 = a.y + (b.y - a.y) * t + sy * loose;
    const z0 = a.z + (b.z - a.z) * t + sz * loose * 2;
    const x1 = x0 * cosY + z0 * sinY;
    const z1 = z0 * cosY - x0 * sinY;
    const y1 = y0 * cosX - z1 * sinX;
    const near = 1 + (z1 * cosX + y0 * sinX) / 520; // perspective
    let x = half + x1 * scale * near;
    let y = half + y1 * scale * near;
    const dx = x - mouse.x;
    const dy = y - mouse.y;
    const far = Math.hypot(dx, dy) || 1;
    if (far < reach) {
      const push = (1 - far / reach) ** 2 * reach * 0.35 * mouse.on;
      x += (dx / far) * push;
      y += (dy / far) * push;
    }
    placed[i] = [x, y];
    // Light from the top right, in front.
    const nx = sx * cosY + sz * sinY;
    const nz = sz * cosY - sx * sinY;
    const lit = nx * 0.55 - sy * 0.6 + nz * 0.58;
    const place = (x0 - y0) / 200; // -1 bottom left, 1 top right
    const ink = Math.round((place * 0.62 + lit * 0.34 + 0.5) * 9);
    const radius = (nz < 0 ? 0.8 : 1.15 + lit * 0.4) * scale * 0.5 * near;
    (nz < 0 ? behind : dots[Math.min(9, Math.max(0, ink))]).push([
      x,
      y,
      radius,
    ]);
  }

  pen.clearRect(0, 0, size, size);
  // The threads of the mesh, along the tube and around it. Those of points that
  // are not together, as when the shape is changing, are left out.
  const shine = pen.createLinearGradient(0, size, size, 0);
  [INKS[1], INKS[3], INKS[6], INKS[9]].forEach((color, i) =>
    shine.addColorStop(0.2 + i * 0.2, color),
  );
  pen.strokeStyle = shine;
  pen.globalAlpha = 0.5;
  pen.lineWidth = Math.max(0.6, size / 520);
  pen.beginPath();
  const tie = ([x, y], other) => {
    if (!other) return;
    if (Math.hypot(x - other[0], y - other[1]) > size * 0.05) return;
    pen.moveTo(x, y);
    pen.lineTo(other[0], other[1]);
  };
  placed.forEach((point, i) => {
    tie(point, placed[i + RING]);
    tie(point, placed[i % RING === RING - 1 ? i - RING + 1 : i + 1]);
  });
  pen.stroke();
  const fill = (list, color) => {
    pen.fillStyle = color;
    pen.beginPath();
    for (const [x, y, radius] of list) {
      pen.moveTo(x + radius, y);
      pen.arc(x, y, Math.max(0.4, radius), 0, 6.3);
    }
    pen.fill();
  };
  pen.globalAlpha = 0.45;
  fill(behind, INKS[1]);
  pen.globalAlpha = 1;
  dots.forEach((list, i) => fill(list, INKS[i]));
};

const goTo = (next) => {
  const now = performance.now();
  if (next === shape || now - changedAt < CHANGE) return;
  before = shape;
  shape = next;
  changedAt = calm.matches ? now - CHANGE : now;
  restFrom = now;
  shaken = 0;
  if (calm.matches) draw(now);
};
const following = () => (shape + 1) % shapes.length;

const tick = (now) => {
  if (now - restFrom > REST + CHANGE) goTo(following());
  draw(now);
  frame = requestAnimationFrame(tick);
};
// Only runs while it can be seen, to spare the battery.
const update = () => {
  cancelAnimationFrame(frame);
  frame = 0;
  if (!visible) return;
  restFrom = performance.now();
  if (calm.matches) draw(restFrom);
  else frame = requestAnimationFrame(tick);
};

new ResizeObserver(() => {
  size = canvas.clientWidth;
  const sharp = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.height = Math.round(size * sharp);
  pen.setTransform(sharp, 0, 0, sharp, 0, 0);
  bornAt ||= performance.now();
  canvas.classList.add("lit");
  draw(performance.now());
}).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  update();
}).observe(canvas);
calm.addEventListener("change", update);

canvas.addEventListener("click", () => goTo(following()));
canvas.addEventListener("pointermove", (event) => {
  const box = canvas.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  if (target.on) shaken += Math.hypot(x - target.x, y - target.y);
  else Object.assign(mouse, { x, y });
  Object.assign(target, { x, y, on: 1 });
  if (shaken > SHAKE) goTo(following());
});
for (const type of ["pointerleave", "pointercancel"])
  canvas.addEventListener(type, () => (target.on = 0));

// The pointer carries a soft light over the opening.
const lamp = document.querySelector(".light i");
hero.addEventListener("pointermove", (event) => {
  if (calm.matches || event.pointerType !== "mouse") return;
  const box = hero.getBoundingClientRect();
  lamp.style.opacity = 1;
  lamp.style.transform = `translate(${event.clientX - box.left}px, ${event.clientY - box.top}px)`;
});
hero.addEventListener("pointerleave", () => (lamp.style.opacity = 0));
