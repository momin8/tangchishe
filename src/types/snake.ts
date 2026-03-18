/**
 * 贪吃蛇游戏类型定义
 * Snake Game Type Definitions
 */

// 坐标点
export interface Position {
  x: number;
  y: number;
}

// 移动方向
export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

// 游戏状态
export type GameStatus = 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

// 蛇身节点
export interface SnakeNode {
  position: Position;
  direction: Direction;
}

// 游戏配置
export interface GameConfig {
  boardWidth: number;      // 棋盘宽度（格子数）
  boardHeight: number;    // 棋盘高度（格子数）
  initialSpeed: number;    // 初始速度（毫秒/格）
  speedIncrease: number;  // 每次吃完食物的速度增量
}

// 游戏状态接口
export interface GameState {
  snake: SnakeNode[];      // 蛇身数组
  food: Position;          // 食物位置
  direction: Direction;    // 当前移动方向
  nextDirection: Direction; // 下一步方向（防止快速按键导致掉头）
  status: GameStatus;      // 游戏状态
  score: number;           // 当前得分
  speed: number;           // 当前速度（毫秒/格）
}

// 蛇行为接口（用于依赖注入/测试mock）
export interface SnakeBehavior {
  move(snake: SnakeNode[], direction: Direction): SnakeNode[];
  grow(snake: SnakeNode[]): SnakeNode[];
  checkCollision(snake: SnakeNode[], config: GameConfig): boolean;
}
