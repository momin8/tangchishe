import { 
  type Position, 
  type Direction, 
  type SnakeNode, 
  type GameConfig, 
  type GameState,
  type SnakeBehavior 
} from '../types/snake';

/**
 * 贪吃蛇游戏核心逻辑
 * Snake Game Core Logic
 */

// 默认游戏配置
export const DEFAULT_CONFIG: GameConfig = {
  boardWidth: 20,
  boardHeight: 20,
  initialSpeed: 150,
  speedIncrease: 5,
};

/**
 * 蛇行为实现类
 * Snake Behavior Implementation
 */
export class SnakeGameLogic implements SnakeBehavior {
  private config: GameConfig;

  constructor(config: GameConfig = DEFAULT_CONFIG) {
    this.config = config;
  }

  /**
   * 移动蛇
   * @param snake - 蛇身数组
   * @param direction - 移动方向
   * @returns 移动后的蛇身数组
   */
  move(snake: SnakeNode[], direction: Direction): SnakeNode[] {
    if (snake.length === 0) return [];

    const head = snake[0];
    const newHead = this.calculateNewHead(head.position, direction);

    // 将新头部添加到蛇身最前面
    return [
      { position: newHead, direction },
      ...snake.slice(0, -1)
    ];
  }

  /**
   * 蛇生长（吃完食物后调用）
   * @param snake - 蛇身数组
   * @returns 增长后的蛇身数组
   */
  grow(snake: SnakeNode[]): SnakeNode[] {
    if (snake.length === 0) return [];

    // 在蛇尾添加一个节点（与最后一个节点相同位置）
    const tail = snake[snake.length - 1];
    return [...snake, { ...tail }];
  }

  /**
   * 检查是否碰撞（墙壁或自身）
   * @param snake - 蛇身数组
   * @param config - 游戏配置
   * @returns 是否发生碰撞
   */
  checkCollision(snake: SnakeNode[], config: GameConfig): boolean {
    if (snake.length === 0) return false;

    const head = snake[0];

    // 检查是否撞墙
    if (
      head.position.x < 0 ||
      head.position.x >= config.boardWidth ||
      head.position.y < 0 ||
      head.position.y >= config.boardHeight
    ) {
      return true;
    }

    // 检查是否撞到自己（从第4个节点开始检查，因为前3个不可能撞到）
    for (let i = 3; i < snake.length; i++) {
      if (
        snake[i].position.x === head.position.x &&
        snake[i].position.y === head.position.y
      ) {
        return true;
      }
    }

    return false;
  }

  /**
   * 计算新的头部位置
   * @param currentPosition - 当前位置
   * @param direction - 移动方向
   * @returns 新的位置
   */
  private calculateNewHead(currentPosition: Position, direction: Direction): Position {
    const moves: Record<Direction, Position> = {
      UP: { x: 0, y: -1 },
      DOWN: { x: 0, y: 1 },
      LEFT: { x: -1, y: 0 },
      RIGHT: { x: 1, y: 0 },
    };

    const move = moves[direction];
    return {
      x: currentPosition.x + move.x,
      y: currentPosition.y + move.y,
    };
  }

  /**
   * 生成随机食物位置
   * @param snake - 蛇身数组
   * @param config - 游戏配置
   * @returns 食物位置
   */
  generateFood(snake: SnakeNode[], config: GameConfig): Position {
    const occupiedPositions = new Set(
      snake.map(node => `${node.position.x},${node.position.y}`)
    );

    let position: Position;
    do {
      position = {
        x: Math.floor(Math.random() * config.boardWidth),
        y: Math.floor(Math.random() * config.boardHeight),
      };
    } while (occupiedPositions.has(`${position.x},${position.y}`));

    return position;
  }

  /**
   * 检查蛇是否吃到食物
   * @param snake - 蛇身数组
   * @param food - 食物位置
   * @returns 是否吃到食物
   */
  checkFood(snake: SnakeNode[], food: Position): boolean {
    if (snake.length === 0) return false;
    const head = snake[0];
    return head.position.x === food.x && head.position.y === food.y;
  }

  /**
   * 验证方向是否有效（防止180度掉头）
   * @param currentDirection - 当前方向
   * @param newDirection - 新方向
   * @returns 是否有效
   */
  isValidDirection(currentDirection: Direction, newDirection: Direction): boolean {
    const opposites: Record<Direction, Direction> = {
      UP: 'DOWN',
      DOWN: 'UP',
      LEFT: 'RIGHT',
      RIGHT: 'LEFT',
    };
    return opposites[currentDirection] !== newDirection;
  }

  /**
   * 初始化游戏状态
   * @returns 初始游戏状态
   */
  initGameState(): GameState {
    const centerX = Math.floor(this.config.boardWidth / 2);
    const centerY = Math.floor(this.config.boardHeight / 2);

    // 初始化一条3节长的蛇
    const snake: SnakeNode[] = [
      { position: { x: centerX, y: centerY }, direction: 'RIGHT' },
      { position: { x: centerX - 1, y: centerY }, direction: 'RIGHT' },
      { position: { x: centerX - 2, y: centerY }, direction: 'RIGHT' },
    ];

    return {
      snake,
      food: this.generateFood(snake, this.config),
      direction: 'RIGHT',
      nextDirection: 'RIGHT',
      status: 'IDLE',
      score: 0,
      speed: this.config.initialSpeed,
    };
  }
}

export default SnakeGameLogic;
