const { BATTLE, TERRAIN_DEBUFFS, MAP_SYMBOLS } = require('../utils/constants');
const { randomInt, shuffleArray, getDistance } = require('../utils/array-utils');

class MapGenerator {
  constructor() {
    this.terrains = BATTLE.TERRAINS;
    this.sizes = BATTLE.MAP_SIZES;
  }

  generate(sizeKey, terrainType) {
    const config = this.sizes[sizeKey] || this.sizes.medium;
    const terrain = terrainType || this.terrains[Math.floor(Math.random() * this.terrains.length)];

    const grid = this.createEmptyGrid(config);
    const spawnZones = this.markSpawnZones(grid, config, sizeKey);
    this.placeObstacles(grid, config);
    this.placeStones(grid, config);
    this.applyTerrainFeatures(grid, config, terrain);

    const connected = this.verifyConnectivity(grid, config, spawnZones);
    if (!connected) return this.generate(sizeKey, terrainType);

    return {
      id: `map_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      size: sizeKey,
      width: config.width,
      height: config.height,
      terrain,
      grid,
      spawnZones,
      debuffConfig: TERRAIN_DEBUFFS[terrain] || TERRAIN_DEBUFFS.open
    };
  }

  createEmptyGrid(config) {
    const grid = [];
    for (let y = 0; y < config.height; y++) {
      const row = [];
      for (let x = 0; x < config.width; x++) {
        row.push({
          x, y,
          type: 'empty',
          terrain: null,
          walkable: true,
          blocksProjectile: false
        });
      }
      grid.push(row);
    }
    return grid;
  }

  markSpawnZones(grid, config, sizeKey) {
    const spawnWidth = sizeKey === 'small' ? 1 : 2;
    const buffer = 2;

    const playerZones = [];
    const enemyZones = [];

    for (let y = buffer; y < config.height - buffer; y++) {
      for (let x = 0; x < spawnWidth; x++) {
        grid[y][x].type = 'spawnPlayer';
        grid[y][x].walkable = true;
        playerZones.push({ x, y });
      }
      for (let x = config.width - spawnWidth; x < config.width; x++) {
        grid[y][x].type = 'spawnEnemy';
        grid[y][x].walkable = true;
        enemyZones.push({ x, y });
      }
    }

    return { player: playerZones, enemy: enemyZones };
  }

  placeObstacles(grid, config) {
    const count = Math.floor((config.width * config.height) * randomInt(8, 12) / 100);
    let placed = 0;

    for (let i = 0; i < count * 3 && placed < count; i++) {
      const pos = this.getRandomBuildable(grid, config);
      if (pos) {
        grid[pos.y][pos.x].type = 'obstacle';
        grid[pos.y][pos.x].walkable = false;
        grid[pos.y][pos.x].blocksProjectile = true;
        placed++;
      }
    }
  }

  placeStones(grid, config) {
    const count = randomInt(1, 3);

    for (let i = 0; i < count; i++) {
      const pos = this.getRandomBuildable(grid, config, true);
      if (pos) {
        grid[pos.y][pos.x].type = 'stone';
        grid[pos.y][pos.x].walkable = true;
        grid[pos.y][pos.x].blocksProjectile = true;
      }
    }
  }

  applyTerrainFeatures(grid, config, terrain) {
    const featureCount = config.width <= 6 ? 3 : config.width <= 8 ? 4 : 5;

    switch (terrain) {
      case 'mountain':
        for (let i = 0; i < featureCount; i++) {
          const pos = this.getRandomBuildable(grid, config, true);
          if (pos) grid[pos.y][pos.x].terrain = 'lightning';
        }
        break;
      case 'forest':
        for (let i = 0; i < featureCount; i++) {
          const pos = this.getRandomBuildable(grid, config, true);
          if (pos) {
            grid[pos.y][pos.x].terrain = 'grass';
            grid[pos.y][pos.x].type = 'grass';
          }
        }
        break;
      case 'ruins':
        for (let i = 0; i < featureCount; i++) {
          const pos = this.getRandomBuildable(grid, config, true);
          if (pos) grid[pos.y][pos.x].terrain = 'explosive';
        }
        break;
      case 'canyon':
        const midY = Math.floor(config.height / 2);
        for (let x = 1; x < config.width - 1; x++) {
          if (grid[midY] && grid[midY][x] && grid[midY][x].type === 'empty') {
            grid[midY][x].type = 'chasm';
            grid[midY][x].walkable = false;
          }
        }
        for (let i = 0; i < 2; i++) {
          const x = 1 + Math.floor(Math.random() * (config.width - 2));
          if (grid[midY - 1] && grid[midY - 1][x] && grid[midY - 1][x].type === 'empty') {
            grid[midY - 1][x].terrain = 'explosive';
          }
        }
        break;
    }
  }

  getRandomBuildable(grid, config, avoidCenter) {
    const attempts = 50;
    const centerX = Math.floor(config.width / 2);
    const centerY = Math.floor(config.height / 2);

    for (let i = 0; i < attempts; i++) {
      const x = randomInt(0, config.width - 1);
      const y = randomInt(0, config.height - 1);
      const g = grid[y][x];

      if (g.type !== 'empty' || g.terrain) continue;
      if (g.blocksProjectile) continue;

      if (avoidCenter && Math.abs(x - centerX) <= 1 && Math.abs(y - centerY) <= 1) continue;

      if (x < Math.floor(config.width * 0.2) || x >= Math.ceil(config.width * 0.8)) continue;

      return { x, y };
    }
    return null;
  }

  verifyConnectivity(grid, config, spawnZones) {
    const allWalkable = [];
    const indexMap = {};

    for (let y = 0; y < config.height; y++) {
      for (let x = 0; x < config.width; x++) {
        if (grid[y][x].walkable) {
          indexMap[`${x},${y}`] = allWalkable.length;
          allWalkable.push({ x, y });
        }
      }
    }

    if (allWalkable.length < 3) return false;

    const adjList = allWalkable.map(() => []);
    for (const cell of allWalkable) {
      const idx = indexMap[`${cell.x},${cell.y}`];
      const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
      for (const [dx, dy] of dirs) {
        const nx = cell.x + dx;
        const ny = cell.y + dy;
        const key = `${nx},${ny}`;
        if (indexMap[key] !== undefined) {
          adjList[idx].push(indexMap[key]);
        }
      }
    }

    const startKey = `${spawnZones.player[0].x},${spawnZones.player[0].y}`;
    const targetKey = `${spawnZones.enemy[0].x},${spawnZones.enemy[0].y}`;
    const startIdx = indexMap[startKey];
    const targetIdx = indexMap[targetKey];

    if (startIdx === undefined || targetIdx === undefined) return false;

    const visited = new Set();
    const queue = [startIdx];
    visited.add(startIdx);

    while (queue.length > 0) {
      const cur = queue.shift();
      if (cur === targetIdx) return true;
      for (const neighbor of adjList[cur]) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    return false;
  }

  getDeployPositions(mapData, side) {
    const zone = side === 'player' ? mapData.spawnZones.player : mapData.spawnZones.enemy;
    const positions = [];
    for (const cell of zone) {
      if (mapData.grid[cell.y][cell.x].type === 'spawnPlayer' || mapData.grid[cell.y][cell.x].type === 'spawnEnemy') {
        positions.push(cell);
      }
    }
    return positions;
  }

  getSymbol(grid, x, y, piecesOnMap) {
    const cell = grid[y][x];

    const pieceHere = piecesOnMap ? piecesOnMap.find(p => p.alive && p.position.x === x && p.position.y === y) : null;
    if (pieceHere) {
      return pieceHere.side === 'player' ? '我' : '敌';
    }

    if (cell.terrain) return MAP_SYMBOLS[cell.terrain] || '?';
    if (cell.type === 'chasm') return '~';
    return MAP_SYMBOLS[cell.type] || MAP_SYMBOLS.empty;
  }
}

module.exports = MapGenerator;
