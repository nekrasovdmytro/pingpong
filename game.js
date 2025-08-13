/**
 * Retro Ping Pong Game - Main Game Logic
 * Classic arcade-style ping pong optimized for mobile devices
 */

class PingPongGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameState = 'menu'; // menu, playing, paused, gameOver
        
        // Game objects
        this.ball = null;
        this.playerPaddle = null;
        this.aiPaddle = null;
        this.ai = null;
        this.touchControls = null;
        
        // Game settings
        this.soundEnabled = true;
        this.gameSpeed = 1;
        this.maxSpeed = 15;
        this.scoreToWin = 11;
        
        // Score and stats
        this.playerScore = 0;
        this.aiScore = 0;
        this.rallyCount = 0;
        this.gameStartTime = 0;
        
        // Animation and timing
        this.lastFrameTime = 0;
        this.deltaTime = 0;
        this.fps = 60;
        this.frameCount = 0;
        
        // Initialize game
        this.initializeGame();
        this.setupEventListeners();
        this.startGameLoop();
    }

    initializeGame() {
        this.setupCanvas();
        this.createGameObjects();
        this.initializeControls();
        this.showMenu();
    }

    setupCanvas() {
        // Make canvas responsive
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.resizeCanvas(), 500);
        });
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        const containerRect = container.getBoundingClientRect();
        
        // Maintain 4:3 aspect ratio
        const aspectRatio = 4 / 3;
        let canvasWidth = containerRect.width * 0.95;
        let canvasHeight = canvasWidth / aspectRatio;
        
        if (canvasHeight > containerRect.height * 0.8) {
            canvasHeight = containerRect.height * 0.8;
            canvasWidth = canvasHeight * aspectRatio;
        }
        
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        this.canvas.style.width = canvasWidth + 'px';
        this.canvas.style.height = canvasHeight + 'px';
        
        // Recreate game objects with new dimensions
        if (this.ball) {
            this.createGameObjects();
        }
    }

    createGameObjects() {
        const paddleWidth = this.canvas.width * 0.02;
        const paddleHeight = this.canvas.height * 0.15;
        const ballSize = this.canvas.width * 0.015;
        
        // Create ball
        this.ball = {
            x: this.canvas.width / 2,
            y: this.canvas.height / 2,
            radius: ballSize,
            velocityX: 5,
            velocityY: 3,
            speed: 5,
            trail: []
        };
        
        // Create player paddle (left)
        this.playerPaddle = {
            x: paddleWidth,
            y: this.canvas.height / 2 - paddleHeight / 2,
            width: paddleWidth,
            height: paddleHeight,
            speed: 8
        };
        
        // Create AI paddle (right)
        this.aiPaddle = {
            x: this.canvas.width - paddleWidth * 2,
            y: this.canvas.height / 2 - paddleHeight / 2,
            width: paddleWidth,
            height: paddleHeight,
            speed: 6
        };
        
        // Create AI opponent
        this.ai = new AIOpponent(this.aiPaddle, this.ball, this.canvas);
    }

    initializeControls() {
        // Initialize touch controls
        if (this.touchControls) {
            this.touchControls.destroy();
        }
        
        this.touchControls = new TouchControls(this.canvas, (y, player) => {
            this.movePaddle(y, player);
        });
        
        // Store globally for orientation change handling
        window.touchControls = this.touchControls;
    }

    setupEventListeners() {
        // Game control buttons
        document.getElementById('playButton').addEventListener('click', () => this.startGame());
        document.getElementById('resetButton').addEventListener('click', () => this.resetGame());
        document.getElementById('pauseButton').addEventListener('click', () => this.togglePause());
        document.getElementById('soundButton').addEventListener('click', () => this.toggleSound());
        
        // Overlay click to resume
        document.getElementById('gameOverlay').addEventListener('click', (e) => {
            if (e.target.id === 'gameOverlay') {
                this.resumeGame();
            }
        });
        
        // Keyboard controls for testing
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
    }

    startGame() {
        this.gameState = 'playing';
        this.gameStartTime = Date.now();
        this.hideOverlay();
        this.touchControls.enable();
        this.resetBall();
    }

    pauseGame() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            this.showOverlay('PAUSED', 'Touch to continue');
            this.touchControls.disable();
        }
    }

    resumeGame() {
        if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.hideOverlay();
            this.touchControls.enable();
        }
    }

    togglePause() {
        if (this.gameState === 'playing') {
            this.pauseGame();
        } else if (this.gameState === 'paused') {
            this.resumeGame();
        }
    }

    resetGame() {
        this.gameState = 'menu';
        this.playerScore = 0;
        this.aiScore = 0;
        this.rallyCount = 0;
        this.gameSpeed = 1;
        this.updateScore();
        this.updateSpeedIndicator();
        this.ai.reset();
        this.showMenu();
        this.resetBall();
    }

    resetBall() {
        this.ball.x = this.canvas.width / 2;
        this.ball.y = this.canvas.height / 2;
        
        // Random direction
        const direction = Math.random() > 0.5 ? 1 : -1;
        const angle = (Math.random() - 0.5) * Math.PI / 3; // ±60 degrees
        
        this.ball.velocityX = Math.cos(angle) * this.ball.speed * direction;
        this.ball.velocityY = Math.sin(angle) * this.ball.speed;
        this.ball.trail = [];
        
        this.rallyCount = 0;
    }

    movePaddle(y, player) {
        if (player === 'player') {
            // Convert screen Y to paddle Y (centered on touch point)
            const paddleY = y - this.playerPaddle.height / 2;
            
            // Keep paddle within bounds
            this.playerPaddle.y = Math.max(0, Math.min(
                this.canvas.height - this.playerPaddle.height,
                paddleY
            ));
        }
    }

    update(deltaTime) {
        if (this.gameState !== 'playing') return;
        
        this.updateBall(deltaTime);
        this.updateAI(deltaTime);
        this.updateGameSpeed();
        this.checkCollisions();
        this.checkWinCondition();
    }

    updateBall(deltaTime) {
        // Add to trail
        this.ball.trail.push({ x: this.ball.x, y: this.ball.y });
        if (this.ball.trail.length > 10) {
            this.ball.trail.shift();
        }
        
        // Update position
        this.ball.x += this.ball.velocityX * deltaTime / 16;
        this.ball.y += this.ball.velocityY * deltaTime / 16;
        
        // Wall collisions (top and bottom)
        if (this.ball.y - this.ball.radius <= 0 || this.ball.y + this.ball.radius >= this.canvas.height) {
            this.ball.velocityY = -this.ball.velocityY;
            this.ball.y = this.ball.y - this.ball.radius <= 0 ? 
                this.ball.radius : this.canvas.height - this.ball.radius;
            this.playSound('wall');
        }
        
        // Score detection
        if (this.ball.x < 0) {
            this.aiScore++;
            this.updateScore();
            this.resetBall();
            this.playSound('score');
            this.flashScore('ai');
        } else if (this.ball.x > this.canvas.width) {
            this.playerScore++;
            this.updateScore();
            this.resetBall();
            this.playSound('score');
            this.flashScore('player');
        }
    }

    updateAI(deltaTime) {
        this.ai.update(deltaTime);
    }

    updateGameSpeed() {
        // Increase speed based on rally count
        const speedIncrease = Math.floor(this.rallyCount / 5) * 0.1;
        this.gameSpeed = Math.min(this.maxSpeed, 1 + speedIncrease);
        this.updateSpeedIndicator();
    }

    checkCollisions() {
        // Player paddle collision
        if (this.ball.velocityX < 0 && 
            this.ball.x - this.ball.radius <= this.playerPaddle.x + this.playerPaddle.width &&
            this.ball.y >= this.playerPaddle.y &&
            this.ball.y <= this.playerPaddle.y + this.playerPaddle.height) {
            
            this.handlePaddleCollision(this.playerPaddle, 'player');
        }
        
        // AI paddle collision
        if (this.ball.velocityX > 0 && 
            this.ball.x + this.ball.radius >= this.aiPaddle.x &&
            this.ball.y >= this.aiPaddle.y &&
            this.ball.y <= this.aiPaddle.y + this.aiPaddle.height) {
            
            this.handlePaddleCollision(this.aiPaddle, 'ai');
        }
    }

    handlePaddleCollision(paddle, player) {
        // Calculate hit position on paddle (0 = top, 1 = bottom)
        const hitPos = (this.ball.y - paddle.y) / paddle.height;
        
        // Reverse X direction
        this.ball.velocityX = -this.ball.velocityX;
        
        // Adjust Y velocity based on hit position
        const maxAngle = Math.PI / 3; // 60 degrees
        const angle = (hitPos - 0.5) * maxAngle;
        
        const speed = Math.sqrt(this.ball.velocityX ** 2 + this.ball.velocityY ** 2);
        this.ball.velocityX = Math.cos(angle) * speed * (this.ball.velocityX > 0 ? 1 : -1);
        this.ball.velocityY = Math.sin(angle) * speed;
        
        // Increase speed slightly
        this.ball.velocityX *= 1.05 * this.gameSpeed;
        this.ball.velocityY *= 1.05 * this.gameSpeed;
        
        // Apply AI modification if needed
        if (player === 'ai') {
            const aiModifier = this.ai.onBallHit();
            this.ball.velocityY += aiModifier;
        }
        
        // Move ball outside paddle to prevent sticking
        if (player === 'player') {
            this.ball.x = paddle.x + paddle.width + this.ball.radius;
        } else {
            this.ball.x = paddle.x - this.ball.radius;
        }
        
        this.rallyCount++;
        this.playSound('paddle');
        this.addPaddleHitEffect(paddle);
    }

    checkWinCondition() {
        if (this.playerScore >= this.scoreToWin) {
            this.endGame('YOU WIN!');
        } else if (this.aiScore >= this.scoreToWin) {
            this.endGame('AI WINS!');
        }
    }

    endGame(message) {
        this.gameState = 'gameOver';
        this.showOverlay('GAME OVER', message);
        this.touchControls.disable();
        this.playSound('gameOver');
    }

    render() {
        // Clear canvas with retro effect
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw center line
        this.drawCenterLine();
        
        // Draw game objects
        this.drawBall();
        this.drawPaddle(this.playerPaddle);
        this.drawPaddle(this.aiPaddle);
        
        // Draw effects
        this.drawEffects();
    }

    drawCenterLine() {
        this.ctx.strokeStyle = '#00ff00';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([10, 10]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width / 2, 0);
        this.ctx.lineTo(this.canvas.width / 2, this.canvas.height);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    drawBall() {
        // Draw ball trail
        this.ctx.strokeStyle = 'rgba(0, 255, 0, 0.3)';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        
        for (let i = 0; i < this.ball.trail.length - 1; i++) {
            const opacity = i / this.ball.trail.length * 0.3;
            this.ctx.globalAlpha = opacity;
            
            if (i === 0) {
                this.ctx.moveTo(this.ball.trail[i].x, this.ball.trail[i].y);
            } else {
                this.ctx.lineTo(this.ball.trail[i].x, this.ball.trail[i].y);
            }
        }
        
        this.ctx.stroke();
        this.ctx.globalAlpha = 1;
        
        // Draw ball
        this.ctx.fillStyle = '#ffffff';
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
    }

    drawPaddle(paddle) {
        this.ctx.fillStyle = '#00ff00';
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = '#00ff00';
        this.ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
        this.ctx.shadowBlur = 0;
    }

    drawEffects() {
        // Add any particle effects or animations here
    }

    // UI Methods
    showMenu() {
        this.showOverlay('PONG', 'Touch PLAY to start');
    }

    showOverlay(title, message) {
        const overlay = document.getElementById('gameOverlay');
        const titleElement = document.getElementById('overlayTitle');
        const messageElement = document.getElementById('overlayMessage');
        
        titleElement.textContent = title;
        messageElement.textContent = message;
        overlay.classList.remove('hidden');
    }

    hideOverlay() {
        document.getElementById('gameOverlay').classList.add('hidden');
    }

    updateScore() {
        document.getElementById('playerScore').textContent = this.playerScore;
        document.getElementById('aiScore').textContent = this.aiScore;
    }

    updateSpeedIndicator() {
        const speedFill = document.getElementById('speedFill');
        const speedPercent = Math.min(100, (this.gameSpeed - 1) * 10);
        speedFill.style.width = speedPercent + '%';
    }

    flashScore(player) {
        const scoreElement = player === 'player' ? 
            document.getElementById('playerScore') : 
            document.getElementById('aiScore');
        
        scoreElement.classList.add('score-flash');
        setTimeout(() => {
            scoreElement.classList.remove('score-flash');
        }, 500);
    }

    addPaddleHitEffect(paddle) {
        // Visual feedback for paddle hits
        const paddleElement = paddle === this.playerPaddle ? 'player' : 'ai';
        // Add animation class if needed
    }

    // Sound effects
    playSound(type) {
        if (!this.soundEnabled) return;
        
        // Create simple beep sounds using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        let frequency, duration;
        
        switch(type) {
            case 'paddle':
                frequency = 440;
                duration = 0.1;
                break;
            case 'wall':
                frequency = 220;
                duration = 0.1;
                break;
            case 'score':
                frequency = 660;
                duration = 0.3;
                break;
            case 'gameOver':
                frequency = 330;
                duration = 0.5;
                break;
            default:
                frequency = 440;
                duration = 0.1;
        }
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'square';
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        const soundButton = document.getElementById('soundButton');
        soundButton.textContent = this.soundEnabled ? '🔊' : '🔇';
    }

    // Keyboard controls for testing
    handleKeydown(event) {
        if (this.gameState !== 'playing') return;
        
        switch(event.key) {
            case 'ArrowUp':
                this.playerPaddle.y = Math.max(0, this.playerPaddle.y - 20);
                break;
            case 'ArrowDown':
                this.playerPaddle.y = Math.min(
                    this.canvas.height - this.playerPaddle.height,
                    this.playerPaddle.y + 20
                );
                break;
            case ' ':
                this.togglePause();
                break;
        }
    }

    // Game loop
    startGameLoop() {
        const gameLoop = (currentTime) => {
            this.deltaTime = currentTime - this.lastFrameTime;
            this.lastFrameTime = currentTime;
            
            this.update(this.deltaTime);
            this.render();
            
            this.frameCount++;
            requestAnimationFrame(gameLoop);
        };
        
        requestAnimationFrame(gameLoop);
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PingPongGame();
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden && window.game && window.game.gameState === 'playing') {
        window.game.pauseGame();
    }
});
