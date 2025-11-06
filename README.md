## Mighty Magic

A first-person RPG inspired by Might and Magic VII, featuring procedurally generated terrain and turn-based gameplay.

### Features

- **Seed-based World Generation**: Minecraft-style procedural terrain generation
- **Tile-based Terrain**: Each tile is a polygon with height values at each corner
- **First-Person View**: Immersive first-person camera
- **Turn-based Movement**: Grid-based movement system where each action is a turn
- **Smooth Animations**: Movement and turning are smoothly animated

### Controls

- **W / Arrow Up**: Move forward
- **S / Arrow Down**: Move backward
- **A / Arrow Left**: Strafe left
- **D / Arrow Right**: Strafe right
- **Q**: Turn left (90 degrees)
- **E**: Turn right (90 degrees)
- **Space**: Wait one turn

### Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open your browser to the URL shown (typically http://localhost:5173)

### Building for Production

```bash
npm run build
npm run preview
```

### Architecture

- **WorldGenerator**: Generates procedural terrain using seed-based noise
- **TerrainRenderer**: Renders tiles as 3D polygons with corner heights
- **PlayerController**: Handles first-person camera and turn-based movement
- **Game**: Main game loop and system coordination

### Future Features

- Billboard sprites for NPCs and enemies
- Villages and cities with vertical walls
- Combat system
- Inventory and character stats
- Quests and dialogue
