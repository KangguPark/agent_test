class OthelloGame {
    constructor() {
        this.board = Array(8).fill(null).map(() => Array(8).fill(null));
        this.currentPlayer = 'black'; // 흑돌이 먼저 시작
        this.gameOver = false;
        this.showingHints = false;
        
        this.initializeBoard();
        this.createBoardElements();
        this.attachEventListeners();
        this.updateDisplay();
    }

    initializeBoard() {
        // 초기 4개 돌 배치 (중앙)
        this.board[3][3] = 'white';
        this.board[3][4] = 'black';
        this.board[4][3] = 'black';
        this.board[4][4] = 'white';
    }

    createBoardElements() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                cell.addEventListener('click', (e) => this.handleCellClick(e));
                
                gameBoard.appendChild(cell);
            }
        }
    }

    attachEventListeners() {
        document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('hint-btn').addEventListener('click', () => this.toggleHints());
    }

    handleCellClick(event) {
        if (this.gameOver) return;

        const row = parseInt(event.target.dataset.row);
        const col = parseInt(event.target.dataset.col);

        if (this.isValidMove(row, col)) {
            this.makeMove(row, col);
        }
    }

    isValidMove(row, col) {
        // 이미 돌이 있는 경우
        if (this.board[row][col] !== null) return false;

        // 8방향 체크
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        for (let [dx, dy] of directions) {
            if (this.canFlipInDirection(row, col, dx, dy)) {
                return true;
            }
        }

        return false;
    }

    canFlipInDirection(row, col, dx, dy) {
        const opponent = this.currentPlayer === 'black' ? 'white' : 'black';
        let x = row + dx;
        let y = col + dy;
        let foundOpponent = false;

        while (x >= 0 && x < 8 && y >= 0 && y < 8) {
            if (this.board[x][y] === null) {
                return false;
            }
            
            if (this.board[x][y] === opponent) {
                foundOpponent = true;
            } else if (this.board[x][y] === this.currentPlayer) {
                return foundOpponent;
            }

            x += dx;
            y += dy;
        }

        return false;
    }

    makeMove(row, col) {
        // 돌 놓기
        this.board[row][col] = this.currentPlayer;

        // 돌 뒤집기
        this.flipPieces(row, col);

        // 화면 업데이트
        this.updateDisplay();

        // 턴 변경
        this.switchPlayer();

        // 게임 종료 체크
        this.checkGameEnd();
    }

    flipPieces(row, col) {
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        const piecesToFlip = [];

        for (let [dx, dy] of directions) {
            const flippable = this.getPiecesToFlipInDirection(row, col, dx, dy);
            piecesToFlip.push(...flippable);
        }

        // 애니메이션과 함께 돌 뒤집기
        piecesToFlip.forEach(([r, c], index) => {
            setTimeout(() => {
                this.board[r][c] = this.currentPlayer;
                this.updateCellDisplay(r, c, true);
            }, index * 100);
        });
    }

    getPiecesToFlipInDirection(row, col, dx, dy) {
        const opponent = this.currentPlayer === 'black' ? 'white' : 'black';
        const toFlip = [];
        let x = row + dx;
        let y = col + dy;

        while (x >= 0 && x < 8 && y >= 0 && y < 8) {
            if (this.board[x][y] === null) {
                return [];
            }
            
            if (this.board[x][y] === opponent) {
                toFlip.push([x, y]);
            } else if (this.board[x][y] === this.currentPlayer) {
                return toFlip;
            }

            x += dx;
            y += dy;
        }

        return [];
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'black' ? 'white' : 'black';
        
        // 현재 플레이어가 둘 수 있는 곳이 없으면 다시 상대방 턴
        if (!this.hasValidMoves(this.currentPlayer)) {
            this.currentPlayer = this.currentPlayer === 'black' ? 'white' : 'black';
            
            // 양쪽 모두 둘 수 없으면 게임 종료
            if (!this.hasValidMoves(this.currentPlayer)) {
                this.gameOver = true;
            }
        }
    }

    hasValidMoves(player) {
        const originalPlayer = this.currentPlayer;
        this.currentPlayer = player;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.isValidMove(row, col)) {
                    this.currentPlayer = originalPlayer;
                    return true;
                }
            }
        }
        
        this.currentPlayer = originalPlayer;
        return false;
    }

    updateDisplay() {
        // 보드 업데이트
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                this.updateCellDisplay(row, col);
            }
        }

        // 점수 업데이트
        this.updateScore();

        // 턴 표시 업데이트
        this.updateTurnDisplay();

        // 유효한 수 표시
        if (this.showingHints) {
            this.highlightValidMoves();
        }
    }

    updateCellDisplay(row, col, animate = false) {
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        cell.innerHTML = '';
        cell.classList.remove('valid-move');

        if (this.board[row][col]) {
            const piece = document.createElement('div');
            piece.className = `piece ${this.board[row][col]}`;
            if (animate) {
                piece.classList.add('flip');
            }
            cell.appendChild(piece);
        }
    }

    updateScore() {
        let blackCount = 0;
        let whiteCount = 0;

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.board[row][col] === 'black') blackCount++;
                if (this.board[row][col] === 'white') whiteCount++;
            }
        }

        document.getElementById('black-score').textContent = blackCount;
        document.getElementById('white-score').textContent = whiteCount;
    }

    updateTurnDisplay() {
        const turnElement = document.getElementById('current-turn');
        if (this.gameOver) {
            const winner = this.getWinner();
            if (winner === 'tie') {
                turnElement.textContent = '무승부!';
            } else {
                turnElement.textContent = `${winner === 'black' ? '흑돌' : '백돌'} 승리!`;
            }
        } else {
            turnElement.textContent = `${this.currentPlayer === 'black' ? '흑돌' : '백돌'} 차례`;
        }
    }

    highlightValidMoves() {
        // 모든 하이라이트 제거
        document.querySelectorAll('.cell').forEach(cell => {
            cell.classList.remove('valid-move');
        });

        if (this.gameOver) return;

        // 유효한 수 하이라이트
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.isValidMove(row, col)) {
                    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                    cell.classList.add('valid-move');
                }
            }
        }
    }

    toggleHints() {
        this.showingHints = !this.showingHints;
        const hintBtn = document.getElementById('hint-btn');
        
        if (this.showingHints) {
            hintBtn.textContent = '힌트 끄기';
            this.highlightValidMoves();
        } else {
            hintBtn.textContent = '힌트 보기';
            document.querySelectorAll('.cell').forEach(cell => {
                cell.classList.remove('valid-move');
            });
        }
    }

    checkGameEnd() {
        if (this.gameOver) {
            this.showGameEndMessage();
        }
    }

    getWinner() {
        let blackCount = 0;
        let whiteCount = 0;

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.board[row][col] === 'black') blackCount++;
                if (this.board[row][col] === 'white') whiteCount++;
            }
        }

        if (blackCount > whiteCount) return 'black';
        if (whiteCount > blackCount) return 'white';
        return 'tie';
    }

    showGameEndMessage() {
        const messageElement = document.getElementById('game-message');
        const winner = this.getWinner();
        
        if (winner === 'tie') {
            messageElement.textContent = '게임 종료! 무승부입니다!';
            messageElement.className = 'message tie';
        } else {
            const winnerText = winner === 'black' ? '흑돌' : '백돌';
            messageElement.textContent = `게임 종료! ${winnerText}이 승리했습니다!`;
            messageElement.className = 'message winner';
        }
    }

    restartGame() {
        // 게임 상태 초기화
        this.board = Array(8).fill(null).map(() => Array(8).fill(null));
        this.currentPlayer = 'black';
        this.gameOver = false;
        this.showingHints = false;

        // 보드 초기화
        this.initializeBoard();

        // 화면 초기화
        document.getElementById('game-message').textContent = '';
        document.getElementById('game-message').className = 'message';
        document.getElementById('hint-btn').textContent = '힌트 보기';

        // 화면 업데이트
        this.updateDisplay();
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    new OthelloGame();
});