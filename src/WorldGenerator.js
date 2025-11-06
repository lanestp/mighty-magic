/**
 * WorldGenerator - Creates procedurally generated terrain using a seed
 * Each tile is a quad with heights at each corner (like Minecraft)
 */
export class WorldGenerator {
    constructor(seed = 12345) {
        this.seed = seed;
        this.tileSize = 2; // Size of each tile in world units
        this.chunkSize = 16; // 16x16 tiles per chunk
    }

    /**
     * Simple seeded random number generator (LCG)
     */
    seededRandom(x, y, seed) {
        const n = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453123;
        return n - Math.floor(n);
    }

    /**
     * Get height value at a specific grid vertex (corner of tile)
     * Uses Perlin-like noise approximation with multiple octaves
     */
    getHeightAt(x, y) {
        let height = 0;
        let amplitude = 1.0;
        let frequency = 0.05;

        // Multiple octaves for more natural terrain
        for (let octave = 0; octave < 4; octave++) {
            const sampleX = x * frequency;
            const sampleY = y * frequency;

            // Sample at integer coordinates
            const x0 = Math.floor(sampleX);
            const y0 = Math.floor(sampleY);
            const x1 = x0 + 1;
            const y1 = y0 + 1;

            // Get fractional part
            const fx = sampleX - x0;
            const fy = sampleY - y0;

            // Smoothstep interpolation
            const u = fx * fx * (3 - 2 * fx);
            const v = fy * fy * (3 - 2 * fy);

            // Sample random values at corners
            const h00 = this.seededRandom(x0, y0, this.seed + octave);
            const h10 = this.seededRandom(x1, y0, this.seed + octave);
            const h01 = this.seededRandom(x0, y1, this.seed + octave);
            const h11 = this.seededRandom(x1, y1, this.seed + octave);

            // Bilinear interpolation
            const h0 = h00 * (1 - u) + h10 * u;
            const h1 = h01 * (1 - u) + h11 * u;
            const h = h0 * (1 - v) + h1 * v;

            height += h * amplitude;
            amplitude *= 0.5;
            frequency *= 2.0;
        }

        // Scale height to reasonable range
        return height * 4.0;
    }

    /**
     * Get tile data for a specific tile coordinate
     * Returns heights for all 4 corners
     */
    getTileData(tileX, tileZ) {
        // Each tile has 4 corners, get height at each corner
        return {
            x: tileX,
            z: tileZ,
            corners: {
                // Bottom-left corner
                bl: this.getHeightAt(tileX, tileZ),
                // Bottom-right corner
                br: this.getHeightAt(tileX + 1, tileZ),
                // Top-left corner
                tl: this.getHeightAt(tileX, tileZ + 1),
                // Top-right corner
                tr: this.getHeightAt(tileX + 1, tileZ + 1)
            }
        };
    }

    /**
     * Generate a chunk of tiles
     */
    generateChunk(chunkX, chunkZ) {
        const tiles = [];
        const startX = chunkX * this.chunkSize;
        const startZ = chunkZ * this.chunkSize;

        for (let z = 0; z < this.chunkSize; z++) {
            for (let x = 0; x < this.chunkSize; x++) {
                tiles.push(this.getTileData(startX + x, startZ + z));
            }
        }

        return tiles;
    }
}
