const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");
let stars = [];
let fireworks = [];

function resizeStars() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  stars = Array.from({ length: Math.floor(window.innerWidth / 9) }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.1 + 0.15,
    a: Math.random() * 0.55 + 0.18,
    p: Math.random() * Math.PI * 2
  }));
}

function drawStars(time = 0) {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  stars.forEach((star) => {
    const alpha = star.a + Math.sin(time * 0.0012 + star.p) * 0.14;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(243, 234, 212, ${Math.max(0.08, alpha)})`;
    ctx.fill();
  });
  fireworks.forEach((particle, index) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.018;
    particle.life -= 1;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
    ctx.fillStyle = particle.color.replace("ALPHA", String(Math.max(0, particle.life / particle.maxLife)));
    ctx.fill();
    if (particle.life <= 0) fireworks.splice(index, 1);
  });
  requestAnimationFrame(drawStars);
}

function launchFirework() {
  const x = window.innerWidth * (0.55 + Math.random() * 0.34);
  const y = window.innerHeight * (0.12 + Math.random() * 0.22);
  const palette = [
    "rgba(225,193,111,ALPHA)",
    "rgba(244,241,223,ALPHA)",
    "rgba(217,227,232,ALPHA)"
  ];
  for (let i = 0; i < 26; i += 1) {
    const angle = (Math.PI * 2 * i) / 26 + Math.random() * 0.12;
    const speed = 0.8 + Math.random() * 1.8;
    const life = 75 + Math.random() * 25;
    fireworks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 0.7 + Math.random() * 1,
      life,
      maxLife: life,
      color: palette[Math.floor(Math.random() * palette.length)]
    });
  }
}

setInterval(launchFirework, 2400);
setTimeout(launchFirework, 700);

resizeStars();
drawStars();
window.addEventListener("resize", resizeStars);

const scene = document.getElementById("scene");
const lightButton = document.getElementById("lightButton");
const lightState = document.getElementById("lightState");

lightButton.addEventListener("click", () => {
  const lightsOn = lightButton.getAttribute("aria-pressed") === "true";
  lightButton.setAttribute("aria-pressed", String(!lightsOn));
  lightState.textContent = lightsOn ? "off" : "on";
  scene.classList.toggle("lights-off", lightsOn);
});

const modal = document.getElementById("wishModal");
const wishButton = document.getElementById("wishButton");
const closeModal = document.getElementById("closeModal");
const wishInput = document.getElementById("wishInput");

function openModal() {
  modal.hidden = false;
  wishInput.focus();
}

function closeWishModal() {
  modal.hidden = true;
  wishButton.focus();
}

wishButton.addEventListener("click", openModal);
closeModal.addEventListener("click", closeWishModal);
modal.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeWishModal();
});

document.getElementById("wishForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!wishInput.value.trim()) {
    wishInput.focus();
    return;
  }

  closeWishModal();
  const wishStar = document.createElement("span");
  wishStar.textContent = "✦";
  wishStar.style.cssText =
    "position:fixed;z-index:60;left:50%;top:62%;color:#f4dda1;font-size:18px;" +
    "text-shadow:0 0 18px #dcbf75;pointer-events:none;animation:wishFly 1.8s ease-out forwards";
  document.body.appendChild(wishStar);
  setTimeout(() => wishStar.remove(), 1800);
});
