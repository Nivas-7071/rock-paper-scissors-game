# Rock Paper Scissors

A modern, beginner-friendly Rock Paper Scissors web game built as a college prototype using pure HTML, CSS, and JavaScript.

## Features

- **Interactive Choice Cards**: Large clickable cards for Rock, Paper, and Scissors with hover, click, and reveal animations.
- **3-2-1 Countdown**: Short countdown animation before the computer reveals its random move side by side with yours.
- **Result & Reason Banner**: Announces Win, Lose, or Draw with a clear one-line explanation (e.g., *"Paper covers Rock"*).
- **Live Scoreboard & History**: Tracks Player, Computer, and Draw counts alongside a list of the last 5 rounds.
- **Game Modes**: Switch between **Free Play** and **Best of 5** (first to 3 wins), plus a **Reset** button.
- **Confetti & Sound Effects**: HTML5 Canvas confetti on wins and synthesized Web Audio API sound effects with a mute toggle.
- **Keyboard Controls**: Press `R` (Rock), `P` (Paper), or `S` (Scissors) to play, and `Escape` to close the help popup.
- **How to Play Popup**: Built-in modal explaining rules, modes, and shortcuts.
- **Responsive Design**: Dark purple-to-blue gradient with glassmorphism cards that adapt cleanly to desktop and mobile screens.

## Technologies Used

- **HTML5** (`index.html`)
- **CSS3** (`style.css`) — Flexbox, CSS Grid, Glassmorphism (`backdrop-filter`), Keyframe Animations
- **JavaScript (ES6+)** (`script.js`) — DOM Manipulation, Web Audio API, HTML5 Canvas

## How to Run

No build tools, server, or dependencies are required:

1. Download or clone this repository.
2. Open `index.html` directly in any modern web browser.
