# Retro Ping Pong Game

## Overview

A classic arcade-style ping pong game built for web browsers with a focus on mobile gameplay. The game features an intelligent AI opponent with adaptive difficulty, retro visual styling reminiscent of early arcade games, and comprehensive touch controls for mobile devices. The project implements a complete game engine with collision detection, physics simulation, and responsive design that works across desktop and mobile platforms.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The application follows a **modular JavaScript architecture** with separate classes handling distinct game responsibilities:

- **Game.js**: Main game engine that orchestrates all game systems, manages game states (menu, playing, paused, gameOver), and handles the core game loop with delta-time based updates
- **AI-Opponent.js**: Intelligent AI system with adaptive difficulty that analyzes ball trajectory and adjusts playing style based on player performance
- **Touch-Controls.js**: Input handling system that provides unified touch and mouse controls, with haptic feedback support for mobile devices

The architecture uses **HTML5 Canvas** for rendering with a responsive design that adapts to different screen sizes. The game implements a **component-based entity system** where game objects (ball, paddles) are managed as separate entities with their own update cycles.

### Visual and Audio Design

The project implements a **retro arcade aesthetic** using:
- Pixel-perfect rendering with HTML5 Canvas 2D context
- Custom CSS with Google Fonts integration (Press Start 2P) for authentic retro typography
- Green-on-black color scheme mimicking classic arcade monitors
- Responsive UI that maintains aspect ratio across devices

### Game Logic Architecture

The core game system uses **delta-time based animation** for consistent gameplay across different devices and frame rates. Key architectural decisions include:

- **Fixed timestep physics**: Ensures consistent ball movement and collision detection
- **State machine pattern**: Manages game states and transitions cleanly
- **Event-driven input system**: Decouples input handling from game logic
- **Adaptive AI system**: Adjusts difficulty dynamically based on player performance metrics

### Mobile Optimization

The architecture prioritizes mobile gameplay through:
- **Touch-first input design**: Primary interface designed for touch interaction with mouse support as fallback
- **Responsive canvas sizing**: Automatically adjusts game area to device screen
- **Performance optimization**: Efficient rendering and update cycles for smooth mobile performance
- **Gesture recognition**: Sophisticated touch controls with visual feedback

## External Dependencies

### Font Services
- **Google Fonts**: Provides "Press Start 2P" font for authentic retro styling via CDN

### Web APIs
- **HTML5 Canvas API**: Core rendering system for 2D graphics and animations
- **Touch Events API**: Mobile touch interaction handling
- **Vibration API**: Haptic feedback for enhanced mobile experience (when available)
- **RequestAnimationFrame API**: Smooth 60fps game loop implementation

### Browser Compatibility
- **Modern ES6+ JavaScript**: Utilizes class syntax and modern JavaScript features
- **Mobile Web App APIs**: PWA-ready with apple-mobile-web-app meta tags for iOS integration
- **Cross-platform CSS**: Responsive design that works on desktop and mobile browsers

The project is designed to be self-contained with minimal external dependencies, focusing on native web technologies for maximum compatibility and performance.