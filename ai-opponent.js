/**
 * AI Opponent Module for Ping Pong Game
 * Implements intelligent AI behavior with adjustable difficulty
 */

class AIOpponent {
    constructor(paddle, ball, canvas) {
        this.paddle = paddle;
        this.ball = ball;
        this.canvas = canvas;
        
        // AI Configuration
        this.difficulty = 0.7; // 0.1 = easy, 1.0 = impossible
        this.reactionTime = 100; // milliseconds
        this.predictionAccuracy = 0.8; // how accurately AI predicts ball path
        this.maxSpeed = 8; // maximum paddle movement speed
        this.centerBias = 0.3; // tendency to return to center
        
        // AI State
        this.targetY = this.canvas.height / 2;
        this.lastUpdateTime = 0;
        this.reactionDelay = 0;
        this.predictedY = 0;
        
        // Difficulty adjustment
        this.lastBallSpeed = 5;
        this.consecutiveHits = 0;
        this.adaptiveMode = true;
    }

    update(deltaTime) {
        const currentTime = Date.now();
        
        // Only update AI logic at intervals based on reaction time
        if (currentTime - this.lastUpdateTime < this.reactionTime) {
            this.moveTowardsTarget(deltaTime);
            return;
        }
        
        this.lastUpdateTime = currentTime;
        this.calculateTarget();
        this.adjustDifficulty();
        this.moveTowardsTarget(deltaTime);
    }

    calculateTarget() {
        // Predict where the ball will be when it reaches the paddle
        if (this.ball.velocityX > 0) { // Ball moving towards AI
            this.predictedY = this.predictBallPosition();
            
            // Add some inaccuracy based on difficulty
            const inaccuracy = (1 - this.predictionAccuracy) * 100;
            const randomError = (Math.random() - 0.5) * inaccuracy;
            
            this.targetY = this.predictedY + randomError;
        } else {
            // Ball moving away, return towards center with some bias
            const centerY = this.canvas.height / 2;
            const currentY = this.paddle.y + this.paddle.height / 2;
            
            this.targetY = currentY + (centerY - currentY) * this.centerBias;
        }
        
        // Keep target within bounds
        this.targetY = Math.max(this.paddle.height / 2, 
                               Math.min(this.canvas.height - this.paddle.height / 2, this.targetY));
    }

    predictBallPosition() {
        // Simple physics prediction - where will ball be when it reaches paddle?
        const timeToReachPaddle = (this.paddle.x - this.ball.x) / Math.abs(this.ball.velocityX);
        let predictedY = this.ball.y + this.ball.velocityY * timeToReachPaddle;
        
        // Account for wall bounces
        const ballRadius = this.ball.radius;
        while (predictedY < ballRadius || predictedY > this.canvas.height - ballRadius) {
            if (predictedY < ballRadius) {
                predictedY = ballRadius + (ballRadius - predictedY);
            } else if (predictedY > this.canvas.height - ballRadius) {
                predictedY = (this.canvas.height - ballRadius) - (predictedY - (this.canvas.height - ballRadius));
            }
        }
        
        return predictedY;
    }

    moveTowardsTarget(deltaTime) {
        const paddleCenterY = this.paddle.y + this.paddle.height / 2;
        const distanceToTarget = this.targetY - paddleCenterY;
        
        if (Math.abs(distanceToTarget) < 2) {
            return; // Close enough to target
        }
        
        // Calculate movement speed based on difficulty and distance
        const baseSpeed = this.maxSpeed * this.difficulty;
        const urgencyMultiplier = Math.min(Math.abs(distanceToTarget) / 100, 2);
        const moveSpeed = baseSpeed * urgencyMultiplier;
        
        // Move towards target
        if (distanceToTarget > 0) {
            this.paddle.y += Math.min(moveSpeed * deltaTime / 16, distanceToTarget);
        } else {
            this.paddle.y -= Math.min(moveSpeed * deltaTime / 16, Math.abs(distanceToTarget));
        }
        
        // Keep paddle within bounds
        this.paddle.y = Math.max(0, Math.min(this.canvas.height - this.paddle.height, this.paddle.y));
    }

    adjustDifficulty() {
        if (!this.adaptiveMode) return;
        
        const currentBallSpeed = Math.sqrt(this.ball.velocityX ** 2 + this.ball.velocityY ** 2);
        
        // Increase difficulty as ball speed increases
        if (currentBallSpeed > this.lastBallSpeed) {
            this.difficulty = Math.min(0.95, this.difficulty + 0.02);
            this.reactionTime = Math.max(50, this.reactionTime - 5);
        }
        
        // Track consecutive hits to adjust difficulty
        if (this.ball.velocityX > 0 && this.ball.x > this.paddle.x - 50) {
            const paddleCenterY = this.paddle.y + this.paddle.height / 2;
            const ballY = this.ball.y;
            
            if (Math.abs(paddleCenterY - ballY) < this.paddle.height / 2) {
                this.consecutiveHits++;
                
                // Make AI slightly more challenging after successful hits
                if (this.consecutiveHits > 3) {
                    this.predictionAccuracy = Math.min(0.95, this.predictionAccuracy + 0.02);
                }
            }
        }
        
        this.lastBallSpeed = currentBallSpeed;
    }

    // Add some personality to AI movement
    addPersonalityTweak() {
        // Occasional "mistakes" to make AI more human-like
        if (Math.random() < 0.05) { // 5% chance
            const tweak = (Math.random() - 0.5) * 30;
            this.targetY += tweak;
        }
        
        // Slight delay when ball changes direction rapidly
        if (Math.abs(this.ball.velocityY) > 8) {
            this.reactionDelay = Math.random() * 50;
        }
    }

    // Handle ball collision with AI paddle
    onBallHit() {
        this.consecutiveHits++;
        
        // Add slight unpredictability to return angle
        if (this.adaptiveMode) {
            const randomFactor = (Math.random() - 0.5) * 0.2;
            return randomFactor;
        }
        
        return 0;
    }

    // Reset AI state
    reset() {
        this.targetY = this.canvas.height / 2;
        this.consecutiveHits = 0;
        this.reactionDelay = 0;
        this.predictedY = 0;
        
        // Reset difficulty to initial values
        this.difficulty = 0.7;
        this.reactionTime = 100;
        this.predictionAccuracy = 0.8;
    }

    // Adjust AI difficulty manually
    setDifficulty(level) {
        // level: 1 = easy, 2 = medium, 3 = hard, 4 = expert
        switch(level) {
            case 1: // Easy
                this.difficulty = 0.4;
                this.reactionTime = 200;
                this.predictionAccuracy = 0.6;
                this.maxSpeed = 4;
                break;
            case 2: // Medium
                this.difficulty = 0.7;
                this.reactionTime = 100;
                this.predictionAccuracy = 0.8;
                this.maxSpeed = 6;
                break;
            case 3: // Hard
                this.difficulty = 0.9;
                this.reactionTime = 50;
                this.predictionAccuracy = 0.95;
                this.maxSpeed = 8;
                break;
            case 4: // Expert
                this.difficulty = 0.98;
                this.reactionTime = 25;
                this.predictionAccuracy = 0.99;
                this.maxSpeed = 10;
                break;
        }
    }

    // Enable/disable adaptive difficulty
    setAdaptiveMode(enabled) {
        this.adaptiveMode = enabled;
    }

    // Get current difficulty stats
    getStats() {
        return {
            difficulty: this.difficulty,
            reactionTime: this.reactionTime,
            predictionAccuracy: this.predictionAccuracy,
            consecutiveHits: this.consecutiveHits
        };
    }
}
