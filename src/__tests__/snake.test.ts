/**
 * 贪吃蛇游戏 Jest 单测样例
 * Snake Game Jest Test Examples
 */

import { SnakeGameLogic, DEFAULT_CONFIG } from '../src/logic/snakeGame';
import type { Direction, SnakeNode } from '../src/types/snake';

describe('SnakeGameLogic', () => {
  let gameLogic: SnakeGameLogic;

  beforeEach(() => {
    gameLogic = new SnakeGameLogic(DEFAULT_CONFIG);
  });

  describe('初始化', () => {
    it('应该正确初始化游戏状态', () => {
      const state = gameLogic.initGameState();

      expect(state.snake.length).toBe(3);
      expect(state.status).toBe('IDLE');
      expect(state.score).toBe(0);
      expect(state.direction).toBe('RIGHT');
      expect(state.food).toBeDefined();
    });

    it('蛇头应该在棋盘中央', () => {
      const state = gameLogic.initGameState();
      const centerX = Math.floor(DEFAULT_CONFIG.boardWidth / 2);
      const centerY = Math.floor(DEFAULT_CONFIG.boardHeight / 2);

      expect(state.snake[0].position.x).toBe(centerX);
      expect(state.snake[0].position.y).toBe(centerY);
    });
  });

  describe('移动逻辑', () => {
    it('向右移动应该增加x坐标', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'RIGHT' },
      ];

      const newSnake = gameLogic.move(snake, 'RIGHT');

      expect(newSnake[0].position.x).toBe(6);
      expect(newSnake[0].position.y).toBe(5);
    });

    it('向左移动应该减少x坐标', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'LEFT' },
      ];

      const newSnake = gameLogic.move(snake, 'LEFT');

      expect(newSnake[0].position.x).toBe(4);
      expect(newSnake[0].position.y).toBe(5);
    });

    it('向上移动应该减少y坐标', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'UP' },
      ];

      const newSnake = gameLogic.move(snake, 'UP');

      expect(newSnake[0].position.x).toBe(5);
      expect(newSnake[0].position.y).toBe(4);
    });

    it('向下移动应该增加y坐标', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'DOWN' },
      ];

      const newSnake = gameLogic.move(snake, 'DOWN');

      expect(newSnake[0].position.x).toBe(5);
      expect(newSnake[0].position.y).toBe(6);
    });

    it('移动后蛇身长度应该保持不变', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'RIGHT' },
        { position: { x: 4, y: 5 }, direction: 'RIGHT' },
        { position: { x: 3, y: 5 }, direction: 'RIGHT' },
      ];

      const newSnake = gameLogic.move(snake, 'RIGHT');

      expect(newSnake.length).toBe(3);
    });
  });

  describe('碰撞检测', () => {
    it('撞墙应该返回true', () => {
      // 蛇头在左边界，向左移动
      const snake: SnakeNode[] = [
        { position: { x: 0, y: 5 }, direction: 'LEFT' },
      ];

      const collision = gameLogic.checkCollision(snake, DEFAULT_CONFIG);

      expect(collision).toBe(true);
    });

    it('撞自己身体应该返回true', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'RIGHT' },
        { position: { x: 5, y: 4 }, direction: 'DOWN' },
        { position: { x: 5, y: 5 }, direction: 'DOWN' }, // 这会撞到自己
      ];

      const collision = gameLogic.checkCollision(snake, DEFAULT_CONFIG);

      expect(collision).toBe(true);
    });

    it('在安全区域应该返回false', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'RIGHT' },
      ];

      const collision = gameLogic.checkCollision(snake, DEFAULT_CONFIG);

      expect(collision).toBe(false);
    });
  });

  describe('方向验证', () => {
    it('向右不能直接向左', () => {
      expect(gameLogic.isValidDirection('RIGHT', 'LEFT')).toBe(false);
    });

    it('向左不能直接向右', () => {
      expect(gameLogic.isValidDirection('LEFT', 'RIGHT')).toBe(false);
    });

    it('向上不能直接向下', () => {
      expect(gameLogic.isValidDirection('UP', 'DOWN')).toBe(false);
    });

    it('向下不能直接向上', () => {
      expect(gameLogic.isValidDirection('DOWN', 'UP')).toBe(false);
    });

    it('同方向应该有效', () => {
      expect(gameLogic.isValidDirection('RIGHT', 'RIGHT')).toBe(true);
    });

    it('90度转弯应该有效', () => {
      expect(gameLogic.isValidDirection('RIGHT', 'UP')).toBe(true);
      expect(gameLogic.isValidDirection('RIGHT', 'DOWN')).toBe(true);
    });
  });

  describe('食物生成', () => {
    it('生成的食物不应该在蛇身上', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'RIGHT' },
        { position: { x: 4, y: 5 }, direction: 'RIGHT' },
        { position: { x: 3, y: 5 }, direction: 'RIGHT' },
      ];

      const food = gameLogic.generateFood(snake, DEFAULT_CONFIG);

      const isOnSnake = snake.some(
        node => node.position.x === food.x && node.position.y === food.y
      );
      expect(isOnSnake).toBe(false);
    });

    it('生成的食物应该在棋盘内', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'RIGHT' },
      ];

      const food = gameLogic.generateFood(snake, DEFAULT_CONFIG);

      expect(food.x).toBeGreaterThanOrEqual(0);
      expect(food.x).toBeLessThan(DEFAULT_CONFIG.boardWidth);
      expect(food.y).toBeGreaterThanOrEqual(0);
      expect(food.y).toBeLessThan(DEFAULT_CONFIG.boardHeight);
    });
  });

  describe('食物检测', () => {
    it('蛇头在食物位置应该返回true', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'RIGHT' },
      ];
      const food = { x: 5, y: 5 };

      expect(gameLogic.checkFood(snake, food)).toBe(true);
    });

    it('蛇头不在食物位置应该返回false', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'RIGHT' },
      ];
      const food = { x: 3, y: 3 };

      expect(gameLogic.checkFood(snake, food)).toBe(false);
    });
  });

  describe('蛇生长', () => {
    it('吃完食物后蛇身长度应该增加1', () => {
      const snake: SnakeNode[] = [
        { position: { x: 5, y: 5 }, direction: 'RIGHT' },
        { position: { x: 4, y: 5 }, direction: 'RIGHT' },
      ];

      const grownSnake = gameLogic.grow(snake);

      expect(grownSnake.length).toBe(3);
    });
  });
});
