// Each symbol appears twice; the shuffled deck is rendered as hidden buttons.
const symbols = ["✳", "◆", "●", "▲", "✦", "■"];
const grid = document.querySelector("#memory-grid");
const movesDisplay = document.querySelector("#moves");
const pairsDisplay = document.querySelector("#pairs");
const message = document.querySelector("#message");
const restartButton = document.querySelector("#restart");
let firstCard = null;
let lockBoard = false;
let moves = 0;
let pairs = 0;
let started = false;
let mismatchTimeout;

function shuffledCards() {
  const cards = [...symbols, ...symbols];
  for (let index = cards.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [cards[index], cards[randomIndex]] = [cards[randomIndex], cards[index]];
  }
  return cards;
}

function startGame() {
  window.clearTimeout(mismatchTimeout);
  firstCard = null;
  lockBoard = false;
  moves = 0;
  pairs = 0;
  started = true;
  movesDisplay.textContent = "0";
  pairsDisplay.textContent = "0";
  message.textContent = "Find a matching pair.";
  restartButton.textContent = "Restart game";
  grid.replaceChildren();

  shuffledCards().forEach((symbol, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "memory-card";
    card.textContent = "?";
    card.dataset.symbol = symbol;
    card.setAttribute("aria-label", `Card ${index + 1}, hidden`);
    card.addEventListener("click", () => flipCard(card));
    grid.append(card);
  });
}

function flipCard(card) {
  if (!started || lockBoard || card.disabled || card === firstCard) return;
  card.textContent = card.dataset.symbol;
  card.classList.add("revealed");
  card.setAttribute("aria-label", `Card, ${card.dataset.symbol}`);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  moves += 1;
  movesDisplay.textContent = String(moves);
  if (firstCard.dataset.symbol === card.dataset.symbol) {
    firstCard.classList.add("matched");
    card.classList.add("matched");
    firstCard.disabled = true;
    card.disabled = true;
    firstCard = null;
    pairs += 1;
    pairsDisplay.textContent = String(pairs);
    if (pairs === symbols.length) {
      started = false;
      message.textContent = `All pairs found in ${moves} moves!`;
      restartButton.textContent = "Play again";
    } else {
      message.textContent = "A match! Find another pair.";
    }
    return;
  }

  // Pause input until mismatched cards are hidden again.
  lockBoard = true;
  message.textContent = "Not a match—try to remember them.";
  mismatchTimeout = window.setTimeout(() => {
    [firstCard, card].forEach((item) => {
      item.textContent = "?";
      item.classList.remove("revealed");
      item.setAttribute("aria-label", "Card hidden");
    });
    firstCard = null;
    lockBoard = false;
  }, 750);
}

restartButton.addEventListener("click", startGame);
document.querySelector(".year").textContent = new Date().getFullYear();
startGame();
