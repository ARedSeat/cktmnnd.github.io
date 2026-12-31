const grid = document.querySelector("#tic-grid");
const turnDisplay = document.querySelector("#turn");
const message = document.querySelector("#message");
const scoreXDisplay = document.querySelector("#score-x");
const scoreODisplay = document.querySelector("#score-o");
// All possible winning triples, checked after each move.
const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

let board = Array(9).fill("");
let turn = "X";
let finished = false;
let scoreX = 0;
let scoreO = 0;
const cells = [];

function getWinner() {
  for (const [first, second, third] of winningLines) {
    if (board[first] && board[first] === board[second] && board[first] === board[third]) {
      return board[first];
    }
  }
  return null;
}

function playCell(index) {
  if (finished || board[index]) return;
  board[index] = turn;
  cells[index].textContent = turn;
  cells[index].setAttribute("aria-label", `Square ${index + 1}: ${turn}`);
  cells[index].disabled = true;

  const winner = getWinner();
  if (winner) {
    finished = true;
    message.textContent = `${winner} wins this round!`;
    if (winner === "X") {
      scoreX += 1;
      scoreXDisplay.textContent = String(scoreX);
    } else {
      scoreO += 1;
      scoreODisplay.textContent = String(scoreO);
    }
    return;
  }

  if (board.every(Boolean)) {
    finished = true;
    message.textContent = "It's a draw!";
    return;
  }

  turn = turn === "X" ? "O" : "X";
  turnDisplay.textContent = turn;
  message.textContent = `${turn}'s turn.`;
}

function resetRound() {
  board = Array(9).fill("");
  turn = "X";
  finished = false;
  turnDisplay.textContent = turn;
  message.textContent = "X goes first.";
  cells.forEach((cell, index) => {
    cell.textContent = "";
    cell.disabled = false;
    cell.setAttribute("aria-label", `Square ${index + 1}, empty`);
  });
}

for (let index = 0; index < 9; index += 1) {
  const cell = document.createElement("button");
  cell.type = "button";
  cell.className = "tic-cell";
  cell.setAttribute("aria-label", `Square ${index + 1}, empty`);
  cell.addEventListener("click", () => playCell(index));
  cells.push(cell);
  grid.append(cell);
}

document.querySelector("#restart").addEventListener("click", resetRound);
document.querySelector(".year").textContent = new Date().getFullYear();
