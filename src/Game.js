import * as THREE from 'three';
import { WorldGenerator } from './WorldGenerator.js';
import { TerrainRenderer } from './TerrainRenderer.js';
import { PlayerController } from './PlayerController.js';

/**
 * Main Game class - Coordinates all game systems
 */
export class Game {
    constructor() {
        this.seed = 12345; // Default seed
        this.isRunning = false;

        // Initialize Three.js
        this.initRenderer();
        this.initScene();
        this.initCamera();
        this.initLighting();

        // Initialize game systems
        this.worldGenerator = new WorldGenerator(this.seed);
        this.terrainRenderer = new TerrainRenderer(this.scene, this.worldGenerator);
        this.playerController = new PlayerController(this.camera, this.terrainRenderer);

        // Generate initial terrain
        this.terrainRenderer.updateTerrain(0, 0, 3);

        // Update UI
        this.updateUI();

        // Setup window resize handler
        window.addEventListener('resize', () => this.onWindowResize());

        // Start game loop
        this.lastTime = performance.now() / 1000;
        this.start();
    }

    /**
     * Initialize WebGL renderer
     */
    initRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.body.appendChild(this.renderer.domElement);
    }

    /**
     * Initialize scene
     */
    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb); // Sky blue
        this.scene.fog = new THREE.Fog(0x87ceeb, 10, 100); // Distance fog
    }

    /**
     * Initialize camera
     */
    initCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 2, 0);
    }

    /**
     * Initialize lighting
     */
    initLighting() {
        // Ambient light for overall illumination
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        // Directional light (sun)
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(50, 100, 30);
        dirLight.castShadow = true;

        // Shadow settings
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        dirLight.shadow.camera.near = 0.5;
        dirLight.shadow.camera.far = 500;
        dirLight.shadow.camera.left = -50;
        dirLight.shadow.camera.right = 50;
        dirLight.shadow.camera.top = 50;
        dirLight.shadow.camera.bottom = -50;

        this.scene.add(dirLight);

        // Helper to visualize directional light (optional)
        // const helper = new THREE.DirectionalLightHelper(dirLight, 5);
        // this.scene.add(helper);
    }

    /**
     * Handle window resize
     */
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    /**
     * Update UI overlay
     */
    updateUI() {
        const pos = this.playerController.getPosition();
        const posElement = document.getElementById('position');
        if (posElement) {
            posElement.textContent = `Position: (${pos.x}, ${pos.z}) - Facing: ${this.playerController.getFacingString()}`;
        }

        const seedElement = document.getElementById('seed');
        if (seedElement) {
            seedElement.textContent = `Seed: ${this.seed}`;
        }
    }

    /**
     * Update game state
     */
    update(deltaTime) {
        // Update player controller
        this.playerController.update(deltaTime);

        // Update terrain based on player position
        const pos = this.playerController.getPosition();
        const worldX = pos.x * this.worldGenerator.tileSize;
        const worldZ = pos.z * this.worldGenerator.tileSize;
        this.terrainRenderer.updateTerrain(worldX, worldZ, 3);

        // Update UI
        this.updateUI();
    }

    /**
     * Render the scene
     */
    render() {
        this.renderer.render(this.scene, this.camera);
    }

    /**
     * Main game loop
     */
    gameLoop() {
        if (!this.isRunning) return;

        const currentTime = performance.now() / 1000;
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.render();

        requestAnimationFrame(() => this.gameLoop());
    }

    /**
     * Start the game
     */
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastTime = performance.now() / 1000;
        this.gameLoop();
    }

    /**
     * Stop the game
     */
    stop() {
        this.isRunning = false;
    }
}
