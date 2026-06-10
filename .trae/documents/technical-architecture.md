## 1. 架构设计

```mermaid
graph TD
    A["用户界面层 (React)"] --> B["状态管理层 (Zustand)"]
    B --> C["模拟引擎层 (自定义类)"]
    C --> D["Canvas 渲染层"]
    B --> E["UI 组件层"]
    E --> F["参数面板组件"]
    E --> G["数据统计组件"]
    E --> H["方案对比组件"]
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite
- **样式方案**: TailwindCSS 3
- **状态管理**: Zustand
- **图标库**: lucide-react
- **渲染方式**: HTML5 Canvas（路口和车辆动画）
- **无需后端**: 纯前端应用，所有数据存储在内存和 localStorage 中

## 3. 路由定义

| 路由 | 用途 |
|-----|------|
| / | 主模拟页面（唯一页面） |

## 4. 核心数据模型

### 4.1 信号灯配置 (SignalConfig)

```typescript
interface SignalConfig {
  northSouthGreen: number;   // 南北方向绿灯时间（秒）
  eastWestGreen: number;     // 东西方向绿灯时间（秒）
  yellowTime: number;        // 黄灯时间（秒）
  allRedTime: number;        // 全红清空时间（秒）
  arrivalRate: number;       // 车辆到达率（车辆/分钟）
  simulationSpeed: number;   // 模拟速度倍率
}
```

### 4.2 车辆 (Vehicle)

```typescript
interface Vehicle {
  id: string;
  direction: 'north' | 'south' | 'east' | 'west';  // 来源方向
  arrivalTime: number;    // 到达时间（模拟秒）
  passedTime: number | null;  // 通过时间（模拟秒）
  waitTime: number;       // 等待时间（秒）
  x: number;              // 当前绘制 X 坐标
  y: number;              // 当前绘制 Y 坐标
  targetX: number;        // 目标 X 坐标
  targetY: number;        // 目标 Y 坐标
  isPassed: boolean;      // 是否已通过路口
  isMoving: boolean;      // 是否正在移动
}
```

### 4.3 模拟统计数据 (SimulationStats)

```typescript
interface SimulationStats {
  totalVehicles: number;            // 总车辆数
  passedVehicles: number;           // 已通过车辆数
  averageWaitTime: number;          // 全局平均等待时间
  directionStats: {
    north: DirectionStat;
    south: DirectionStat;
    east: DirectionStat;
    west: DirectionStat;
  };
}

interface DirectionStat {
  totalVehicles: number;
  passedVehicles: number;
  averageWaitTime: number;
  currentQueueLength: number;
  maxQueueLength: number;
}
```

### 4.4 保存方案 (SavedScheme)

```typescript
interface SavedScheme {
  id: string;
  name: string;
  config: SignalConfig;
  stats: SimulationStats;
  savedAt: number;
}
```

## 5. 核心模块设计

### 5.1 模拟引擎 (SimulationEngine)

- 职责：管理信号灯状态机、车辆生成、车辆移动、数据统计
- 信号灯状态机：
  1. 南北绿灯 → 南北黄灯 → 全红 → 东西绿灯 → 东西黄灯 → 全红 → 循环
- 每帧更新：
  - 检查信号灯状态切换
  - 根据到达率生成新车辆
  - 更新所有车辆位置和状态
  - 计算统计数据

### 5.2 Canvas 渲染器 (IntersectionRenderer)

- 职责：在 Canvas 上绘制路口、车道、信号灯、车辆
- 路口布局：
  - 中心交叉区域
  - 四方向各2条车道（每条车道约40px宽）
  - 信号灯位于各方向停车线旁
- 车辆渲染：
  - 用小矩形表示（约30px × 16px）
  - 不同方向用不同颜色区分
  - 排队车辆沿车道排列

### 5.3 Zustand Store

```typescript
interface SimulationStore {
  config: SignalConfig;
  isRunning: boolean;
  simulationTime: number;
  vehicles: Vehicle[];
  currentSignalPhase: string;
  stats: SimulationStats;
  savedSchemes: SavedScheme[];
  
  // Actions
  setConfig: (config: Partial<SignalConfig>) => void;
  startSimulation: () => void;
  pauseSimulation: () => void;
  resetSimulation: () => void;
  saveScheme: (name: string) => void;
  deleteScheme: (id: string) => void;
}
```

## 6. 文件结构

```
src/
├── components/
│   ├── ControlPanel.tsx        # 参数控制与调节面板
│   ├── StatsPanel.tsx          # 数据统计展示面板
│   ├── SchemeComparison.tsx    # 方案对比表格
│   ├── IntersectionCanvas.tsx  # Canvas 路口渲染组件
│   └── Slider.tsx              # 自定义滑块组件
├── hooks/
│   └── useSimulationLoop.ts    # 模拟循环 Hook
├── store/
│   └── simulationStore.ts      # Zustand 状态管理
├── types/
│   └── index.ts                # TypeScript 类型定义
├── utils/
│   ├── simulationEngine.ts     # 模拟引擎核心类
│   ├── renderer.ts             # Canvas 渲染器
│   └── constants.ts            # 常量定义
├── pages/
│   └── Simulator.tsx           # 主页面
├── App.tsx
├── main.tsx
└── index.css
```

## 7. 关键算法

### 7.1 信号灯相位切换

```
周期总时长 = 南北绿灯 + 黄灯 + 全红 + 东西绿灯 + 黄灯 + 全红
根据当前模拟时间 % 周期时长 确定当前相位
```

### 7.2 车辆生成（泊松分布）

```
每秒钟生成车辆概率 = arrivalRate / 60
使用指数分布生成车辆到达间隔时间
```

### 7.3 车辆排队位置计算

```
排队位置 = 停车线位置 - (队列中的位置 × 车辆间距)
车辆间距 = 车辆长度 + 安全间距（约40px）
```

### 7.4 平均等待时间计算

```
已通过车辆平均等待时间 = Σ(通过时间 - 到达时间) / 已通过车辆数
当前排队车辆等待时间 = 当前时间 - 到达时间
```
