import * as THREE from 'three';

/**
 * PlayerController - First-person camera with turn-based movement
 * Player moves on a tile grid, one tile at a time
 */
export class PlayerController {
    constructor(camera, terrainRenderer) {
        this.camera = camera;
        this.terrainRenderer = terrainRenderer;

        // Player position on tile grid
        this.tileX = 0;
        this.tileZ = 0;

        // Player facing direction (in 90-degree increments)
        // 0 = North (+Z), 1 = East (+X), 2 = South (-Z), 3 = West (-X)
        this.facing = 0;

        // Camera settings
        this.eyeHeight = 1.6; // Height above ground
        this.turnSpeed = Math.PI / 2; // 90 degrees per turn

        // Movement animation
        this.isMoving = false;
        this.moveStartTime = 0;
        this.moveDuration = 0.3; // seconds
        this.moveStartPos = new THREE.Vector3();
        this.moveEndPos = new THREE.Vector3();
        this.moveStartRotation = 0;
        this.moveEndRotation = 0;

        // Input tracking
        this.keys = {};
        this.setupInput();

        // Initialize camera position
        this.updateCameraPosition();
    }

    /**
     * Setup keyboard input
     */
    setupInput() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;

            // Process turn-based actions
            if (!this.isMoving) {
                this.handleInput(e.key.toLowerCase());
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    }

    /**
     * Handle turn-based input
     */
    handleInput(key) {
        switch (key) {
            case 'w':
            case 'arrowup':
                this.moveForward();
                break;
            case 's':
            case 'arrowdown':
                this.moveBackward();
                break;
            case 'a':
            case 'arrowleft':
                this.strafeLeft();
                break;
            case 'd':
            case 'arrowright':
                this.strafeRight();
                break;
            case 'q':
                this.turnLeft();
                break;
            case 'e':
                this.turnRight();
                break;
            case ' ':
                this.wait();
                break;
        }
    }

    /**
     * Get direction vector based on facing
     */
    getDirectionVector() {
        switch (this.facing) {
            case 0: return { x: 0, z: 1 };   // North
            case 1: return { x: 1, z: 0 };   // East
            case 2: return { x: 0, z: -1 };  // South
            case 3: return { x: -1, z: 0 };  // West
            default: return { x: 0, z: 0 };
        }
    }

    /**
     * Movement actions
     */
    moveForward() {
        const dir = this.getDirectionVector();
        this.moveTo(this.tileX + dir.x, this.tileZ + dir.z);
    }

    moveBackward() {
        const dir = this.getDirectionVector();
        this.moveTo(this.tileX - dir.x, this.tileZ - dir.z);
    }

    strafeLeft() {
        const dir = this.getDirectionVector();
        // Perpendicular left
        this.moveTo(this.tileX - dir.z, this.tileZ + dir.x);
    }

    strafeRight() {
        const dir = this.getDirectionVector();
        // Perpendicular right
        this.moveTo(this.tileX + dir.z, this.tileZ - dir.x);
    }

    turnLeft() {
        this.turn(-1);
    }

    turnRight() {
        this.turn(1);
    }

    wait() {
        // Wait one turn (do nothing)
        console.log('Waiting...');
    }

    /**
     * Move to a new tile
     */
    moveTo(newTileX, newTileZ) {
        // TODO: Add collision detection here

        // Start movement animation
        this.isMoving = true;
        this.moveStartTime = performance.now() / 1000;

        // Store start position
        this.moveStartPos.copy(this.camera.position);

        // Calculate end position
        const tileSize = this.terrainRenderer.tileSize;
        const worldX = (newTileX + 0.5) * tileSize;
        const worldZ = (newTileZ + 0.5) * tileSize;
        const groundHeight = this.terrainRenderer.getHeightAtPosition(worldX, worldZ);

        this.moveEndPos.set(worldX, groundHeight + this.eyeHeight, worldZ);

        // Update tile position
        this.tileX = newTileX;
        this.tileZ = newTileZ;
    }

    /**
     * Turn in place
     */
    turn(direction) {
        // Start turn animation
        this.isMoving = true;
        this.moveStartTime = performance.now() / 1000;

        // Store start rotation
        this.moveStartRotation = this.camera.rotation.y;

        // Update facing
        this.facing = (this.facing + direction + 4) % 4;

        // Calculate end rotation
        this.moveEndRotation = this.facing * this.turnSpeed;
    }

    /**
     * Update camera position based on current tile
     */
    updateCameraPosition() {
        const tileSize = this.terrainRenderer.tileSize;
        const worldX = (this.tileX + 0.5) * tileSize;
        const worldZ = (this.tileZ + 0.5) * tileSize;

        // Get terrain height at this position
        const groundHeight = this.terrainRenderer.getHeightAtPosition(worldX, worldZ);

        // Set camera position
        this.camera.position.set(worldX, groundHeight + this.eyeHeight, worldZ);

        // Set camera rotation based on facing
        this.camera.rotation.set(0, this.facing * this.turnSpeed, 0);
    }

    /**
     * Update (called each frame)
     */
    update(deltaTime) {
        // Handle movement animation
        if (this.isMoving) {
            const currentTime = performance.now() / 1000;
            const elapsed = currentTime - this.moveStartTime;
            const t = Math.min(elapsed / this.moveDuration, 1.0);

            // Smooth interpolation (ease out)
            const smoothT = 1 - Math.pow(1 - t, 3);

            // Interpolate position
            this.camera.position.lerpVectors(this.moveStartPos, this.moveEndPos, smoothT);

            // Interpolate rotation
            if (this.moveStartRotation !== this.moveEndRotation) {
                this.camera.rotation.y = THREE.MathUtils.lerp(
                    this.moveStartRotation,
                    this.moveEndRotation,
                    smoothT
                );
            }

            // Check if animation is complete
            if (t >= 1.0) {
                this.isMoving = false;
                // Ensure we're exactly at the end position
                this.camera.position.copy(this.moveEndPos);
                this.camera.rotation.y = this.moveEndRotation;
            }
        }
    }

    /**
     * Get current position for UI display
     */
    getPosition() {
        return { x: this.tileX, z: this.tileZ };
    }

    /**
     * Get facing direction as string
     */
    getFacingString() {
        const dirs = ['North', 'East', 'South', 'West'];
        return dirs[this.facing];
    }
}
