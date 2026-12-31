// State advances from waiting to ready, then between rounds or the final result.
const panel = document.querySelector("#reflex-panel");
const button = document.querySelector("#reflex-button");
const message = document.querySelector("#message");
const roundDisplay = document.querySelector("#round");
const lastDisplay = document.querySelector("#last");
const bestDisplay = document.querySelector("#best");
const bestKey = "reflex-test-best";
const totalRounds = 5;
let state = "idle";
let round = 0;
let startTime = 0;
let delayId;
let results = [];

function readBest() {
  try {
    const value = Number(localStorage.getItem(bestKey));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    message.textContent = "Best score storage is unavailable in this browser.";
    return null;
  }
}

let best = readBest();
bestDisplay.textContent = best ? `${best} ms` : "—";

function setRoundDisplay() {
  roundDisplay.textContent = `${round} / ${totalRounds}`;
}

function startTest() {
  window.clearTimeout(delayId);
  round = 1;
  results = [];
  lastDisplay.textContent = "—";
  setRoundDisplay();
  beginWait();
}

function beginWait() {
  state = "waiting";
  panel.className = "reflex-panel waiting";
  button.textContent = "Wait for green…";
  message.textContent = `Round ${round}: don't click too soon.`;
  // A random pause prevents the player from predicting when the panel turns green.
  const delay = 1200 + Math.random() * 2300;
  delayId = window.setTimeout(() => {
    if (state !== "waiting") return;
    state = "ready";
    panel.className = "reflex-panel ready";
    button.textContent = "CLICK!";
    message.textContent = "Now!";
    startTime = performance.now();
  }, delay);
}

function showResults() {
  state = "done";
  const average = Math.round(results.reduce((sum, result) => sum + result, 0) / results.length);
  button.textContent = "Play again";
  panel.className = "reflex-panel";
  message.textContent = `Average ${average} ms across ${totalRounds} rounds.`;

  if (!best || average < best) {
    best = average;
    bestDisplay.textContent = `${best} ms`;
    try {
      localStorage.setItem(bestKey, String(best));
      message.textContent += " New best!";
    } catch {
      message.textContent += " Best score could not be saved in this browser.";
    }
  }
}

button.addEventListener("click", () => {
  if (state === "idle" || state === "done") {
    startTest();
    return;
  }

  if (state === "waiting") {
    window.clearTimeout(delayId);
    state = "idle";
    panel.className = "reflex-panel false-start";
    button.textContent = "Try again";
    round = 0;
    setRoundDisplay();
    message.textContent = "Too soon! Wait for green, then click.";
    return;
  }

  if (state === "ready") {
    const reaction = Math.round(performance.now() - startTime);
    results.push(reaction);
    lastDisplay.textContent = `${reaction} ms`;

    if (results.length === totalRounds) {
      showResults();
    } else {
      round += 1;
      setRoundDisplay();
      state = "between";
      panel.className = "reflex-panel";
      button.textContent = "Next round";
      message.textContent = `Round ${results.length} complete. Ready for the next?`;
    }
    return;
  }

  if (state === "between") beginWait();
});

document.querySelector(".year").textContent = new Date().getFullYear();
