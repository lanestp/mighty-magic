import { Game } from './Game.js';

/**
 * Main entry point for Mighty Magic
 */

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('Starting Mighty Magic...');

    // Create and start the game
    const game = new Game();

    // Expose game to window for debugging
    window.game = game;

    console.log('Game initialized!');
    console.log('Controls:');
    console.log('  WASD / Arrow Keys - Move');
    console.log('  Q/E - Turn left/right');
    console.log('  Space - Wait turn');
});
