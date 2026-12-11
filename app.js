const cells = Array.from(document.querySelectorAll(".cell"));
const modeButtons = {
  local: document.querySelector("#two-player-mode"),
  computer: document.querySelector("#computer-mode"),
};
const starterSelect = document.querySelector("#starter-select");
const difficultySelect = document.querySelector("#difficulty-select");
const difficultyRow = document.querySelector("#difficulty-row");
const nameInputs = {
  X: document.querySelector("#name-x"),
  O: document.querySelector("#name-o"),
};
const turnBanner = document.querySelector("#turn-banner");
const turnSymbol = document.querySelector("#turn-symbol");
const turnName = document.querySelector("#turn-name");
const turnCaption = document.querySelector("#turn-caption");
const undoButton = document.querySelector("#undo-btn");
const resultOverlay = document.querySelector("#result-overlay");
const resultCard = resultOverlay.querySelector(".result-card");
const confettiLayer = document.querySelector("#confetti-layer");
const storageKey = "tic-tac-toe-game-v2";
const winningPatterns = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];
const saved = readSavedGame();
const state = {
  mode: saved.mode === "computer" ? "computer" : "local",
  difficulty: ["easy", "medium", "hard"].includes(saved.difficulty) ? saved.difficulty : "easy",
  preferredStarter: ["X", "O", "random"].includes(saved.preferredStarter) ? saved.preferredStarter : "X",
  sound: saved.sound !== false,
  names: {
    X: typeof saved.names?.X === "string" ? saved.names.X.slice(0, 16) : "Player X",
    O: typeof saved.names?.O === "string" ? saved.names.O.slice(0, 16) : "Player O",
  },
  scores: {
    X: Number.isSafeInteger(saved.scores?.X) && saved.scores.X >= 0 ? saved.scores.X : 0,
    O: Number.isSafeInteger(saved.scores?.O) && saved.scores.O >= 0 ? saved.scores.O : 0,
    draws: Number.isSafeInteger(saved.scores?.draws) && saved.scores.draws >= 0 ? saved.scores.draws : 0,
  },
  roundsPlayed: Number.isSafeInteger(saved.roundsPlayed) && saved.roundsPlayed >= 0 ? saved.roundsPlayed : 0,
  board: Array(9).fill(""),
  history: [],
  currentPlayer: "X",
  roundStarter: "X",
  gameOver: false,
  result: null,
  busy: false,
  session: 0,
};

function readSavedGame() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return value && typeof value === "object" ? value : {};
  } catch (error) {
    console.warn("Could not load the saved game:", error);
    return {};
  }
}

function saveGame() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      mode: state.mode,
      difficulty: state.difficulty,
      preferredStarter: state.preferredStarter,
      sound: state.sound,
      names: state.names,
      scores: state.scores,
      roundsPlayed: state.roundsPlayed,
    }));
  } catch (error) {
    console.warn("Could not save the game:", error);
  }
}

function playerName(mark) {
  if (state.mode === "computer" && mark === "O") return "Computer";
  return state.names[mark].trim() || `Player ${mark}`;
}

function updateModeUI() {
  const againstComputer = state.mode === "computer";
  modeButtons.local.classList.toggle("active", !againstComputer);
  modeButtons.computer.classList.toggle("active", againstComputer);
  modeButtons.local.setAttribute("aria-pressed", String(!againstComputer));
  modeButtons.computer.setAttribute("aria-pressed", String(againstComputer));
  difficultyRow.hidden = !againstComputer;
  nameInputs.O.disabled = againstComputer;
  document.querySelector("#name-o-label").textContent = againstComputer ? "OPPONENT" : "PLAYER O";
  document.querySelector("#tip-text").textContent = againstComputer
    ? "Choose your difficulty and see if you can outsmart the computer."
    : "Take turns, think ahead, and get three in a row.";
  updateNames();
}

function updateNames() {
  state.names.X = nameInputs.X.value.slice(0, 16);
  state.names.O = nameInputs.O.value.slice(0, 16);
  document.querySelector("#score-name-x").textContent = playerName("X");
  document.querySelector("#score-name-o").textContent = playerName("O");
  if (!state.gameOver) updateTurnUI();
  saveGame();
}

function updateScoreUI() {
  document.querySelector("#score-x").textContent = state.scores.X;
  document.querySelector("#score-o").textContent = state.scores.O;
  document.querySelector("#score-draws").textContent = state.scores.draws;
}

function updateTurnUI() {
  const isComputerTurn = state.mode === "computer" && state.currentPlayer === "O";
  turnSymbol.textContent = state.currentPlayer;
  turnSymbol.className = `turn-symbol ${state.currentPlayer === "X" ? "x-symbol" : "o-symbol"}`;
  turnName.textContent = isComputerTurn && state.busy ? "Computer is thinking…" : playerName(state.currentPlayer);
  turnCaption.textContent = isComputerTurn ? (state.busy ? "THINKING" : "COMPUTER'S TURN") : "YOUR TURN";
  turnBanner.classList.toggle("is-o", state.currentPlayer === "O");
  turnBanner.classList.toggle("is-thinking", isComputerTurn && state.busy);
  undoButton.disabled = state.history.length === 0 || state.busy;
}

function renderBoard(lastMove = -1) {
  cells.forEach((cell, index) => {
    const mark = state.board[index];
    cell.textContent = mark;
    cell.disabled = Boolean(mark) || state.gameOver || state.busy;
    cell.classList.toggle("mark-o", mark === "O");
    cell.classList.toggle("just-played", index === lastMove);
    cell.classList.remove("winning-cell");
    const row = Math.floor(index / 3) + 1;
    const column = (index % 3) + 1;
    cell.setAttribute("aria-label", `Row ${row}, column ${column}, ${mark || "empty"}`);
  });
  document.querySelector("#round-label").textContent = `ROUND ${state.roundsPlayed + 1}`;
  updateTurnUI();
}

function chooseStarter() {
  if (state.preferredStarter !== "random") return state.preferredStarter;
  return Math.random() < 0.5 ? "X" : "O";
}

function newRound() {
  state.session += 1;
  state.board = Array(9).fill("");
  state.history = [];
  state.currentPlayer = chooseStarter();
  state.roundStarter = state.currentPlayer;
  state.gameOver = false;
  state.result = null;
  state.busy = false;
  resultOverlay.hidden = true;
  confettiLayer.replaceChildren();
  renderBoard();
  if (state.mode === "computer" && state.currentPlayer === "O") makeComputerMove();
}

function getOutcome(board = state.board) {
  for (const pattern of winningPatterns) {
    const [first, second, third] = pattern;
    if (board[first] && board[first] === board[second] && board[first] === board[third]) {
      return { winner: board[first], pattern };
    }
  }
  return board.every(Boolean) ? { winner: null, pattern: null } : null;
}

function playMove(index, mark = state.currentPlayer) {
  if (state.gameOver || state.busy || state.board[index]) return;
  state.board[index] = mark;
  state.history.push({ index, mark });
  playSound(mark);
  renderBoard(index);

  const outcome = getOutcome();
  if (outcome) {
    finishRound(outcome);
    return;
  }
  state.currentPlayer = mark === "X" ? "O" : "X";
  updateTurnUI();
  if (state.mode === "computer" && state.currentPlayer === "O") makeComputerMove();
}

function finishRound(outcome) {
  state.gameOver = true;
  state.result = outcome;
  state.roundsPlayed += 1;
  if (outcome.winner) {
    state.scores[outcome.winner] += 1;
    cells.forEach((cell, index) => {
      cell.classList.toggle("winning-cell", outcome.pattern.includes(index));
    });
    playSound("win");
  } else {
    state.scores.draws += 1;
    playSound("draw");
  }
  updateScoreUI();
  renderBoard();
  showResult(outcome);
  saveGame();
}

function showResult(outcome) {
  const won = Boolean(outcome.winner);
  const winnerName = won ? playerName(outcome.winner) : "";
  const isComputerWinner = won && state.mode === "computer" && outcome.winner === "O";
  resultCard.classList.toggle("is-draw", !won);
  resultOverlay.classList.toggle("celebrate-draw", !won);
  document.querySelector("#result-icon").textContent = won ? (isComputerWinner ? "✦" : outcome.winner) : "↔";
  document.querySelector("#result-eyebrow").textContent = won ? "THAT'S A WRAP" : "A PERFECT STALEMATE";
  document.querySelector("#result-title").textContent = won
    ? (isComputerWinner ? "The computer got you!" : `${winnerName} wins!`)
    : "It's a draw!";
  document.querySelector("#result-copy").textContent = won
    ? (isComputerWinner ? "The machine takes this round. Ready for a rematch?" : "Three in a row. Nicely played.")
    : "No spaces left, no winner this time. Run it back?";
  resultOverlay.hidden = false;
  if (won) createConfetti();
  document.querySelector("#result-new-round").focus();
}

function createConfetti() {
  const colors = ["#a48bff", "#53e0c2", "#f38bc4", "#f6c96b", "#fff"];
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 48; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[index % colors.length];
    piece.style.setProperty("--fall-time", `${2.5 + Math.random() * 2.5}s`);
    piece.style.setProperty("--delay", `${Math.random() * 0.8}s`);
    piece.style.setProperty("--drift", `${Math.round(Math.random() * 150 - 75)}px`);
    fragment.append(piece);
  }
  confettiLayer.replaceChildren(fragment);
}

function makeComputerMove() {
  const session = state.session;
  state.busy = true;
  renderBoard();
  window.setTimeout(() => {
    if (session !== state.session || state.gameOver || state.mode !== "computer") return;
    const move = chooseComputerMove();
    state.busy = false;
    playMove(move, "O");
  }, 360);
}

function chooseComputerMove() {
  const openMoves = state.board.map((mark, index) => mark ? -1 : index).filter((index) => index >= 0);
  if (state.difficulty === "easy") return randomChoice(openMoves);

  const immediateWin = findTacticalMove("O");
  if (immediateWin !== null) return immediateWin;
  const block = findTacticalMove("X");
  if (block !== null) return block;
  if (state.difficulty === "medium") {
    if (openMoves.includes(4)) return 4;
    const corners = openMoves.filter((index) => [0, 2, 6, 8].includes(index));
    if (corners.length) return randomChoice(corners);
    return randomChoice(openMoves);
  }

  const rankedMoves = openMoves.map((index) => {
    state.board[index] = "O";
    const score = minimax(state.board, false, 0);
    state.board[index] = "";
    return { index, score };
  });
  const bestScore = Math.max(...rankedMoves.map((move) => move.score));
  return randomChoice(rankedMoves.filter((move) => move.score === bestScore).map((move) => move.index));
}

function findTacticalMove(mark) {
  for (let index = 0; index < state.board.length; index += 1) {
    if (state.board[index]) continue;
    state.board[index] = mark;
    const wins = Boolean(getOutcome()?.winner === mark);
    state.board[index] = "";
    if (wins) return index;
  }
  return null;
}

function minimax(board, maximizing, depth) {
  const outcome = getOutcome(board);
  if (outcome) {
    if (!outcome.winner) return 0;
    return outcome.winner === "O" ? 10 - depth : depth - 10;
  }
  let bestScore = maximizing ? -Infinity : Infinity;
  for (let index = 0; index < board.length; index += 1) {
    if (board[index]) continue;
    board[index] = maximizing ? "O" : "X";
    const score = minimax(board, !maximizing, depth + 1);
    board[index] = "";
    bestScore = maximizing ? Math.max(bestScore, score) : Math.min(bestScore, score);
  }
  return bestScore;
}

function randomChoice(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function undoMove() {
  if (!state.history.length || state.busy) return;
  if (state.result) {
    if (state.result.winner) state.scores[state.result.winner] -= 1;
    else state.scores.draws -= 1;
    state.roundsPlayed -= 1;
    state.result = null;
    updateScoreUI();
    saveGame();
  }
  if (state.mode === "computer") {
    if (state.history[state.history.length - 1].mark === "O") state.board[state.history.pop().index] = "";
    if (state.history[state.history.length - 1]?.mark === "X") state.board[state.history.pop().index] = "";
  } else {
    state.board[state.history.pop().index] = "";
  }
  state.gameOver = false;
  resultOverlay.hidden = true;
  state.currentPlayer = state.history.length
    ? (state.history[state.history.length - 1].mark === "X" ? "O" : "X")
    : state.roundStarter;
  renderBoard();
  if (state.mode === "computer" && state.currentPlayer === "O") makeComputerMove();
}

let audioContext;
function playSound(kind) {
  if (!state.sound) return;
  try {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;
    audioContext = audioContext || new AudioContextConstructor();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    const isWin = kind === "win";
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(kind === "X" ? 500 : kind === "O" ? 390 : isWin ? 660 : 240, now);
    if (isWin) oscillator.frequency.exponentialRampToValueAtTime(990, now + 0.22);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isWin ? 0.32 : 0.12));
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + (isWin ? 0.32 : 0.12));
  } catch (error) {
    console.warn("Could not play the game sound:", error);
  }
}

function setMode(mode) {
  if (state.mode === mode) return;
  state.mode = mode;
  updateModeUI();
  saveGame();
  newRound();
}

modeButtons.local.addEventListener("click", () => setMode("local"));
modeButtons.computer.addEventListener("click", () => setMode("computer"));
starterSelect.addEventListener("change", () => {
  state.preferredStarter = starterSelect.value;
  saveGame();
  newRound();
});
difficultySelect.addEventListener("change", () => {
  state.difficulty = difficultySelect.value;
  saveGame();
});
nameInputs.X.addEventListener("input", updateNames);
nameInputs.O.addEventListener("input", updateNames);
cells.forEach((cell) => cell.addEventListener("click", () => playMove(Number(cell.dataset.index))));
document.querySelector("#new-round-btn").addEventListener("click", newRound);
document.querySelector("#result-new-round").addEventListener("click", newRound);
document.querySelector("#result-close").addEventListener("click", () => {
  resultOverlay.hidden = true;
});
resultOverlay.addEventListener("click", (event) => {
  if (event.target === resultOverlay) resultOverlay.hidden = true;
});
undoButton.addEventListener("click", undoMove);
document.querySelector("#reset-scores-btn").addEventListener("click", () => {
  if (!window.confirm("Reset the scoreboard and start a fresh round?")) return;
  state.scores = { X: 0, O: 0, draws: 0 };
  state.roundsPlayed = 0;
  updateScoreUI();
  newRound();
  saveGame();
});
document.querySelector("#sound-toggle").addEventListener("click", (event) => {
  state.sound = !state.sound;
  event.currentTarget.setAttribute("aria-pressed", String(state.sound));
  document.querySelector("#sound-label").textContent = state.sound ? "Sound on" : "Sound off";
  saveGame();
});
document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.matches("input, select, textarea")) return;
  if (event.key >= "1" && event.key <= "9") playMove(Number(event.key) - 1);
  if (event.key === "Escape" && !resultOverlay.hidden) resultOverlay.hidden = true;
});

starterSelect.value = state.preferredStarter;
difficultySelect.value = state.difficulty;
nameInputs.X.value = state.names.X;
nameInputs.O.value = state.names.O;
document.querySelector("#sound-toggle").setAttribute("aria-pressed", String(state.sound));
document.querySelector("#sound-label").textContent = state.sound ? "Sound on" : "Sound off";
updateModeUI();
updateScoreUI();
newRound();
