const starCanvas = document.getElementById("stars");
const starContext = starCanvas.getContext("2d");
const fireworksCanvas = document.getElementById("fireworks");
const fireworksContext = fireworksCanvas.getContext("2d");
const trophyCanvas = document.getElementById("trophyParticles");
const trophyContext = trophyCanvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let stars = [];
let fireworks = [];
let trophyPoints = [];
let celebrationLevel = 0;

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
  const starCount = Math.floor(window.innerWidth / 4.5) * (1 + celebrationLevel * 0.55);
  stars = Array.from({ length: starCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.3 + 0.3 + celebrationLevel * 0.08,
    alpha: Math.random() * 0.5 + 0.3,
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
  const count = Math.round(82 * intensity);
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.12;
    const speed = 1.6 + Math.random() * 3.2;
    const life = 85 + Math.random() * 45;
    fireworks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: Math.random() * 2.2 + 1.2,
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

  fireworksContext.clearRect(0, 0, width, height);
  fireworks = fireworks.filter((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.018;
    particle.life -= 1;
    fireworksContext.beginPath();
    fireworksContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    const alpha = Math.max(0, particle.life / particle.maxLife);
    fireworksContext.fillStyle = `rgba(${particle.color.join(",")},${alpha})`;
    fireworksContext.shadowBlur = 16;
    fireworksContext.shadowColor = `rgba(${particle.color.join(",")},${alpha})`;
    fireworksContext.fill();
    fireworksContext.shadowBlur = 0;
    return particle.life > 0;
  });

  const trophyBounds = trophyCanvas.getBoundingClientRect();
  trophyContext.clearRect(0, 0, trophyBounds.width, trophyBounds.height);
  trophyPoints.forEach((point) => {
    const alpha = Math.min(1, 0.46 + (Math.sin(time * 0.002 + point.phase) + 1) * 0.27 + celebrationLevel * 0.035);
    trophyContext.beginPath();
    trophyContext.arc(point.x, point.y, point.radius + celebrationLevel * 0.1, 0, Math.PI * 2);
    trophyContext.fillStyle = `rgba(255, ${Math.floor(205 + alpha * 50)}, 30, ${alpha})`;
    trophyContext.shadowBlur = (point.radius > 1.3 ? 8 : 0) + celebrationLevel * 2;
    trophyContext.shadowColor = "#ffd700";
    trophyContext.fill();
  });
  trophyContext.shadowBlur = 0;

  if (!reducedMotion || fireworks.length > 0) requestAnimationFrame(draw);
}

function resizeAll() {
  resizeStars();
  resizeCanvas(fireworksCanvas, fireworksContext);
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

const blessingParts = {
  journeys: `在热爱里坚定前行|把每个今天都过得认真而闪亮|带着勇气奔赴心中的远方|一步一个脚印走向理想|在自己的节奏里稳稳成长|勇敢尝试每一个新可能|保持好奇去探索更大的世界|把平凡日子过出自己的光|带着温柔与坚定继续出发|在喜欢的方向上持续努力|从每次挑战中收获新的力量|不慌不忙地成为更好的自己|向着心里的目标踏实迈进|把小小进步积攒成大大的惊喜|认真生活也尽情享受生活|在探索中找到真正热爱的事|将梦想写进每天的行动里|保持善良也保持勇敢|在属于自己的赛道上发光|带着期待迎接崭新的每一天|让坚持成为通往梦想的桥|把每一份热爱都好好珍藏|面对难题时多一分从容|在新的起点种下闪亮的愿望|认真学本领也用心感受生活|勇敢表达自己的想法与热爱|在一次次尝试里发现潜能|让努力和快乐一路同行|把目标拆成每天的小小行动|带着自信走进更广阔的天地|在成长路上始终相信自己|用真诚拥抱每一次相遇|把好奇心变成探索世界的翅膀|踏实走好眼前的每一步|在书页与生活里看见新风景|让每个愿望都有努力作伴|不惧暂时的困难继续向前|在进步的路上收获更多欢喜|把勇敢和热爱带去每个新地方|让认真成为闪闪发光的习惯|用自己的方式书写精彩答案|在忙碌中也为快乐留些时间|带着感恩迎接每个新的清晨|让一点一滴的进步被看见|始终保有对世界的热忱|在尝试和坚持里慢慢绽放|把善意传递给身边的每个人|向着更喜欢的自己稳步靠近|不忘抬头看看沿途的星光|在每一次选择中更懂自己的心|把信心装进行囊再出发|用行动回应心里的期待|在变化中依然保有从容|勇敢迈出走向新目标的第一步|把学习变成发现世界的乐趣|在热爱的事情上不断精进|珍惜每一个值得努力的日常|让勤奋与灵感一同生长|在新的旅程里不断拓宽眼界|用真心经营每一份珍贵关系|坚定地走自己的路也欣赏别人的光|让梦想在坚持中慢慢靠岸|不因一次失利否定自己的光芒|带着笑容迎接新的挑战|在温暖的陪伴中勇敢成长|把生活过得明亮又有滋味|让每个认真努力的瞬间都算数|从容安排生活也热烈拥抱梦想|在熟悉的日子里发现新惊喜|用耐心等候努力开花的时刻|持续学习也持续保持热爱|向着更辽阔的未来勇敢启程|在困难面前相信办法总比困难多|让心中的小小火苗一直明亮|与优秀的人同行也活出自己的样子|为喜欢的事投入真诚与专注|好好照顾自己再勇敢追梦|用一点点改变迎来更好的明天|在成长的每个阶段都善待自己|对未来有期待对当下有耐心|让认真和善意成为前行的底气|愿意求助也愿意相信自己的力量|带着家人的爱走向更远的地方|在学业与生活中找到自在节奏|让每一份好奇都有机会开花|心怀远方也不忘脚下的路|一步一步积累属于自己的底气|勇敢迎接未知也珍惜已经拥有|用专注和耐心雕刻理想的模样|让生活因热爱而多些色彩|在每个普通日子里积蓄力量|以自己的步伐走出精彩人生|相信时间会看见每一份认真|把挫折当作继续成长的养分|愿意尝试也允许自己慢慢来|带着善意和勇气拥抱新一年|在新的旅途中遇见更多可能|把坚持化作抵达远方的力量|让每一次努力都离梦想更近|昂首走向更加明亮的明天`.split("|"),
  achievements: `学有所获、考有所成|每一份努力都得到温柔回应|在喜欢的领域里不断进步|所学皆有所得，所行皆有进步|一次次突破自己的小小纪录|收获踏实成长与满满自信|把目标一步步变成好消息|考场从容发挥，收笔皆是满意|把困难变成日后骄傲的故事|找到适合自己的成长节奏|让认真付出开出成果的花|收获知识也收获面对世界的勇气|在重要时刻稳稳发挥实力|用自己的光芒照亮新旅程|拥有不断向前的动力与底气|将心中的理想逐渐变为日常|收获更多值得珍藏的进步|把每一次努力都变成成长|迎来期待已久的好消息|让能力和自信一起向上生长|在新的一年实现一个个小目标|答题顺手，发挥出最佳水平|在学习与生活里都有新收获|将坚持换成看得见的进步|在每个阶段都比昨天更进一步|找到解决难题的新方法|让才华有机会尽情绽放|一次次收获超越自己的惊喜|把认真写进成绩也写进成长|向理想院校和人生目标靠近|用实力迎来属于自己的掌声|在新的尝试中打开更多可能|收获踏实的进步与真诚的快乐|每一次复习都离目标更近一步|在关键时刻保持清醒与自信|将所思所学化成闪亮的成果|学业进步，心中所愿渐渐实现|收获同伴的支持与共同成长|让每个阶段的努力都有回音|在擅长之处更进一步，在新领域大胆尝试|练就迎接挑战的勇气与本领|把好奇变成知识，把知识变成力量|用认真赢得更多选择和机会|积累解决问题的智慧与耐心|拥有面对新课题的从容与方法|努力被看见，付出有回响|在求知的路上遇见更多惊喜|让每份专注都结出进步的果实|找到让自己发光的舞台|带着准备迎接属于自己的机会|积累自信，稳稳迈向下一个目标|把每一次练习都变成实力|在挑战中找到更好的自己|迎来值得庆祝的突破与成长|在忙碌的学期里收获满满|让天赋在努力中闪闪发光|每天多会一点点，未来就宽广一点|在考试中沉着细心、超常发挥|让好习惯带来一个个好结果|拥有面对选择的智慧与勇气|在新学期找到新的热爱|把想做的事一点点做到更好|收获知识、友谊和成长的礼物|一次比一次更加自信从容|所有认真准备都化为稳定发挥|打开一扇通往新世界的门|实现心里的小目标，也看见更大的梦想|让每个阶段都留下自己的高光|在学习中找到成就感和快乐|付出的汗水都变成闪亮勋章|收获属于自己的进步与认可|更懂自己，也更知道未来要去哪里|让努力的日子渐渐有了答案|一步步积累走向理想的实力|把想象力变成创造好成果的能力|每一次勇敢举手都有新的收获|在新的领域收获意想不到的进步|遇见良师益友，也成为更好的伙伴|让每份坚持都成为向上的台阶|学会新本领，打开新视野|以扎实准备迎来轻松自信的发挥|收获内心安定与外在成长|把计划里的愿望逐项实现|让每一份投入都有值得的回报|在学习、工作和生活里都进步|把知识学扎实，把梦想走踏实|迎来一次次从容又漂亮的发挥|在团结协作中做成更多了不起的事|收获独立思考与解决问题的能力|把自己的长处变成更多可能|让成长的答案比昨天更加精彩|不断发现自己比想象中更有力量|努力与好运恰好相逢|把每个新起点走成好成绩|收获值得骄傲的进步与蜕变|心愿有进展，目标有回响|在坚持之后看到更开阔的风景|让付出化成稳稳的底气与光芒|实现期待中的进步，也收获意外的惊喜|凭着实力一步步走向理想`.split("|"),
  blessings: `前程似锦，未来可期|万事顺意，日日欢喜|心中有光，脚下有路|所念皆有回响，所愿皆能实现|好运常伴，笑容常在|平安喜乐，年年有余|身边有爱，远方有光|勇气满满，前路宽广|心有所悦，业有所成|每一天都闪闪发光|眼里有星河，心中有山海|家人安康，岁月温柔|温暖常在，欢喜常来|梦想开花，好事到家|生活明朗，万物可爱|所行皆坦途，所遇皆美好|不负热爱，不负时光|好事连连，喜乐绵绵|心有所盼，未来可期|收获成长，也收获快乐|平安顺遂，喜乐无忧|带着希望，奔赴更好的明天|被爱包围，也闪闪发光|春风得意，步步生花|日日有收获，岁岁皆欢喜|梦想有回声，生活有惊喜|家和人安，幸福绵长|一路有星光，一路有掌声|胸有丘壑，眼有星光|万般美好，都如期而至|好运相随，所遇皆甜|心怀热望，奔向晴朗|既有乘风破浪的勇气，也有从容休息的底气|前路灿烂，身边温暖|所求皆如愿，所行皆坦荡|家人常伴，幸福常新|笑容有光，日子有盼|不负努力，不负自己|万事胜意，平安常乐|梦想不远，未来很甜|一路繁花相送，满心欢喜相迎|平凡日子里也有数不尽的幸福|每个清晨都有新的希望|心有暖阳，万事明亮|所得皆所盼，所遇皆良善|向阳而行，终会花开|喜乐安宁，幸福常伴|认真生活的人终会被温柔以待|勇敢追梦，也记得好好爱自己|把日子过成自己喜欢的模样|前有远方，身有力量|岁岁平安，步步向前|眼中有光，心底有爱|乘风而起，拥抱更好的自己|你所珍惜的，都能长长久久|身边有知己，心里有底气|每份真诚都遇见温柔回应|好风景在路上，好消息在前方|把热爱过成闪闪发光的日常|家人闲坐，灯火可亲|有梦可追，有人可依|勇敢的人总能等到好消息|把每一天都过得值得纪念|风雨之后，处处是晴朗|历经努力，终见繁花|心有所安，未来有盼|身边尽是善意，前方尽是好事|永远有人支持，永远值得期待|小小心愿，渐渐都能实现|新岁常欢愉，年年皆胜意|所到之处皆有惊喜|所有美好都与你不期而遇|喜悦常伴，心愿渐圆|带着勇敢去看更大的世界|做自己的光，也成为别人的光|每次出发都有新的礼物|收获健康、快乐和自在|让爱与好运一路同行|所遇皆知己，所行皆无憾|有勇气改变，也有智慧等待|心安即是归处，努力自有回响|春风送暖，喜事连连|日子有奔头，生活有甜头|被温柔以待，也勇敢奔赴热爱|有梦不觉天涯远，努力终会有回甘|愿你笑得坦荡，活得闪亮|每一步都算数，每一份爱都珍贵|福气常相伴，欢喜不打烊|做喜欢的事，见想见的人|前途熠熠，岁月温良|心中有爱，所向皆暖|在自己的时区里从容绽放|年年有今日，岁岁有新章|向着光亮，一路生花|与美好相遇，与幸福同行|希望常在，未来可期|所爱皆在身边，所盼终有回音|所行皆坦荡，所愿皆成真|新的一年，红红火火，好运连连|万事皆有可能，未来皆可期待`.split("|"),
  closings: `也愿你每天都留一点时间给快乐。|愿你始终记得，你已经很努力了。|累的时候记得休息，出发时继续闪亮。|也愿你的身边总有并肩同行的人。|愿每次抬头，都能看见希望。|愿生活常有小惊喜，心里常有小欢喜。|愿你的认真总能被温柔看见。|愿家人的笑声成为你前行的力量。|也愿你常常为自己感到骄傲。|愿我们一起把新的日子过得更加闪亮。`.split("|")
};
const usedBlessings = new Set();
const coachThanks = [
  "一直以来的认真付出",
  "耐心的陪伴与指导",
  "每一次真诚的鼓励",
  "专业细致的引导",
  "日复一日的坚守",
  "温暖用心的陪伴",
  "倾注的时间与心血",
  "默默付出的心力",
  "遇到困难时的支持",
  "点亮成长的每份心意",
  "一次次耐心解答",
  "始终如一的关怀",
  "陪伴大家进步的努力",
  "始终如一的责任与热爱",
  "认真负责的每个瞬间",
  "每一次用心的沟通",
  "坚定可靠的守护",
  "真诚专业的付出",
  "悉心的教导与陪伴",
  "一路同行的温暖"
];
const coachLifeWishes = [
  "生活顺心如意",
  "每天都有好心情",
  "平安喜乐常相伴",
  "所愿皆有回响",
  "忙碌时也记得休息",
  "所遇皆温暖",
  "幸福常在身边",
  "日日有欢喜",
  "家人安康，万事顺意",
  "眼里有光，心中有爱",
  "工作生活皆顺遂",
  "生活有甜，心中有光",
  "收获快乐与从容",
  "新岁常安，万事皆顺",
  "身边常有温暖相伴",
  "一切美好如期而至",
  "日子舒心，前路明亮",
  "常有小惊喜与小欢喜",
  "从容自在，幸福常伴",
  "生活明朗，万事可爱"
];
const coachStudyWishes = blessingParts.achievements.filter(
  (wish) =>
    !/(考|答题|复习|学业|举手|学期|院校|成绩|练习|高光)/.test(wish) &&
    /(学习|所学|知识|本领|技能|能力|求知|成长|进步|目标|难题|方法|精进|新领域|新课题|学会|才华|实力|创造|视野|自信|成果|机会|成就|挑战|擅长|选择)/.test(wish)
);
const coachBlessingCount =
  coachThanks.length *
  coachStudyWishes.length *
  coachLifeWishes.length;

function drawUniqueBlessing() {
  if (usedBlessings.size === coachBlessingCount) usedBlessings.clear();
  let index;
  do {
    index = Math.floor(Math.random() * coachBlessingCount);
  } while (usedBlessings.has(index));
  usedBlessings.add(index);

  const lifeIndex = index % coachLifeWishes.length;
  index = Math.floor(index / coachLifeWishes.length);
  const studyIndex = index % coachStudyWishes.length;
  const thanksIndex = Math.floor(index / coachStudyWishes.length);
  return `感谢教练们${coachThanks[thanksIndex]}，你们的付出一定会被看见！愿教练们${coachStudyWishes[studyIndex]}，${coachLifeWishes[lifeIndex]}！`;
}

const drawButton = document.getElementById("drawButton");
const blessingToast = document.getElementById("blessingToast");
const familyNotice = document.getElementById("familyNotice");

drawButton.addEventListener("click", () => {
  if (drawButton.disabled) return;

  drawButton.disabled = true;
  blessingToast.classList.remove("show");
  familyNotice.classList.remove("show");
  void blessingToast.offsetWidth;

  blessingToast.textContent = drawUniqueBlessing();
  familyNotice.textContent = "鼎伴学\n华南交付中心";
  blessingToast.classList.add("show");
  familyNotice.classList.add("show");

  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight * 0.47;
  celebrationLevel = Math.min(5, celebrationLevel + 1);
  resizeStars();
  scene.style.setProperty("--trophy-brightness", String(1 + celebrationLevel * 0.16));
  scene.classList.remove("celebrate");
  void scene.offsetWidth;
  scene.classList.add("celebrate");
  launchFirework(centerX - 150, centerY - 30, 1.45);
  window.setTimeout(() => launchFirework(centerX + 145, centerY - 40, 1.45), 150);
  window.setTimeout(() => launchFirework(centerX, centerY + 20, 1.6), 300);
  window.setTimeout(() => blessingToast.classList.add("show"), 180);
  if (reducedMotion) requestAnimationFrame(draw);

  window.setTimeout(() => {
    blessingToast.classList.remove("show");
    familyNotice.classList.remove("show");
    scene.classList.remove("celebrate");
    drawButton.disabled = false;
  }, 5200);
});
