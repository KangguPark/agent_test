class OthelloGame {
    constructor() {
        this.board = Array(8).fill().map(() => Array(8).fill(0));
        this.currentPlayer = 1; // 1 = black, 2 = white
        this.gameOver = false;
        this.showHints = true;
        
        this.initializeBoard();
        this.createBoardUI();
        this.bindEvents();
        this.updateUI();
    }

    initializeBoard() {
        // 초기 4개 돌 배치 (오셀로 규칙)
        this.board[3][3] = 2; // white
        this.board[3][4] = 1; // black
        this.board[4][3] = 1; // black
        this.board[4][4] = 2; // white
    }

    createBoardUI() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.addEventListener('click', () => this.makeMove(row, col));
                gameBoard.appendChild(cell);
            }
        }
    }

    bindEvents() {
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restart();
        });

        document.getElementById('hint-btn').addEventListener('click', () => {
            this.toggleHints();
        });
    }

    makeMove(row, col) {
        if (this.gameOver || this.board[row][col] !== 0) {
            return;
        }

        const flippedPieces = this.getFlippedPieces(row, col, this.currentPlayer);
        if (flippedPieces.length === 0) {
            return; // 유효하지 않은 수
        }

        // 돌 배치
        this.board[row][col] = this.currentPlayer;
        
        // 상대 돌들을 뒤집기 (애니메이션 포함)
        this.flipPieces(flippedPieces);

        // 턴 변경
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;

        // 다음 플레이어가 둘 수 있는 수가 있는지 확인
        if (!this.hasValidMoves(this.currentPlayer)) {
            // 상대방도 둘 수 없으면 게임 종료
            if (!this.hasValidMoves(this.currentPlayer === 1 ? 2 : 1)) {
                this.endGame();
            } else {
                // 현재 플레이어만 둘 수 없으면 턴 다시 넘기기
                this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
                this.showMessage(`${this.currentPlayer === 1 ? '흑돌' : '백돌'}이 둘 수 없어서 턴을 넘깁니다.`);
            }
        }

        this.updateUI();
    }

    getFlippedPieces(row, col, player) {
        if (this.board[row][col] !== 0) {
            return [];
        }

        const flippedPieces = [];
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        for (const [dRow, dCol] of directions) {
            const piecesToFlip = [];
            let newRow = row + dRow;
            let newCol = col + dCol;

            // 방향으로 계속 탐색
            while (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                const cellValue = this.board[newRow][newCol];
                
                if (cellValue === 0) {
                    // 빈 칸이면 이 방향은 유효하지 않음
                    break;
                }
                
                if (cellValue === player) {
                    // 같은 색 돌을 만나면 이 방향의 모든 돌을 뒤집을 수 있음
                    flippedPieces.push(...piecesToFlip);
                    break;
                }
                
                // 상대방 돌이면 뒤집을 후보에 추가
                piecesToFlip.push([newRow, newCol]);
                newRow += dRow;
                newCol += dCol;
            }
        }

        return flippedPieces;
    }

    flipPieces(flippedPieces) {
        flippedPieces.forEach(([row, col], index) => {
            setTimeout(() => {
                this.board[row][col] = this.currentPlayer;
                const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                const piece = cell.querySelector('.piece');
                if (piece) {
                    piece.classList.add('flipping');
                    setTimeout(() => {
                        piece.classList.remove('flipping');
                        this.updateCell(row, col);
                    }, 300);
                }
            }, index * 100);
        });
    }

    hasValidMoves(player) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.getFlippedPieces(row, col, player).length > 0) {
                    return true;
                }
            }
        }
        return false;
    }

    getValidMoves(player) {
        const validMoves = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.getFlippedPieces(row, col, player).length > 0) {
                    validMoves.push([row, col]);
                }
            }
        }
        return validMoves;
    }

    updateUI() {
        // 보드 업데이트
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                this.updateCell(row, col);
            }
        }

        // 유효한 수 강조 표시
        this.highlightValidMoves();

        // 점수 업데이트
        this.updateScores();

        // 현재 턴 표시
        this.updateCurrentTurn();
    }

    updateCell(row, col) {
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        const existingPiece = cell.querySelector('.piece');
        
        if (existingPiece) {
            existingPiece.remove();
        }

        if (this.board[row][col] !== 0) {
            const piece = document.createElement('div');
            piece.className = `piece ${this.board[row][col] === 1 ? 'black' : 'white'}`;
            cell.appendChild(piece);
        }
    }

    highlightValidMoves() {
        // 모든 셀에서 하이라이트 제거
        document.querySelectorAll('.cell').forEach(cell => {
            cell.classList.remove('valid-move');
        });

        if (this.showHints && !this.gameOver) {
            const validMoves = this.getValidMoves(this.currentPlayer);
            validMoves.forEach(([row, col]) => {
                const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                cell.classList.add('valid-move');
            });
        }
    }

    updateScores() {
        let blackCount = 0;
        let whiteCount = 0;

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.board[row][col] === 1) blackCount++;
                else if (this.board[row][col] === 2) whiteCount++;
            }
        }

        document.getElementById('black-score').textContent = blackCount;
        document.getElementById('white-score').textContent = whiteCount;
    }

    updateCurrentTurn() {
        const turnElement = document.getElementById('current-turn');
        if (!this.gameOver) {
            turnElement.textContent = `현재 턴: ${this.currentPlayer === 1 ? '흑돌' : '백돌'}`;
        }
    }

    endGame() {
        this.gameOver = true;
        const blackScore = parseInt(document.getElementById('black-score').textContent);
        const whiteScore = parseInt(document.getElementById('white-score').textContent);
        
        const statusElement = document.getElementById('game-status');
        
        if (blackScore > whiteScore) {
            statusElement.textContent = `🎉 흑돌 승리! (${blackScore} vs ${whiteScore})`;
            statusElement.className = 'game-status winner';
        } else if (whiteScore > blackScore) {
            statusElement.textContent = `🎉 백돌 승리! (${whiteScore} vs ${blackScore})`;
            statusElement.className = 'game-status winner';
        } else {
            statusElement.textContent = `🤝 무승부! (${blackScore} vs ${whiteScore})`;
            statusElement.className = 'game-status tie';
        }

        document.getElementById('current-turn').textContent = '게임 종료';
        this.highlightValidMoves(); // 힌트 제거
    }

    showMessage(message) {
        const statusElement = document.getElementById('game-status');
        statusElement.textContent = message;
        statusElement.className = 'game-status';
        
        setTimeout(() => {
            if (!this.gameOver) {
                statusElement.textContent = '';
            }
        }, 3000);
    }

    toggleHints() {
        this.showHints = !this.showHints;
        const hintBtn = document.getElementById('hint-btn');
        hintBtn.textContent = this.showHints ? '힌트 끄기' : '힌트 켜기';
        this.highlightValidMoves();
    }

    restart() {
        this.board = Array(8).fill().map(() => Array(8).fill(0));
        this.currentPlayer = 1;
        this.gameOver = false;
        
        this.initializeBoard();
        this.updateUI();
        
        document.getElementById('game-status').textContent = '';
        document.getElementById('game-status').className = 'game-status';
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    new OthelloGame();
});