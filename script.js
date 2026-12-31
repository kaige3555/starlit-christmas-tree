const starCanvas = document.getElementById("stars");
const starContext = starCanvas.getContext("2d");
const trophyCanvas = document.getElementById("trophyParticles");
const trophyContext = trophyCanvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let stars = [];
let fireworks = [];
let trophyPoints = [];

function resizeCanvas(canvas, context) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { width, height };
}

function resizeStars() {
  const { width, height } = resizeCanvas(starCanvas, starContext);
  stars = Array.from({ length: Math.floor(window.innerWidth / 8) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.2 + 0.2,
    alpha: Math.random() * 0.55 + 0.2,
    phase: Math.random() * Math.PI * 2
  }));
}

function makeTrophyParticles() {
  const { width, height } = resizeCanvas(trophyCanvas, trophyContext);
  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = 900;
  sampleCanvas.height = 700;
  const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
  sampleContext.clearRect(0, 0, sampleCanvas.width, sampleCanvas.height);
  sampleContext.fillStyle = "#ffffff";

  sampleContext.beginPath();
  sampleContext.moveTo(270, 110);
  sampleContext.lineTo(630, 110);
  sampleContext.lineTo(590, 315);
  sampleContext.quadraticCurveTo(575, 390, 510, 425);
  sampleContext.lineTo(390, 425);
  sampleContext.quadraticCurveTo(325, 390, 310, 315);
  sampleContext.closePath();
  sampleContext.fill();

  sampleContext.lineWidth = 40;
  sampleContext.lineCap = "round";
  sampleContext.beginPath();
  sampleContext.moveTo(286, 155);
  sampleContext.lineTo(205, 155);
  sampleContext.quadraticCurveTo(180, 335, 330, 340);
  sampleContext.moveTo(614, 155);
  sampleContext.lineTo(695, 155);
  sampleContext.quadraticCurveTo(720, 335, 570, 340);
  sampleContext.strokeStyle = "#ffffff";
  sampleContext.stroke();

  sampleContext.fillRect(418, 415, 64, 112);
  sampleContext.beginPath();
  sampleContext.moveTo(340, 515);
  sampleContext.quadraticCurveTo(450, 480, 560, 515);
  sampleContext.lineTo(610, 585);
  sampleContext.lineTo(290, 585);
  sampleContext.closePath();
  sampleContext.fill();
  sampleContext.fillRect(260, 600, 380, 38);

  const pixels = sampleContext.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height).data;
  const candidates = [];
  for (let y = 0; y < sampleCanvas.height; y += 5) {
    for (let x = 0; x < sampleCanvas.width; x += 5) {
      if (pixels[(y * sampleCanvas.width + x) * 4 + 3] > 100) {
        candidates.push({ x, y });
      }
    }
  }
  trophyPoints = Array.from({ length: 500 }, (_, index) => {
    const point = candidates[Math.floor((index * candidates.length) / 500)];
    return {
      x: (point.x / sampleCanvas.width) * width,
      y: (point.y / sampleCanvas.height) * height,
      radius: Math.random() * 1.5 + 0.8,
      phase: Math.random() * Math.PI * 2
    };
  });
  document.body.classList.add("trophy-ready");
}

function launchFirework(
  x = window.innerWidth * (0.42 + Math.random() * 0.52),
  y = window.innerHeight * (0.12 + Math.random() * 0.33),
  intensity = 1
) {
  const palette = [
    [255, 215, 0],
    [255, 239, 158],
    [255, 107, 107],
    [255, 255, 240]
  ];
  const count = Math.round(34 * intensity);
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.12;
    const speed = 0.7 + Math.random() * 2.2;
    const life = 65 + Math.random() * 35;
    fireworks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: Math.random() * 1.4 + 0.7,
      life,
      maxLife: life,
      color: palette[Math.floor(Math.random() * palette.length)]
    });
  }
}

function draw(time = 0) {
  const { width, height } = starCanvas.getBoundingClientRect();
  starContext.clearRect(0, 0, width, height);
  stars.forEach((star) => {
    const alpha = star.alpha + Math.sin(time * 0.001 + star.phase) * 0.16;
    starContext.beginPath();
    starContext.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    starContext.fillStyle = `rgba(255, 240, 168, ${Math.max(0.08, alpha)})`;
    starContext.fill();
  });

  fireworks = fireworks.filter((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.018;
    particle.life -= 1;
    starContext.beginPath();
    starContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    const alpha = Math.max(0, particle.life / particle.maxLife);
    starContext.fillStyle = `rgba(${particle.color.join(",")},${alpha})`;
    starContext.shadowBlur = 10;
    starContext.shadowColor = `rgba(${particle.color.join(",")},${alpha})`;
    starContext.fill();
    starContext.shadowBlur = 0;
    return particle.life > 0;
  });

  const trophyBounds = trophyCanvas.getBoundingClientRect();
  trophyContext.clearRect(0, 0, trophyBounds.width, trophyBounds.height);
  trophyPoints.forEach((point) => {
    const alpha = 0.46 + (Math.sin(time * 0.002 + point.phase) + 1) * 0.27;
    trophyContext.beginPath();
    trophyContext.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
    trophyContext.fillStyle = `rgba(255, ${Math.floor(205 + alpha * 50)}, 30, ${alpha})`;
    trophyContext.shadowBlur = point.radius > 1.3 ? 8 : 0;
    trophyContext.shadowColor = "#ffd700";
    trophyContext.fill();
  });
  trophyContext.shadowBlur = 0;

  if (!reducedMotion || fireworks.length > 0) requestAnimationFrame(draw);
}

function resizeAll() {
  resizeStars();
  makeTrophyParticles();
}

resizeAll();
draw();
window.addEventListener("resize", resizeAll);
if (!reducedMotion) {
  launchFirework();
  window.setInterval(launchFirework, 2300);
  window.setTimeout(launchFirework, 700);
}

const scene = document.getElementById("scene");
const lightButton = document.getElementById("lightButton");
const lightState = document.getElementById("lightState");

lightButton.addEventListener("click", () => {
  const lightsOn = lightButton.getAttribute("aria-pressed") === "true";
  lightButton.setAttribute("aria-pressed", String(!lightsOn));
  lightState.textContent = lightsOn ? "微光" : "闪耀";
  scene.classList.toggle("lights-off", lightsOn);
});

const blessings = [
  "新的一年，星光不负赶路人！",
  "愿你前程似锦，万事胜意！",
  "2027，逢考必过，超常发挥！",
  "愿你的每一天都闪闪发光！",
  "红红火火，好运连连！",
  "愿所有努力，都在新一年开花结果。",
  "愿你和家人平安喜乐，岁岁常安。",
  "新岁启封，学业进步，梦想成真！",
  "愿家长从容安心，孩子自信成长。",
  "愿每一个小小进步，都通往大大的梦想。",
  "新的一年，心有所悦，业有所成。",
  "愿你不惧挑战，所行皆坦途。",
  "愿温暖常伴左右，欢喜如约而至。",
  "愿努力皆有回响，所盼皆如愿以偿。",
  "2027，勇敢出发，好运常伴！"
];

const drawButton = document.getElementById("drawButton");
const blessingToast = document.getElementById("blessingToast");
const familyNotice = document.getElementById("familyNotice");

drawButton.addEventListener("click", () => {
  if (drawButton.disabled) return;

  drawButton.disabled = true;
  blessingToast.classList.remove("show");
  familyNotice.classList.remove("show");
  void blessingToast.offsetWidth;

  blessingToast.textContent = blessings[Math.floor(Math.random() * blessings.length)];
  familyNotice.textContent = "鼎伴学华南交付中心 · 我们在一起就会了不起！";
  blessingToast.classList.add("show");
  familyNotice.classList.add("show");

  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight * 0.47;
  scene.classList.remove("celebrate");
  void scene.offsetWidth;
  scene.classList.add("celebrate");
  launchFirework(centerX - 72, centerY, 1.25);
  launchFirework(centerX + 66, centerY - 28, 1.15);
  launchFirework(centerX, centerY + 22, 1.3);
  if (reducedMotion) requestAnimationFrame(draw);

  window.setTimeout(() => {
    blessingToast.classList.remove("show");
    familyNotice.classList.remove("show");
    scene.classList.remove("celebrate");
    drawButton.disabled = false;
  }, 3600);
});
