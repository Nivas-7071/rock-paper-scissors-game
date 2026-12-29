/* ==========================================================
   Rock Paper Scissors - Beginner-Friendly Game Logic
   ========================================================== */

// 1. Game Data: Icons, display names, and what each choice beats
const CHOICES = {
  rock: {
    name: "Rock",
    emoji: "✊",
    beats: "scissors",
    reason: "Rock crushes Scissors"
  },
  paper: {
    name: "Paper",
    emoji: "✋",
    beats: "rock",
    reason: "Paper covers Rock"
  },
  scissors: {
    name: "Scissors",
    emoji: "✌️",
    beats: "paper",
    reason: "Scissors cuts Paper"
  }
};

// 2. Game State Variables
let playerScore = 0;
let computerScore = 0;
let drawScore = 0;
let roundNumber = 0;
let gameMode = "free"; // "free" or "bo5" (Best of 5: first to 3 wins)
let isAnimating = false; // Prevents clicking during the 3-2-1 countdown
let isMatchOver = false; // Locks board when Best of 5 match finishes
let isMuted = false;
let roundHistory = []; // Stores up to the last 5 rounds
let countdownTimer = null;

// 3. Grab HTML Elements (DOM References)
const playerScoreEl = document.getElementById("player-score");
const computerScoreEl = document.getElementById("computer-score");
const drawCounterEl = document.getElementById("draw-counter");
const roundCounterEl = document.getElementById("round-counter");
const modeBadgeEl = document.getElementById("mode-badge");

const playerDisplayEl = document.getElementById("player-choice-display");
const computerDisplayEl = document.getElementById("computer-choice-display");
const playerChoiceNameEl = document.getElementById("player-choice-name");
const computerChoiceNameEl = document.getElementById("computer-choice-name");
const countdownTextEl = document.getElementById("countdown-text");

const resultBannerEl = document.getElementById("result-banner");
const resultTitleEl = document.getElementById("result-title");
const resultReasonEl = document.getElementById("result-reason");

const choiceCards = document.querySelectorAll(".choice-card");
const historyListEl = document.getElementById("history-list");

const modeFreeBtn = document.getElementById("mode-free");
const modeBo5Btn = document.getElementById("mode-bo5");
const resetBtn = document.getElementById("reset-btn");
const soundBtn = document.getElementById("sound-btn");
const soundIconEl = document.getElementById("sound-icon");

const helpBtn = document.getElementById("help-btn");
const helpModalEl = document.getElementById("help-modal");
const modalBackdropEl = document.getElementById("modal-backdrop");
const closeModalBtn = document.getElementById("close-modal-btn");

// ==========================================================
// 4. Sound Effects (Built-in Web Audio API - no audio files needed)
// ==========================================================
let audioContext = null;

function playTone(frequency, duration, type = "sine", volume = 0.12) {
  if (isMuted) return;

  // Create AudioContext on first user interaction
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioContext = new AudioCtx();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);

  gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + duration
  );

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function playSound(effect) {
  if (isMuted) return;

  if (effect === "tick") {
    playTone(520, 0.09, "sine", 0.09);
  } else if (effect === "win") {
    playTone(523.25, 0.12, "triangle", 0.14);
    setTimeout(() => playTone(659.25, 0.12, "triangle", 0.14), 90);
    setTimeout(() => playTone(783.99, 0.22, "triangle", 0.16), 180);
  } else if (effect === "lose") {
    playTone(340, 0.15, "sawtooth", 0.08);
    setTimeout(() => playTone(240, 0.25, "sawtooth", 0.08), 140);
  } else if (effect === "draw") {
    playTone(440, 0.12, "sine", 0.1);
    setTimeout(() => playTone(440, 0.12, "sine", 0.1), 130);
  } else if (effect === "matchWin") {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((note, index) => {
      setTimeout(() => playTone(note, 0.22, "triangle", 0.16), index * 110);
    });
  }
}

// ==========================================================
// 5. Confetti Animation (Simple HTML5 Canvas Particles)
// ==========================================================
const confettiCanvas = document.getElementById("confetti-canvas");
const confettiCtx = confettiCanvas.getContext("2d");
let confettiPieces = [];
let confettiAnimationId = null;

function resizeConfettiCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeConfettiCanvas);
resizeConfettiCanvas();

function launchConfetti(pieceCount = 90) {
  const colors = ["#a855f7", "#3b82f6", "#22c55e", "#f59e0b", "#ec4899"];

  for (let i = 0; i < pieceCount; i++) {
    confettiPieces.push({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 120,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: 2.5 + Math.random() * 4,
      speedX: (Math.random() - 0.5) * 3,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 8
    });
  }

  if (!confettiAnimationId) {
    animateConfetti();
  }
}

function animateConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  confettiPieces.forEach((piece) => {
    piece.x += piece.speedX;
    piece.y += piece.speedY;
    piece.rotation += piece.rotationSpeed;

    confettiCtx.save();
    confettiCtx.translate(piece.x, piece.y);
    confettiCtx.rotate((piece.rotation * Math.PI) / 180);
    confettiCtx.fillStyle = piece.color;
    confettiCtx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.6);
    confettiCtx.restore();
  });

  // Remove confetti that has fallen off the bottom of the screen
  confettiPieces = confettiPieces.filter(
    (piece) => piece.y < confettiCanvas.height + 30
  );

  if (confettiPieces.length > 0) {
    confettiAnimationId = requestAnimationFrame(animateConfetti);
  } else {
    confettiAnimationId = null;
  }
}

// ==========================================================
// 6. Core Game Logic
// ==========================================================

// Returns "rock", "paper", or "scissors" at random
function getComputerChoice() {
  const keys = Object.keys(CHOICES);
  const randomIndex = Math.floor(Math.random() * keys.length);
  return keys[randomIndex];
}

// Compares player and computer choices and returns outcome + reason
function determineWinner(playerChoice, computerChoice) {
  if (playerChoice === computerChoice) {
    return {
      outcome: "draw",
      title: "It's a Draw!",
      reason: `Both chose ${CHOICES[playerChoice].name}`
    };
  }

  if (CHOICES[playerChoice].beats === computerChoice) {
    return {
      outcome: "win",
      title: "You Win!",
      reason: CHOICES[playerChoice].reason
    };
  }

  return {
    outcome: "lose",
    title: "You Lose!",
    reason: CHOICES[computerChoice].reason
  };
}

// Starts a round when the player clicks a card or presses R, P, or S
function startRound(playerChoice) {
  if (isAnimating || isMatchOver) return;

  isAnimating = true;
  setCardsDisabled(true);
  highlightSelectedCard(playerChoice);

  // Show the player's choice immediately and hide computer's while counting down
  playerDisplayEl.innerHTML = `<span class="choice-emoji">${CHOICES[playerChoice].emoji}</span>`;
  playerChoiceNameEl.textContent = CHOICES[playerChoice].name;
  clearDisplayEffects();

  computerDisplayEl.innerHTML = `<span class="choice-emoji">✊</span>`;
  computerDisplayEl.classList.add("shake");
  computerChoiceNameEl.textContent = "Thinking...";

  resultBannerEl.className = "result-banner";
  resultTitleEl.textContent = "Get ready...";
  resultReasonEl.textContent = "Computer is picking a move...";

  // Short "3, 2, 1" countdown animation
  let count = 3;
  updateCountdownDisplay(count);
  playSound("tick");

  countdownTimer = setInterval(() => {
    count -= 1;

    if (count > 0) {
      updateCountdownDisplay(count);
      playSound("tick");
    } else {
      clearInterval(countdownTimer);
      countdownTimer = null;
      finishRound(playerChoice);
    }
  }, 400);
}

function updateCountdownDisplay(value) {
  countdownTextEl.textContent = value;
  countdownTextEl.classList.remove("counting");
  // Trigger reflow so the pop animation replays on every number
  void countdownTextEl.offsetWidth;
  countdownTextEl.classList.add("counting");
}

function finishRound(playerChoice) {
  const computerChoice = getComputerChoice();
  const result = determineWinner(playerChoice, computerChoice);

  // Stop computer shake and reveal choice
  computerDisplayEl.classList.remove("shake");
  computerDisplayEl.innerHTML = `<span class="choice-emoji">${CHOICES[computerChoice].emoji}</span>`;
  computerDisplayEl.classList.add("reveal");
  computerChoiceNameEl.textContent = CHOICES[computerChoice].name;

  countdownTextEl.classList.remove("counting");
  countdownTextEl.textContent = "VS";

  // Update scores and round counter
  roundNumber += 1;
  if (result.outcome === "win") {
    playerScore += 1;
    playerDisplayEl.classList.add("winner-glow");
    computerDisplayEl.classList.add("loser-dim");
  } else if (result.outcome === "lose") {
    computerScore += 1;
    computerDisplayEl.classList.add("winner-glow");
    playerDisplayEl.classList.add("loser-dim");
  } else {
    drawScore += 1;
    playerDisplayEl.classList.add("draw-glow");
    computerDisplayEl.classList.add("draw-glow");
  }

  // Update UI
  updateScoreboard();
  showResultBanner(result.outcome, result.title, result.reason);
  addRoundToHistory(roundNumber, playerChoice, computerChoice, result.outcome);

  isAnimating = false;

  // Check if Best of 5 match is over (first to 3 wins)
  if (gameMode === "bo5" && (playerScore === 3 || computerScore === 3)) {
    endBestOfFiveMatch();
  } else {
    // In Free Play, celebrate every win with confetti!
    if (result.outcome === "win") {
      playSound("win");
      if (gameMode === "free") {
        launchConfetti(60);
      }
    } else if (result.outcome === "lose") {
      playSound("lose");
    } else {
      playSound("draw");
    }
    setCardsDisabled(false);
  }
}

function endBestOfFiveMatch() {
  isMatchOver = true;
  setCardsDisabled(true);

  if (playerScore === 3) {
    showResultBanner(
      "win",
      "🏆 You Won the Match!",
      `Final Score: ${playerScore} - ${computerScore}. Click Reset to play again.`
    );
    playSound("matchWin");
    launchConfetti(140);
  } else {
    showResultBanner(
      "lose",
      "Computer Won the Match",
      `Final Score: ${playerScore} - ${computerScore}. Click Reset to try again.`
    );
    playSound("lose");
  }
}

// ==========================================================
// 7. UI Helper Functions
// ==========================================================
function updateScoreboard() {
  playerScoreEl.textContent = playerScore;
  computerScoreEl.textContent = computerScore;
  drawCounterEl.textContent = `Draws: ${drawScore}`;
  roundCounterEl.textContent = `Round ${roundNumber}`;
}

function showResultBanner(outcome, title, reason) {
  resultBannerEl.className = `result-banner ${outcome}`;
  resultTitleEl.textContent = title;
  resultReasonEl.textContent = reason;
}

function addRoundToHistory(round, playerChoice, computerChoice, outcome) {
  const entry = {
    round,
    playerChoice,
    computerChoice,
    outcome
  };

  // Add newest round to the front and keep only the last 5 rounds
  roundHistory.unshift(entry);
  if (roundHistory.length > 5) {
    roundHistory.pop();
  }

  renderHistory();
}

function renderHistory() {
  if (roundHistory.length === 0) {
    historyListEl.innerHTML = `<li class="history-empty">No rounds played yet.</li>`;
    return;
  }

  historyListEl.innerHTML = roundHistory
    .map((item) => {
      const pEmoji = CHOICES[item.playerChoice].emoji;
      const cEmoji = CHOICES[item.computerChoice].emoji;
      const label =
        item.outcome === "win"
          ? "Win"
          : item.outcome === "lose"
          ? "Lose"
          : "Draw";

      return `
        <li class="history-item">
          <span>Round ${item.round}: You ${pEmoji} vs ${cEmoji} CPU</span>
          <span class="history-badge ${item.outcome}">${label}</span>
        </li>
      `;
    })
    .join("");
}

function setCardsDisabled(disabled) {
  choiceCards.forEach((card) => {
    card.disabled = disabled;
  });
}

function highlightSelectedCard(selectedChoice) {
  choiceCards.forEach((card) => {
    card.classList.toggle("selected", card.dataset.choice === selectedChoice);
  });
}

function clearDisplayEffects() {
  playerDisplayEl.classList.remove("winner-glow", "loser-dim", "draw-glow", "reveal");
  computerDisplayEl.classList.remove("winner-glow", "loser-dim", "draw-glow", "reveal", "shake");
}

function clearConfetti() {
  confettiPieces = [];
  if (confettiAnimationId) {
    cancelAnimationFrame(confettiAnimationId);
    confettiAnimationId = null;
  }
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
}

function resetGame() {
  // Cancel any active countdown and clear confetti
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
  clearConfetti();

  playerScore = 0;
  computerScore = 0;
  drawScore = 0;
  roundNumber = 0;
  isAnimating = false;
  isMatchOver = false;
  roundHistory = [];

  updateScoreboard();
  renderHistory();
  clearDisplayEffects();
  highlightSelectedCard(null);
  setCardsDisabled(false);

  playerDisplayEl.innerHTML = `<span class="choice-emoji">❔</span>`;
  computerDisplayEl.innerHTML = `<span class="choice-emoji">❔</span>`;
  playerChoiceNameEl.textContent = "Waiting";
  computerChoiceNameEl.textContent = "Waiting";
  countdownTextEl.classList.remove("counting");
  countdownTextEl.textContent = "VS";

  resultBannerEl.className = "result-banner";
  resultTitleEl.textContent = "Make your move!";
  resultReasonEl.textContent =
    "Click a card below or press R, P, or S on your keyboard.";
}

function setGameMode(newMode) {
  if (gameMode === newMode) return;
  gameMode = newMode;

  const isFree = gameMode === "free";
  modeFreeBtn.classList.toggle("active", isFree);
  modeFreeBtn.setAttribute("aria-pressed", String(isFree));
  modeBo5Btn.classList.toggle("active", !isFree);
  modeBo5Btn.setAttribute("aria-pressed", String(!isFree));

  modeBadgeEl.textContent = isFree ? "Free Play" : "Best of 5 (First to 3)";
  resetGame();
}

// ==========================================================
// 8. Event Listeners (Mouse, Keyboard, Sound, Modal)
// ==========================================================

// Clickable Choice Cards
choiceCards.forEach((card) => {
  card.addEventListener("click", () => {
    startRound(card.dataset.choice);
  });
});

// Keyboard Controls: R, P, S (and Escape to close modal)
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !helpModalEl.classList.contains("hidden")) {
    closeHelpModal();
    return;
  }

  // Ignore keyboard shortcuts while the How to Play popup is open
  if (!helpModalEl.classList.contains("hidden")) return;

  const key = event.key.toLowerCase();
  if (key === "r") startRound("rock");
  if (key === "p") startRound("paper");
  if (key === "s") startRound("scissors");
});

// Mode Switch & Reset
modeFreeBtn.addEventListener("click", () => setGameMode("free"));
modeBo5Btn.addEventListener("click", () => setGameMode("bo5"));
resetBtn.addEventListener("click", resetGame);

// Sound Mute Toggle
soundBtn.addEventListener("click", () => {
  isMuted = !isMuted;
  soundIconEl.textContent = isMuted ? "🔇" : "🔊";
  soundBtn.setAttribute("aria-label", isMuted ? "Unmute sound" : "Mute sound");
  soundBtn.setAttribute("aria-pressed", String(isMuted));
});

// How to Play Modal
function openHelpModal() {
  helpModalEl.classList.remove("hidden");
}

function closeHelpModal() {
  helpModalEl.classList.add("hidden");
}

helpBtn.addEventListener("click", openHelpModal);
closeModalBtn.addEventListener("click", closeHelpModal);
modalBackdropEl.addEventListener("click", closeHelpModal);
