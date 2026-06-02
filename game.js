document.addEventListener('DOMContentLoaded', () => {
    const boardElement = document.getElementById('board');
    const introScreen = document.getElementById('intro-screen');
    const gameScreen = document.getElementById('game-screen');
    const resultScreen = document.getElementById('result-screen');
    const winnerText = document.getElementById('winner-text');
    const turnDisplay = document.getElementById('turn-display');
    
    const startBtn = document.getElementById('start-btn');
    const resetBtn = document.getElementById('reset-btn');
    const playAgainBtn = document.getElementById('play-again-btn');

    const SIZE = 10;
    const WIN_COUNT = 5;
    let board = [];
    let currentPlayer = 1; // 1: User (Black/White), 2: PC
    let gameActive = false;

    // Initialize the board UI
    function createBoard() {
        boardElement.innerHTML = '';
        board = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
        
        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.row = r;
                cell.dataset.col = c;
                cell.addEventListener('click', handleCellClick);
                boardElement.appendChild(cell);
            }
        }
    }

    function switchScreen(from, to) {
        from.classList.remove('active');
        setTimeout(() => {
            to.classList.add('active');
        }, 300);
    }

    function startGame() {
        createBoard();
        currentPlayer = 1;
        turnDisplay.textContent = 'YOUR TURN';
        switchScreen(introScreen, gameScreen);
        
        // Prevent accidental clicks during transition
        setTimeout(() => {
            gameActive = true;
        }, 500);
    }

    function handleCellClick(e) {
        if (!gameActive || currentPlayer !== 1) return;
        
        const cell = e.currentTarget;
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        
        if (isNaN(row) || isNaN(col) || board[row][col] !== 0) return;
        
        placeStone(row, col, 1);
        
        if (checkWin(row, col, 1)) {
            endGame('YOU WIN!');
        } else if (isDraw()) {
            endGame('DRAW');
        } else {
            currentPlayer = 2;
            turnDisplay.textContent = "PC'S TURN";
            setTimeout(pcMove, 600);
        }
    }

    function placeStone(row, col, player) {
        board[row][col] = player;
        const index = row * SIZE + col;
        const cell = boardElement.children[index];
        const stone = document.createElement('div');
        stone.classList.add('stone', player === 1 ? 'player' : 'pc');
        cell.appendChild(stone);
        
        // Animation
        setTimeout(() => stone.classList.add('placed'), 10);
    }

    function pcMove() {
        if (!gameActive) return;
        
        const move = getBestMove();
        if (move) {
            placeStone(move.row, move.col, 2);
            
            if (checkWin(move.row, move.col, 2)) {
                endGame('PC WINS!');
            } else if (isDraw()) {
                endGame('DRAW');
            } else {
                currentPlayer = 1;
                turnDisplay.textContent = 'YOUR TURN';
            }
        }
    }

    // Heuristic AI
    function getBestMove() {
        let bestScore = -1;
        let moves = [];

        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                if (board[r][c] === 0) {
                    const score = evaluateMove(r, c);
                    if (score > bestScore) {
                        bestScore = score;
                        moves = [{row: r, col: c}];
                    } else if (score === bestScore) {
                        moves.push({row: r, col: c});
                    }
                }
            }
        }

        return moves[Math.floor(Math.random() * moves.length)];
    }

    function evaluateMove(r, c) {
        // Simple scoring: count potential lines
        // 1: Player, 2: PC
        const pcScore = calculatePointScore(r, c, 2);
        const playerThreat = calculatePointScore(r, c, 1);
        
        // Prioritize blocking player's 4-in-a-row or 3-in-a-row
        // Also prioritize completing its own lines
        return Math.max(pcScore, playerThreat * 0.95);
    }

    function calculatePointScore(r, c, player) {
        const directions = [
            [0, 1], [1, 0], [1, 1], [1, -1]
        ];
        let totalScore = 0;

        directions.forEach(([dr, dc]) => {
            let count = 1;
            // Count forward
            for (let i = 1; i < 5; i++) {
                const nr = r + dr * i, nc = c + dc * i;
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) count++;
                else break;
            }
            // Count backward
            for (let i = 1; i < 5; i++) {
                const nr = r - dr * i, nc = c - dc * i;
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) count++;
                else break;
            }
            
            // Weight based on line length
            if (count >= 5) totalScore += 10000;
            else if (count === 4) totalScore += 1000;
            else if (count === 3) totalScore += 100;
            else if (count === 2) totalScore += 10;
        });

        return totalScore;
    }

    function checkWin(r, c, player) {
        const directions = [
            [0, 1], [1, 0], [1, 1], [1, -1]
        ];

        return directions.some(([dr, dc]) => {
            let count = 1;
            // Check forward
            for (let i = 1; i < 5; i++) {
                const nr = r + dr * i, nc = c + dc * i;
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) count++;
                else break;
            }
            // Check backward
            for (let i = 1; i < 5; i++) {
                const nr = r - dr * i, nc = c - dc * i;
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) count++;
                else break;
            }
            return count >= WIN_COUNT;
        });
    }

    function isDraw() {
        return board.every(row => row.every(cell => cell !== 0));
    }

    function endGame(message) {
        gameActive = false;
        winnerText.textContent = message;
        const icon = document.getElementById('result-icon');
        icon.textContent = message.includes('YOU') ? '🏆' : message.includes('PC') ? '💻' : '🤝';
        
        setTimeout(() => {
            switchScreen(gameScreen, resultScreen);
        }, 1000);
    }

    function resetGame() {
        createBoard();
        currentPlayer = 1;
        gameActive = true;
        turnDisplay.textContent = 'YOUR TURN';
    }

    startBtn.addEventListener('click', startGame);
    resetBtn.addEventListener('click', resetGame);
    playAgainBtn.addEventListener('click', () => {
        switchScreen(resultScreen, introScreen);
    });
});
