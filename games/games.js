// Every round places the target shape at least once among randomized choices.
const shapes = ["circle", "square", "triangle", "diamond", "ring"];
const grid = document.querySelector("#shape-grid");
const target = document.querySelector("#target");
const scoreDisplay = document.querySelector("#score");
const timerDisplay = document.querySelector("#timer");
const bestDisplay = document.querySelector("#best");
const message = document.querySelector("#message");
const startButton = document.querySelector("#start-button");
const timerStat = document.querySelector(".timer-stat");
const bestKey = "shape-hunt-best";

let score = 0;
let streak = 0;
let timeLeft = 30;
let currentShape = "";
let timerId;
let playing = false;

function readBest() {
  try {
    return Number(localStorage.getItem(bestKey)) || 0;
  } catch {
    message.textContent = "Best score storage is unavailable in this browser.";
    return 0;
  }
}

let best = readBest();
bestDisplay.textContent = best.toLocaleString();

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function renderRound() {
  currentShape = randomItem(shapes);
  target.className = `shape target-shape ${currentShape}`;
  target.setAttribute("aria-label", currentShape);
  grid.replaceChildren();

  const choices = Array.from({ length: 16 }, () => randomItem(shapes));
  const matchIndex = Math.floor(Math.random() * choices.length);
  choices[matchIndex] = currentShape;

  choices.forEach((shape, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shape-choice";
    button.setAttribute("aria-label", `${shape}${shape === currentShape ? ", matching shape" : ""}`);
    button.dataset.match = String(shape === currentShape);

    const icon = document.createElement("span");
    icon.className = `shape ${shape}`;
    icon.setAttribute("aria-hidden", "true");
    button.append(icon);

    button.addEventListener("click", () => chooseShape(button));
    grid.append(button);
  });
}

function chooseShape(button) {
  if (!playing || button.disabled) return;

  if (button.dataset.match === "true") {
    score += 100 + Math.min(streak, 10) * 10;
    streak += 1;
    scoreDisplay.textContent = score.toLocaleString();
    message.textContent = streak > 1 ? `Nice! ${streak} in a row.` : "Nice one!";
    button.classList.add("correct");
    renderRound();
  } else {
    streak = 0;
    button.classList.add("wrong");
    button.disabled = true;
    message.textContent = "Not that one. Find the matching shape!";
  }
}

// Stop the clock and disable input when the 30-second round ends.
function finishGame() {
  playing = false;
  window.clearInterval(timerId);
  grid.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
  });
  timerStat.classList.remove("urgent");
  message.textContent = `Time! You scored ${score.toLocaleString()} points.`;
  startButton.hidden = false;
  startButton.innerHTML = 'Play again <span aria-hidden="true">→</span>';

  if (score > best) {
    best = score;
    bestDisplay.textContent = best.toLocaleString();
    try {
      localStorage.setItem(bestKey, String(best));
    } catch {
      message.textContent += " Best score could not be saved in this browser.";
    }
  }
}

function startGame() {
  window.clearInterval(timerId);
  score = 0;
  streak = 0;
  timeLeft = 30;
  playing = true;
  scoreDisplay.textContent = "0";
  timerDisplay.textContent = String(timeLeft);
  timerStat.classList.remove("urgent");
  message.textContent = "Go! Find a matching shape.";
  startButton.hidden = true;
  renderRound();

  timerId = window.setInterval(() => {
    timeLeft -= 1;
    timerDisplay.textContent = String(timeLeft);
    if (timeLeft <= 5) timerStat.classList.add("urgent");
    if (timeLeft <= 0) finishGame();
  }, 1000);
}

startButton.addEventListener("click", startGame);
document.querySelector("#year").textContent = new Date().getFullYear();
renderRound();
