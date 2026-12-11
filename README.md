# Tic Tac Toe

A polished, responsive Tic Tac Toe game made with vanilla HTML, CSS, and JavaScript. Play a local match with a friend or take on the computer, customize the game, and keep track of your results.

## Features

- **Two ways to play:** local two-player mode or single-player mode against the computer.
- **Three computer difficulty levels:**
  - **Easy:** the computer chooses an available square at random.
  - **Medium:** the computer looks for winning moves, blocks immediate threats, and prefers the center and corners.
  - **Hard:** the computer uses the minimax algorithm to play optimally.
- **Choose who starts:** X, O, or a randomly selected mark. The selection applies to each new round.
- **Custom names:** give X and O player names in two-player mode.
- **Scoreboard:** keeps separate win totals for X and O, plus the number of draws.
- **Persistent settings:** game mode, names, difficulty, starting mark, sound preference, and scores are saved in browser local storage.
- **Undo:** take back the previous move in two-player mode. Against the computer, undo the latest player/computer turn; if the computer starts, its opening move can also be undone.
- **Game feedback:** animated marks, highlighted winning squares, a confetti celebration for a win, and a draw result screen.
- **Optional sound effects:** toggle sound on or off.
- **Keyboard controls:** press **1–9** to choose a square, reading left to right and top to bottom:

  | 1 | 2 | 3 |
  | --- | --- | --- |
  | 4 | 5 | 6 |
  | 7 | 8 | 9 |

- **Responsive interface:** adapts to mobile and desktop screens and supports reduced-motion preferences.
- **Google Fonts:** uses **Syne** for headings and game marks, and **Outfit** for interface text. The fonts fall back to system sans-serif fonts if Google Fonts cannot be reached.
- **No dependencies or build step:** the game runs directly in a modern browser.

## Getting started

### Open directly

1. Download or clone the project.
2. Open `index.html` in a modern web browser.
3. Choose a game mode and start playing.

### Run from a local web server

You can optionally serve the project with any static file server. For example, with Python installed:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

An internet connection is only needed to download the Google Fonts; gameplay itself does not require a server or external service.

## How to play

1. Select **Two players** or **vs Computer**.
2. Set **First move** to X, O, or Random.
3. In computer mode, select an AI difficulty. In two-player mode, optionally enter player names.
4. Take turns selecting empty squares. The first player to make a horizontal, vertical, or diagonal line of three wins. If every square is filled without a winning line, the round is a draw.

Use **New round** to play again while keeping the scoreboard. Use **Undo move** to take back a move. **Reset scoreboard** clears the win and draw totals and starts a fresh round.

## Project files

```text
.
├── index.html   # Page structure and game interface
├── style.css    # Layout, responsive styling, and animations
├── app.js       # Game rules, AI, controls, sound, and saved settings
├── README.md    # Project documentation
└── LICENSE      # Project license
```

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Google Fonts (Syne and Outfit)

## License

See [LICENSE](LICENSE) for license details.
