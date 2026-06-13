const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

/* =========================
   🎵 Música
========================= */
const music = new Audio("music.mp3"); // coloque na raiz
music.loop = true;
music.volume = 0.5;

document.addEventListener("click", () => {
  music.play();
}, { once: true });

/* =========================
   🧍 Player
========================= */
const playerImg = new Image();
playerImg.src = "player.png";

let player = {
  x: 100,
  y: canvas.height - 150,
  w: 80,
  h: 80,
  vx: 0,
  vy: 0,
  speed: 5,
  jumping: false
};

/* =========================
   🌄 Background animado
========================= */
let bgX = 0;

function drawBackground() {
  bgX -= 1;
  if (bgX <= -canvas.width) bgX = 0;

  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = "#16213e";
    ctx.fillRect(bgX + i * canvas.width, 100, canvas.width, 200);
  }
}

/* =========================
   🌸 Pétalas
========================= */
let petals = [];

function spawnPetal() {
  petals.push({
    x: player.x + 40,
    y: player.y + 40,
    size: Math.random() * 6 + 4,
    speed: Math.random() * 2 + 1,
    alpha: 1
  });
}

function updatePetals() {
  for (let p of petals) {
    p.x -= p.speed;
    p.y += 0.5;
    p.alpha -= 0.01;
  }
  petals = petals.filter(p => p.alpha > 0);
}

function drawPetals() {
  ctx.fillStyle = "pink";
  for (let p of petals) {
    ctx.globalAlpha = p.alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* =========================
   🌸 Itens
========================= */
const flowerImg = new Image();
flowerImg.src = "flower.png";

const heartImg = new Image();
heartImg.src = "heart.png";

const ringImg = new Image();
ringImg.src = "ring.png";

let items = [
  { x: 400, y: player.y, type: "flower" },
  { x: 800, y: player.y, type: "flower" },
  { x: 1200, y: player.y, type: "heart" },
  { x: 1600, y: player.y, type: "ring" }
];

/* =========================
   👾 Inimigos (obstáculos)
========================= */
const enemyImg = new Image();
enemyImg.src = "enemy.png";

let enemies = [
  { x: 600, y: player.y, w: 60, h: 60 },
  { x: 1400, y: player.y, w: 60, h: 60 }
];

/* =========================
   📸 Fotos
========================= */
let photos = [];
for (let i = 1; i <= 10; i++) {
  let img = new Image();
  img.src = `foto${i}.jpg`;
  photos.push(img);
}

let currentPhoto = 0;
let photoAlpha = 0;
let showPhoto = false;

/* =========================
   💍 Final
========================= */
let showFinal = false;

/* =========================
   🎮 Controles contínuos
========================= */
let keys = {
  left: false,
  right: false
};

function hold(btn, key) {
  btn.addEventListener("touchstart", () => keys[key] = true);
  btn.addEventListener("touchend", () => keys[key] = false);
  btn.addEventListener("mousedown", () => keys[key] = true);
  btn.addEventListener("mouseup", () => keys[key] = false);
}

hold(document.getElementById("leftBtn"), "left");
hold(document.getElementById("rightBtn"), "right");

document.getElementById("jumpBtn").addEventListener("click", () => {
  if (!player.jumping) {
    player.vy = -12;
    player.jumping = true;
  }
});

/* =========================
   🎯 Colisão
========================= */
function collide(a, b) {
  return (
    a.x < b.x + 50 &&
    a.x + a.w > b.x &&
    a.y < b.y + 50 &&
    a.y + a.h > b.y
  );
}

/* =========================
   🔄 Update
========================= */
function update() {

  player.vx = 0;

  if (keys.left) player.vx = -player.speed;
  if (keys.right) {
    player.vx = player.speed;
    spawnPetal();
  }

  player.x += player.vx;

  player.vy += 0.5;
  player.y += player.vy;

  if (player.y > canvas.height - 150) {
    player.y = canvas.height - 150;
    player.vy = 0;
    player.jumping = false;
  }

  // colisão itens
  items = items.filter(item => {
    if (collide(player, item)) {

      if (item.type === "flower") {
        showPhoto = true;
        photoAlpha = 0;
        currentPhoto = (currentPhoto + 1) % photos.length;
      }

      if (item.type === "ring") {
        showFinal = true;
      }

      return false;
    }
    return true;
  });

  // colisão inimigos (empurra pra trás)
  for (let e of enemies) {
    if (collide(player, e)) {
      player.x -= 20;
    }
  }

  updatePetals();
}

/* =========================
   🎨 Draw
========================= */
function draw() {
  drawBackground();

  drawPetals();

  ctx.drawImage(playerImg, player.x, player.y, player.w, player.h);

  for (let item of items) {
    let img = item.type === "flower" ? flowerImg :
              item.type === "heart" ? heartImg : ringImg;
    ctx.drawImage(img, item.x, item.y, 50, 50);
  }

  for (let e of enemies) {
    ctx.drawImage(enemyImg, e.x, e.y, e.w, e.h);
  }

  // 📸 Foto com fade
  if (showPhoto) {
    photoAlpha += 0.02;

    ctx.globalAlpha = photoAlpha;
    ctx.drawImage(
      photos[currentPhoto],
      canvas.width / 2 - 150,
      canvas.height / 2 - 150,
      300,
      300
    );
    ctx.globalAlpha = 1;

    if (photoAlpha >= 1) {
      setTimeout(() => showPhoto = false, 2000);
    }
  }

  // 💍 Final romântico
  if (showFinal) {
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "pink";
    ctx.font = "32px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
      "Nossa jornada continua 💖",
      canvas.width / 2,
      canvas.height / 2
    );
  }
}

/* =========================
   🔁 Loop
========================= */
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();