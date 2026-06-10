import {
  Direction,
  SignalPhase,
  SignalConfig,
  Vehicle,
  SimulationStats,
  IntersectionGeometry,
} from '@/types';
import {
  DIRECTIONS,
  LANE_WIDTH,
  ROAD_WIDTH,
  VEHICLE_SPACING,
  VEHICLE_WIDTH,
  VEHICLE_HEIGHT,
  VEHICLE_SPEED,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  createEmptyStats,
} from './constants';

let vehicleIdCounter = 0;

export const createGeometry = (): IntersectionGeometry => ({
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,
  centerX: CANVAS_WIDTH / 2,
  centerY: CANVAS_HEIGHT / 2,
  laneWidth: LANE_WIDTH,
  roadWidth: ROAD_WIDTH,
});

export const getPhaseDurations = (config: SignalConfig) => ({
  NS_GREEN: config.northSouthGreen,
  NS_YELLOW: config.yellowTime,
  ALL_RED_1: config.allRedTime,
  EW_GREEN: config.eastWestGreen,
  EW_YELLOW: config.yellowTime,
  ALL_RED_2: config.allRedTime,
});

export const getTotalCycleTime = (config: SignalConfig): number => {
  const d = getPhaseDurations(config);
  return d.NS_GREEN + d.NS_YELLOW + d.ALL_RED_1 + d.EW_GREEN + d.EW_YELLOW + d.ALL_RED_2;
};

export const getCurrentPhase = (simulationTime: number, config: SignalConfig): SignalPhase => {
  const cycleTime = getTotalCycleTime(config);
  let t = simulationTime % cycleTime;
  const d = getPhaseDurations(config);

  const phases: SignalPhase[] = ['NS_GREEN', 'NS_YELLOW', 'ALL_RED_1', 'EW_GREEN', 'EW_YELLOW', 'ALL_RED_2'];
  for (const phase of phases) {
    if (t < d[phase]) return phase;
    t -= d[phase];
  }
  return 'NS_GREEN';
};

export const canDirectionGo = (direction: Direction, phase: SignalPhase): boolean => {
  const isNS = direction === 'north' || direction === 'south';
  if (phase === 'NS_GREEN' || phase === 'NS_YELLOW') return isNS;
  if (phase === 'EW_GREEN' || phase === 'EW_YELLOW') return !isNS;
  return false;
};

export const generateVehicleId = (): string => {
  vehicleIdCounter += 1;
  return `v_${vehicleIdCounter}_${Date.now()}`;
};

export const getStopLineY = (direction: Direction, geo: IntersectionGeometry): number => {
  if (direction === 'north') return geo.centerY - ROAD_WIDTH / 2;
  if (direction === 'south') return geo.centerY + ROAD_WIDTH / 2;
  return geo.centerY;
};

export const getStopLineX = (direction: Direction, geo: IntersectionGeometry): number => {
  if (direction === 'east') return geo.centerX + ROAD_WIDTH / 2;
  if (direction === 'west') return geo.centerX - ROAD_WIDTH / 2;
  return geo.centerX;
};

export const getLaneOffset = (direction: Direction, lane: number, geo: IntersectionGeometry): { x: number; y: number } => {
  const isVertical = direction === 'north' || direction === 'south';
  const laneOffset = (lane - 0.5) * LANE_WIDTH - ROAD_WIDTH / 2 + LANE_WIDTH / 2;

  if (direction === 'north') return { x: geo.centerX - laneOffset, y: 0 };
  if (direction === 'south') return { x: geo.centerX + laneOffset, y: 0 };
  if (direction === 'east') return { x: 0, y: geo.centerY + laneOffset };
  return { x: 0, y: geo.centerY - laneOffset };
};

export const createVehicle = (
  direction: Direction,
  arrivalTime: number,
  geo: IntersectionGeometry,
  queuePosition: number = 0
): Vehicle => {
  const lane = Math.floor(Math.random() * 2);
  const laneOffset = getLaneOffset(direction, lane, geo);
  const spacing = VEHICLE_SPACING;

  let x: number, y: number, targetX: number, targetY: number;

  if (direction === 'north') {
    x = laneOffset.x;
    y = geo.centerY - ROAD_WIDTH / 2 - spacing * (queuePosition + 1);
    targetX = x;
    targetY = -VEHICLE_HEIGHT * 2;
  } else if (direction === 'south') {
    x = laneOffset.x;
    y = geo.centerY + ROAD_WIDTH / 2 + spacing * (queuePosition + 1);
    targetX = x;
    targetY = CANVAS_HEIGHT + VEHICLE_HEIGHT * 2;
  } else if (direction === 'east') {
    x = geo.centerX + ROAD_WIDTH / 2 + spacing * (queuePosition + 1);
    y = laneOffset.y;
    targetX = CANVAS_WIDTH + VEHICLE_WIDTH * 2;
    targetY = y;
  } else {
    x = geo.centerX - ROAD_WIDTH / 2 - spacing * (queuePosition + 1);
    y = laneOffset.y;
    targetX = -VEHICLE_WIDTH * 2;
    targetY = y;
  }

  return {
    id: generateVehicleId(),
    direction,
    arrivalTime,
    passedTime: null,
    waitTime: 0,
    x,
    y,
    targetX,
    targetY,
    isPassed: false,
    isMoving: false,
    lane,
  };
};

export const updateVehiclePositions = (
  vehicles: Vehicle[],
  deltaTime: number,
  phase: SignalPhase,
  geo: IntersectionGeometry
): Vehicle[] => {
  const updated: Vehicle[] = [];
  const queues: Record<Direction, Vehicle[]> = {
    north: [],
    south: [],
    east: [],
    west: [],
  };

  for (const v of vehicles) {
    if (!v.isPassed) {
      queues[v.direction].push(v);
    }
  }

  for (const dir of DIRECTIONS) {
    queues[dir].sort((a, b) => {
      if (dir === 'north') return b.y - a.y;
      if (dir === 'south') return a.y - b.y;
      if (dir === 'east') return a.x - b.x;
      return b.x - a.x;
    });
  }

  for (const v of vehicles) {
    if (v.isPassed) {
      const dx = v.targetX - v.x;
      const dy = v.targetY - v.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 5) {
        continue;
      }
      const speed = VEHICLE_SPEED * deltaTime;
      const ratio = Math.min(speed / dist, 1);
      updated.push({
        ...v,
        x: v.x + dx * ratio,
        y: v.y + dy * ratio,
      });
      continue;
    }

    const dirQueue = queues[v.direction];
    const indexInQueue = dirQueue.indexOf(v);
    const canGo = canDirectionGo(v.direction, phase);

    let shouldMove = false;
    if (canGo && indexInQueue === 0) {
      shouldMove = true;
    } else if (canGo && indexInQueue > 0) {
      const frontVehicle = dirQueue[indexInQueue - 1];
      const spacing = VEHICLE_SPACING + 2;
      if (v.direction === 'north' && frontVehicle.y < v.y - spacing) shouldMove = true;
      if (v.direction === 'south' && frontVehicle.y > v.y + spacing) shouldMove = true;
      if (v.direction === 'east' && frontVehicle.x > v.x + spacing) shouldMove = true;
      if (v.direction === 'west' && frontVehicle.x < v.x - spacing) shouldMove = true;
    }

    if (shouldMove) {
      const speed = VEHICLE_SPEED * deltaTime;
      let newX = v.x;
      let newY = v.y;

      if (v.direction === 'north') newY -= speed;
      else if (v.direction === 'south') newY += speed;
      else if (v.direction === 'east') newX += speed;
      else newX -= speed;

      let passedStopLine = false;
      if (v.direction === 'north') passedStopLine = newY < geo.centerY - ROAD_WIDTH / 2;
      else if (v.direction === 'south') passedStopLine = newY > geo.centerY + ROAD_WIDTH / 2;
      else if (v.direction === 'east') passedStopLine = newX > geo.centerX + ROAD_WIDTH / 2;
      else passedStopLine = newX < geo.centerX - ROAD_WIDTH / 2;

      if (passedStopLine && !v.isPassed) {
        updated.push({
          ...v,
          x: newX,
          y: newY,
          isPassed: true,
          passedTime: null,
          isMoving: true,
        });
      } else {
        updated.push({
          ...v,
          x: newX,
          y: newY,
          isMoving: true,
        });
      }
    } else {
      updated.push({
        ...v,
        isMoving: false,
      });
    }
  }

  return updated;
};

export const maybeSpawnVehicles = (
  vehicles: Vehicle[],
  config: SignalConfig,
  simulationTime: number,
  lastSpawnTime: Record<Direction, number>,
  geo: IntersectionGeometry
): { vehicles: Vehicle[]; lastSpawnTime: Record<Direction, number> } => {
  const perDirectionRate = config.arrivalRate / 4 / 60;
  const newVehicles = [...vehicles];
  const newLastSpawn = { ...lastSpawnTime };

  for (const dir of DIRECTIONS) {
    const timeSinceLast = simulationTime - newLastSpawn[dir];
    const expectedInterval = 1 / perDirectionRate;
    const prob = 1 - Math.exp(-perDirectionRate * timeSinceLast);

    if (Math.random() < prob && timeSinceLast > expectedInterval * 0.3) {
      const waitingCount = newVehicles.filter(
        (v) => v.direction === dir && !v.isPassed
      ).length;
      if (waitingCount < 12) {
        newVehicles.push(createVehicle(dir, simulationTime, geo, waitingCount));
        newLastSpawn[dir] = simulationTime;
      }
    }
  }

  return { vehicles: newVehicles, lastSpawnTime: newLastSpawn };
};

export const computeStats = (
  vehicles: Vehicle[],
  simulationTime: number,
  prevStats: SimulationStats
): SimulationStats => {
  const stats = createEmptyStats();

  for (const v of vehicles) {
    stats.totalVehicles += 1;
    const dirStat = stats.directionStats[v.direction];
    dirStat.totalVehicles += 1;

    if (v.isPassed) {
      stats.passedVehicles += 1;
      dirStat.passedVehicles += 1;
      const wt = (v.passedTime ?? simulationTime) - v.arrivalTime;
      stats.totalWaitTime += wt;
      dirStat.totalWaitTime += wt;
    } else {
      dirStat.currentQueueLength += 1;
    }
  }

  for (const dir of DIRECTIONS) {
    const ds = stats.directionStats[dir];
    ds.averageWaitTime = ds.passedVehicles > 0 ? ds.totalWaitTime / ds.passedVehicles : 0;
    ds.maxQueueLength = Math.max(prevStats.directionStats[dir].maxQueueLength, ds.currentQueueLength);
  }

  stats.averageWaitTime = stats.passedVehicles > 0 ? stats.totalWaitTime / stats.passedVehicles : 0;

  return stats;
};

export const markPassedTimes = (vehicles: Vehicle[], simulationTime: number): Vehicle[] => {
  return vehicles.map((v) => {
    if (v.isPassed && v.passedTime === null) {
      return { ...v, passedTime: simulationTime, waitTime: simulationTime - v.arrivalTime };
    }
    return v;
  });
};
