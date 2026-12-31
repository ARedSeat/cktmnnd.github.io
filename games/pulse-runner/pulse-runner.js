// All art, obstacles, and the visual beat are drawn locally; no external game assets are used.
const canvas = document.querySelector("#runner-canvas");
const context = canvas.getContext("2d");
const startButton = document.querySelector("#start-button");
const jumpButton = document.querySelector("#jump-button");
const stageMessage = document.querySelector("#stage-message");
const runnerStatus = document.querySelector("#runner-status");
const progressBar = document.querySelector("#progress");
const progressFill = document.querySelector("#progress-fill");
const progressLabel = document.querySelector("#progress-label");
const bestLabel = document.querySelector("#best-label");
const bestKey = "pulse-runner-best";

const courseLength = 10000;
const speed = 330;
const beatDistance = 180;
const playerSize = 28;
const gravity = 1600;
const jumpVelocity = -700;
const obstacles = [
  { x: 720, type: "spike" },
  { x: 1260, type: "double" },
  { x: 1980, type: "block" },
  { x: 2700, type: "spike" },
  { x: 3240, type: "double" },
  { x: 3960, type: "block" },
  { x: 4500, type: "spike" },
  { x: 5220, type: "double" },
  { x: 5760, type: "block" },
  { x: 6480, type: "double" },
  { x: 7200, type: "spike" },
  { x: 7740, type: "block" },
  { x: 8460, type: "double" },
  { x: 9180, type: "spike" }
];

let width = 0;
let height = 0;
let pixelRatio = 1;
let state = "ready";
let distance = 0;
let playerY = 0;
let playerVelocity = 0;
let grounded = true;
let playerRotation = 0;
let lastFrame = 0;
let bestProgress = 0;

function readBestProgress() {
  try {
    return Number(localStorage.getItem(bestKey)) || 0;
  } catch {
    runnerStatus.textContent = "Best progress can't be loaded in this browser.";
    return 0;
  }
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = bounds.width;
  height = bounds.height;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  if (state !== "running") playerY = groundY() - playerSize;
  drawTrack();
}

function groundY() {
  return height - 38;
}

function playerX() {
  return Math.min(150, width * 0.22);
}

function updateProgress() {
  const percent = Math.min(100, Math.floor((distance / courseLength) * 100));
  progressLabel.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
  progressBar.setAttribute("aria-valuenow", String(percent));
}

function setState(nextState, text) {
  state = nextState;
  stageMessage.hidden = state === "running";
  stageMessage.textContent = text;
  startButton.textContent = state === "running" ? "Restart run" : state === "ready" ? "Start run" : "Try again";
  jumpButton.disabled = state !== "running";
}

function startRun() {
  distance = 0;
  playerY = groundY() - playerSize;
  playerVelocity = 0;
  grounded = true;
  playerRotation = 0;
  updateProgress();
  runnerStatus.textContent = "Run started. Watch the beat and time your jumps.";
  setState("running", "");
}

function jump() {
  if (state !== "running" || !grounded) return;
  playerVelocity = jumpVelocity;
  grounded = false;
}

function endRun(completed) {
  setState(completed ? "complete" : "crashed", completed ? "Course clear!" : "Crash! Try the course again.");
  runnerStatus.textContent = completed
    ? "You made it to the finish. Start another run to beat your best."
    : "Press Space or tap Jump to retry after starting a new run.";

  const percent = completed ? 100 : Math.floor((distance / courseLength) * 100);
  if (percent > bestProgress) {
    bestProgress = percent;
    bestLabel.textContent = `${bestProgress}%`;
    try {
      localStorage.setItem(bestKey, String(bestProgress));
    } catch {
      runnerStatus.textContent += " Best progress could not be saved.";
    }
  }
}

function obstacleSize(obstacle) {
  if (obstacle.type === "double") return { width: 76, height: 43 };
  if (obstacle.type === "block") return { width: 38, height: 42 };
  return { width: 42, height: 38 };
}

function update(deltaTime) {
  distance += speed * deltaTime;
  playerVelocity += gravity * deltaTime;
  playerY += playerVelocity * deltaTime;

  const floor = groundY() - playerSize;
  if (playerY >= floor) {
    playerY = floor;
    playerVelocity = 0;
    grounded = true;
  }

  playerRotation += deltaTime * 3.6;

  const playerLeft = playerX() + 4;
  const playerRight = playerX() + playerSize - 4;
  for (const obstacle of obstacles) {
    const size = obstacleSize(obstacle);
    const obstacleLeft = obstacle.x - distance + playerX();
    const overlapsHorizontally = playerRight > obstacleLeft + 3 &&
      playerLeft < obstacleLeft + size.width - 3;
    const overlapsVertically = playerY + playerSize > groundY() - size.height + 5;
    if (overlapsHorizontally && overlapsVertically) {
      updateProgress();
      endRun(false);
      return;
    }
  }

  updateProgress();
  if (distance >= courseLength) endRun(true);
}

function drawBackground() {
  context.fillStyle = "#111a20";
  context.fillRect(0, 0, width, height);

  const pulse = 0.5 + Math.sin(distance / beatDistance * Math.PI * 2) * 0.5;
  context.strokeStyle = `rgba(129, 228, 196, ${0.08 + pulse * 0.08})`;
  context.lineWidth = 1;
  const gridOffset = -(distance % 60);

  for (let x = gridOffset; x < width; x += 60) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, groundY());
    context.stroke();
  }

  for (let y = 24; y < groundY(); y += 48) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  const beatOffset = -(distance % beatDistance);
  context.fillStyle = `rgba(255, 118, 91, ${0.12 + pulse * 0.18})`;
  for (let x = beatOffset; x < width; x += beatDistance) {
    context.fillRect(x - 1, 0, 2, groundY());
  }
}

function drawObstacle(obstacle) {
  const size = obstacleSize(obstacle);
  const x = obstacle.x - distance + playerX();
  const y = groundY();
  if (x + size.width < 0 || x > width) return;

  context.fillStyle = obstacle.type === "block" ? "#ff765b" : "#81e4c4";
  if (obstacle.type === "block") {
    context.fillRect(x, y - size.height, size.width, size.height);
    context.fillStyle = "#ffd1c5";
    context.fillRect(x + 8, y - size.height + 8, size.width - 16, 4);
    return;
  }

  const spikeWidth = obstacle.type === "double" ? size.width / 2 : size.width;
  const count = obstacle.type === "double" ? 2 : 1;
  for (let index = 0; index < count; index += 1) {
    const spikeX = x + index * spikeWidth;
    context.beginPath();
    context.moveTo(spikeX, y);
    context.lineTo(spikeX + spikeWidth / 2, y - size.height);
    context.lineTo(spikeX + spikeWidth, y);
    context.closePath();
    context.fill();
  }
}

function drawPlayer() {
  const centerX = playerX() + playerSize / 2;
  const centerY = playerY + playerSize / 2;
  context.save();
  context.translate(centerX, centerY);
  context.rotate(playerRotation);
  context.fillStyle = "rgba(129, 228, 196, 0.18)";
  context.fillRect(-playerSize / 2 - 8, -playerSize / 2 - 8, playerSize + 16, playerSize + 16);
  context.fillStyle = "#f1f0e9";
  context.fillRect(-playerSize / 2, -playerSize / 2, playerSize, playerSize);
  context.fillStyle = "#111a20";
  context.fillRect(2, -4, 5, 5);
  context.restore();
}

function drawTrack() {
  if (!width || !height) return;
  drawBackground();
  context.fillStyle = "#1b3034";
  context.fillRect(0, groundY(), width, height - groundY());
  context.fillStyle = "#81e4c4";
  context.fillRect(0, groundY(), width, 2);

  for (const obstacle of obstacles) drawObstacle(obstacle);
  drawPlayer();

  if (distance > courseLength - width * 0.45) {
    const finishX = courseLength - distance + playerX();
    context.fillStyle = "#ff765b";
    context.fillRect(finishX, groundY() - 100, 5, 100);
    context.fillRect(finishX, groundY() - 100, 42, 24);
  }
}

function frame(timestamp) {
  const deltaTime = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.05) : 0;
  lastFrame = timestamp;
  if (state === "running") update(deltaTime);
  drawTrack();
  window.requestAnimationFrame(frame);
}

function handleKeydown(event) {
  if (!["Space", "ArrowUp", "KeyW"].includes(event.code)) return;
  event.preventDefault();
  if (!event.repeat) jump();
}

bestProgress = readBestProgress();
bestLabel.textContent = `${bestProgress}%`;
resizeCanvas();
window.addEventListener("resize", resizeCanvas);
canvas.addEventListener("pointerdown", jump);
jumpButton.addEventListener("click", jump);
startButton.addEventListener("click", startRun);
window.addEventListener("keydown", handleKeydown);
document.querySelector(".year").textContent = new Date().getFullYear();
window.requestAnimationFrame(frame);
