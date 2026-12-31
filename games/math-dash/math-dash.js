// The question generator chooses addition, non-negative subtraction, or multiplication.
const scoreDisplay = document.querySelector("#score");
const timerDisplay = document.querySelector("#timer");
const bestDisplay = document.querySelector("#best");
const questionDisplay = document.querySelector("#question");
const answerInput = document.querySelector("#answer");
const form = document.querySelector("#answer-form");
const submitButton = document.querySelector("#submit");
const message = document.querySelector("#message");
const bestKey = "math-dash-best";
let score = 0;
let timeLeft = 30;
let answer = 0;
let playing = false;
let timerId;

function loadBest() {
  try {
    return Number(localStorage.getItem(bestKey)) || 0;
  } catch {
    message.textContent = "Best score storage is unavailable in this browser.";
    return 0;
  }
}

let best = loadBest();
bestDisplay.textContent = String(best);

function nextQuestion() {
  const operation = Math.floor(Math.random() * 3);
  let first = Math.floor(Math.random() * 12) + 2;
  let second = Math.floor(Math.random() * 10) + 2;
  let symbol;

  if (operation === 0) {
    symbol = "+";
    answer = first + second;
  } else if (operation === 1) {
    symbol = "−";
    if (second > first) [first, second] = [second, first];
    answer = first - second;
  } else {
    symbol = "×";
    first = Math.floor(Math.random() * 9) + 2;
    second = Math.floor(Math.random() * 9) + 2;
    answer = first * second;
  }

  questionDisplay.textContent = `${first} ${symbol} ${second} = ?`;
}

function finishGame() {
  playing = false;
  window.clearInterval(timerId);
  answerInput.disabled = true;
  submitButton.textContent = "Play again";
  questionDisplay.textContent = "Time!";
  message.textContent = `You scored ${score}.`;
  if (score > best) {
    best = score;
    bestDisplay.textContent = String(best);
    try {
      localStorage.setItem(bestKey, String(best));
    } catch {
      message.textContent += " Best score could not be saved in this browser.";
    }
  }
}

// Reset the 30-second round, display the first problem, and focus the answer field.
function startGame() {
  score = 0;
  timeLeft = 30;
  playing = true;
  scoreDisplay.textContent = "0";
  timerDisplay.textContent = "30";
  answerInput.disabled = false;
  submitButton.textContent = "Submit";
  message.textContent = "Go! Solve as many as you can.";
  nextQuestion();
  answerInput.value = "";
  answerInput.focus();
  window.clearInterval(timerId);
  timerId = window.setInterval(() => {
    timeLeft -= 1;
    timerDisplay.textContent = String(timeLeft);
    if (timeLeft <= 0) finishGame();
  }, 1000);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!playing) {
    startGame();
    return;
  }
  if (answerInput.value.trim() === "") {
    message.textContent = "Enter an answer first.";
    answerInput.focus();
    return;
  }

  if (Number(answerInput.value) === answer) {
    score += 1;
    scoreDisplay.textContent = String(score);
    message.textContent = "Correct! Keep going.";
  } else {
    message.textContent = "Not quite—try the next one.";
  }
  answerInput.value = "";
  nextQuestion();
  answerInput.focus();
});

document.querySelector(".year").textContent = new Date().getFullYear();
