import * as THREE from 'three';

/**
 * TerrainRenderer - Renders the tile-based terrain
 * Each tile is a single quad polygon with heights at each corner
 */
export class TerrainRenderer {
    constructor(scene, worldGenerator) {
        this.scene = scene;
        this.worldGenerator = worldGenerator;
        this.chunks = new Map(); // Store rendered chunks
        this.tileSize = worldGenerator.tileSize;
    }

    /**
     * Create geometry for a single tile with corner heights
     */
    createTileGeometry(tileData) {
        const geometry = new THREE.BufferGeometry();
        const size = this.tileSize;

        // Tile corners in world space
        const x = tileData.x * size;
        const z = tileData.z * size;

        // Vertices for the tile (2 triangles forming a quad)
        // We need to duplicate vertices for proper normals
        const vertices = new Float32Array([
            // Triangle 1
            x, tileData.corners.bl, z,                 // Bottom-left
            x + size, tileData.corners.br, z,          // Bottom-right
            x, tileData.corners.tl, z + size,          // Top-left

            // Triangle 2
            x + size, tileData.corners.br, z,          // Bottom-right
            x + size, tileData.corners.tr, z + size,   // Top-right
            x, tileData.corners.tl, z + size           // Top-left
        ]);

        geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));

        // Calculate normals for lighting
        geometry.computeVertexNormals();

        // Add UV coordinates for texturing (future use)
        const uvs = new Float32Array([
            0, 0,
            1, 0,
            0, 1,
            1, 0,
            1, 1,
            0, 1
        ]);
        geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

        return geometry;
    }

    /**
     * Create material for terrain
     */
    createTerrainMaterial() {
        return new THREE.MeshStandardMaterial({
            color: 0x4a8c4a,
            roughness: 0.8,
            metalness: 0.2,
            vertexColors: false,
            side: THREE.DoubleSide // Visible from both sides
        });
    }

    /**
     * Render a chunk of tiles
     */
    renderChunk(chunkX, chunkZ) {
        const chunkKey = `${chunkX},${chunkZ}`;

        // Don't re-render if already exists
        if (this.chunks.has(chunkKey)) {
            return;
        }

        const tiles = this.worldGenerator.generateChunk(chunkX, chunkZ);
        const chunkGroup = new THREE.Group();

        // Create a single material for all tiles (performance optimization)
        const material = this.createTerrainMaterial();

        // Render each tile
        for (const tile of tiles) {
            const geometry = this.createTileGeometry(tile);
            const mesh = new THREE.Mesh(geometry, material);

            // Enable shadows
            mesh.receiveShadow = true;
            mesh.castShadow = true;

            chunkGroup.add(mesh);
        }

        this.scene.add(chunkGroup);
        this.chunks.set(chunkKey, chunkGroup);
    }

    /**
     * Render terrain around a world position
     */
    updateTerrain(worldX, worldZ, renderDistance = 2) {
        const chunkSize = this.worldGenerator.chunkSize * this.tileSize;
        const centerChunkX = Math.floor(worldX / chunkSize);
        const centerChunkZ = Math.floor(worldZ / chunkSize);

        // Render chunks in a square around the player
        for (let z = -renderDistance; z <= renderDistance; z++) {
            for (let x = -renderDistance; x <= renderDistance; x++) {
                this.renderChunk(centerChunkX + x, centerChunkZ + z);
            }
        }
    }

    /**
     * Get terrain height at a world position (interpolated)
     */
    getHeightAtPosition(worldX, worldZ) {
        // Convert world position to tile coordinates
        const tileX = Math.floor(worldX / this.tileSize);
        const tileZ = Math.floor(worldZ / this.tileSize);

        // Get tile data
        const tile = this.worldGenerator.getTileData(tileX, tileZ);

        // Calculate position within tile (0 to 1)
        const localX = (worldX / this.tileSize) - tileX;
        const localZ = (worldZ / this.tileSize) - tileZ;

        // Bilinear interpolation of corner heights
        const h0 = tile.corners.bl * (1 - localX) + tile.corners.br * localX;
        const h1 = tile.corners.tl * (1 - localX) + tile.corners.tr * localX;
        const height = h0 * (1 - localZ) + h1 * localZ;

        return height;
    }
}
