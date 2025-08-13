/**
 * Touch Controls Module for Mobile Ping Pong Game
 * Handles all touch interactions and gesture recognition
 */

class TouchControls {
    constructor(canvas, onPaddleMove) {
        this.canvas = canvas;
        this.onPaddleMove = onPaddleMove;
        this.isEnabled = true;
        this.touchStartY = null;
        this.currentTouchY = null;
        this.touchZones = {
            left: document.getElementById('leftTouchZone'),
            right: document.getElementById('rightTouchZone')
        };
        
        this.setupTouchEvents();
        this.setupVisualFeedback();
    }

    setupTouchEvents() {
        // Touch events for the canvas
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });

        // Touch zones for better control
        this.touchZones.left.addEventListener('touchstart', this.handleZoneTouchStart.bind(this, 'left'), { passive: false });
        this.touchZones.left.addEventListener('touchmove', this.handleZoneTouchMove.bind(this, 'left'), { passive: false });
        this.touchZones.left.addEventListener('touchend', this.handleZoneTouchEnd.bind(this, 'left'), { passive: false });

        this.touchZones.right.addEventListener('touchstart', this.handleZoneTouchStart.bind(this, 'right'), { passive: false });
        this.touchZones.right.addEventListener('touchmove', this.handleZoneTouchMove.bind(this, 'right'), { passive: false });
        this.touchZones.right.addEventListener('touchend', this.handleZoneTouchEnd.bind(this, 'right'), { passive: false });

        // Mouse events for desktop testing
        this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
        this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
        this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
    }

    setupVisualFeedback() {
        // Add haptic feedback support if available
        this.hapticFeedback = 'vibrate' in navigator;
    }

    handleTouchStart(event) {
        event.preventDefault();
        if (!this.isEnabled) return;

        const touch = event.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        
        this.touchStartY = touch.clientY - rect.top;
        this.currentTouchY = this.touchStartY;
        
        // Convert to canvas coordinates
        const canvasY = (this.touchStartY / rect.height) * this.canvas.height;
        this.onPaddleMove(canvasY, 'player');

        // Haptic feedback
        if (this.hapticFeedback) {
            navigator.vibrate(10);
        }
    }

    handleTouchMove(event) {
        event.preventDefault();
        if (!this.isEnabled || !this.touchStartY) return;

        const touch = event.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        
        this.currentTouchY = touch.clientY - rect.top;
        
        // Convert to canvas coordinates
        const canvasY = (this.currentTouchY / rect.height) * this.canvas.height;
        this.onPaddleMove(canvasY, 'player');
    }

    handleTouchEnd(event) {
        event.preventDefault();
        this.touchStartY = null;
        this.currentTouchY = null;
    }

    handleZoneTouchStart(zone, event) {
        event.preventDefault();
        if (!this.isEnabled) return;

        this.touchZones[zone].classList.add('active');
        
        const touch = event.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        
        this.touchStartY = touch.clientY - rect.top;
        this.currentTouchY = this.touchStartY;
        
        // Convert to canvas coordinates
        const canvasY = (this.touchStartY / rect.height) * this.canvas.height;
        this.onPaddleMove(canvasY, 'player');

        // Haptic feedback
        if (this.hapticFeedback) {
            navigator.vibrate(15);
        }
    }

    handleZoneTouchMove(zone, event) {
        event.preventDefault();
        if (!this.isEnabled || !this.touchStartY) return;

        const touch = event.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        
        this.currentTouchY = touch.clientY - rect.top;
        
        // Convert to canvas coordinates
        const canvasY = (this.currentTouchY / rect.height) * this.canvas.height;
        this.onPaddleMove(canvasY, 'player');
    }

    handleZoneTouchEnd(zone, event) {
        event.preventDefault();
        this.touchZones[zone].classList.remove('active');
        this.touchStartY = null;
        this.currentTouchY = null;
    }

    // Mouse events for desktop testing
    handleMouseDown(event) {
        if (!this.isEnabled) return;

        const rect = this.canvas.getBoundingClientRect();
        this.touchStartY = event.clientY - rect.top;
        this.currentTouchY = this.touchStartY;
        
        const canvasY = (this.touchStartY / rect.height) * this.canvas.height;
        this.onPaddleMove(canvasY, 'player');
    }

    handleMouseMove(event) {
        if (!this.isEnabled || this.touchStartY === null) return;

        const rect = this.canvas.getBoundingClientRect();
        this.currentTouchY = event.clientY - rect.top;
        
        const canvasY = (this.currentTouchY / rect.height) * this.canvas.height;
        this.onPaddleMove(canvasY, 'player');
    }

    handleMouseUp(event) {
        this.touchStartY = null;
        this.currentTouchY = null;
    }

    enable() {
        this.isEnabled = true;
    }

    disable() {
        this.isEnabled = false;
        this.touchStartY = null;
        this.currentTouchY = null;
        
        // Remove active states
        Object.values(this.touchZones).forEach(zone => {
            zone.classList.remove('active');
        });
    }

    // Gesture recognition methods
    detectSwipe(startY, endY, threshold = 50) {
        const diff = endY - startY;
        
        if (Math.abs(diff) > threshold) {
            return diff > 0 ? 'down' : 'up';
        }
        
        return null;
    }

    // Get normalized touch position (0-1)
    getNormalizedTouchY() {
        if (this.currentTouchY === null) return null;
        
        const rect = this.canvas.getBoundingClientRect();
        return this.currentTouchY / rect.height;
    }

    // Handle orientation change
    handleOrientationChange() {
        // Reset touch state on orientation change
        this.disable();
        
        setTimeout(() => {
            this.enable();
        }, 500);
    }

    // Cleanup method
    destroy() {
        this.disable();
        
        // Remove all event listeners
        this.canvas.removeEventListener('touchstart', this.handleTouchStart.bind(this));
        this.canvas.removeEventListener('touchmove', this.handleTouchMove.bind(this));
        this.canvas.removeEventListener('touchend', this.handleTouchEnd.bind(this));
        
        this.canvas.removeEventListener('mousedown', this.handleMouseDown.bind(this));
        this.canvas.removeEventListener('mousemove', this.handleMouseMove.bind(this));
        this.canvas.removeEventListener('mouseup', this.handleMouseUp.bind(this));
    }
}

// Handle orientation changes globally
window.addEventListener('orientationchange', () => {
    if (window.touchControls) {
        window.touchControls.handleOrientationChange();
    }
});

// Prevent default touch behaviors
document.addEventListener('touchstart', (e) => {
    if (e.target.tagName === 'CANVAS' || e.target.classList.contains('touch-zone')) {
        e.preventDefault();
    }
}, { passive: false });

document.addEventListener('touchmove', (e) => {
    if (e.target.tagName === 'CANVAS' || e.target.classList.contains('touch-zone')) {
        e.preventDefault();
    }
}, { passive: false });
