<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { SnakeGameLogic, DEFAULT_CONFIG } from './logic/snakeGame';
import type { Direction, GameStatus, GameState, SnakeNode, Position } from './types/snake';

// 实例化游戏逻辑
const gameLogic = new SnakeGameLogic(DEFAULT_CONFIG);

// 游戏状态
const gameState = ref<GameState>(gameLogic.initGameState());

// 游戏配置
const config = DEFAULT_CONFIG;

// 定时器引用
let gameTimer: number | null = null;

/**
 * 计算格子样式
 * 用于显示游戏棋盘
 */
const gridStyle = computed(() => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${config.boardWidth}, 1fr)`,
  gridTemplateRows: `repeat(${config.boardHeight}, 1fr)`,
  width: '400px',
  height: '400px',
}));

/**
 * 获取格子样式
 * @param x - X坐标
 * @param y - Y坐标
 * @returns 格子CSS类名
 */
const getCellClass = (x: number, y: number): string => {
  const { snake, food } = gameState.value;

  // 检查是否是蛇头
  if (snake.length > 0 && snake[0].position.x === x && snake[0].position.y === y) {
    return 'bg-green-400 rounded-sm shadow-lg shadow-green-400/50';
  }

  // 检查是否是蛇身
  const isSnakeBody = snake.slice(1).some(node => node.position.x === x && node.position.y === y);
  if (isSnakeBody) {
    return 'bg-green-600 rounded-sm';
  }

  // 检查是否是食物
  if (food.x === x && food.y === y) {
    return 'bg-red-500 rounded-full shadow-lg shadow-red-500/50 animate-pulse';
  }

  // 空格子
  return 'bg-gray-800/50';
};

/**
 * 开始游戏
 */
const startGame = () => {
  if (gameState.value.status === 'PLAYING') return;

  // 重置游戏状态
  gameState.value = gameLogic.initGameState();
  gameState.value.status = 'PLAYING';

  // 启动游戏循环
  startGameLoop();
};

/**
 * 暂停游戏
 */
const pauseGame = () => {
  if (gameState.value.status !== 'PLAYING') return;

  gameState.value.status = 'PAUSED';
  stopGameLoop();
};

/**
 * 继续游戏
 */
const resumeGame = () => {
  if (gameState.value.status !== 'PAUSED') return;

  gameState.value.status = 'PLAYING';
  startGameLoop();
};

/**
 * 重新开始
 */
const restartGame = () => {
  stopGameLoop();
  gameState.value = gameLogic.initGameState();
  startGame();
};

/**
 * 启动游戏循环
 */
const startGameLoop = () => {
  if (gameTimer) return;

  gameTimer = window.setInterval(() => {
    updateGame();
  }, gameState.value.speed);
};

/**
 * 停止游戏循环
 */
const stopGameLoop = () => {
  if (gameTimer) {
    clearInterval(gameTimer);
    gameTimer = null;
  }
};

/**
 * 更新游戏状态
 */
const updateGame = () => {
  const state = gameState.value;

  // 更新方向
  state.direction = state.nextDirection;

  // 移动蛇
  const newSnake = gameLogic.move(state.snake, state.direction);

  // 检查是否吃到食物
  if (gameLogic.checkFood(newSnake, state.food)) {
    // 蛇变长
    const grownSnake = gameLogic.grow(newSnake);
    state.snake = grownSnake;
    
    // 更新分数
    state.score += 10;
    
    // 增加速度
    state.speed = Math.max(50, state.speed - config.speedIncrease);
    
    // 重新生成食物
    state.food = gameLogic.generateFood(grownSnake, config);
    
    // 重置定时器（应用新速度）
    stopGameLoop();
    startGameLoop();
  } else {
    state.snake = newSnake;
  }

  // 检查碰撞
  if (gameLogic.checkCollision(state.snake, config)) {
    state.status = 'GAME_OVER';
    stopGameLoop();
  }
};

/**
 * 处理键盘事件
 */
const handleKeydown = (event: KeyboardEvent) => {
  const keyMap: Record<string, Direction> = {
    ArrowUp: 'UP',
    ArrowDown: 'DOWN',
    ArrowLeft: 'LEFT',
    ArrowRight: 'RIGHT',
    w: 'UP',
    s: 'DOWN',
    a: 'LEFT',
    d: 'RIGHT',
    W: 'UP',
    S: 'DOWN',
    A: 'LEFT',
    D: 'RIGHT',
  };

  const newDirection = keyMap[event.key];
  if (!newDirection) {
    // 空格键处理暂停/继续
    if (event.key === ' ') {
      event.preventDefault();
      if (gameState.value.status === 'PLAYING') {
        pauseGame();
      } else if (gameState.value.status === 'PAUSED') {
        resumeGame();
      }
    }
    return;
  }

  // 验证方向有效性
  if (gameLogic.isValidDirection(gameState.value.direction, newDirection)) {
    gameState.value.nextDirection = newDirection;
  }
};

/**
 * 获取状态消息
 */
const statusMessage = computed(() => {
  switch (gameState.value.status) {
    case 'IDLE':
      return '按开始按钮或按空格键开始游戏';
    case 'PLAYING':
      return '游戏中...';
    case 'PAUSED':
      return '已暂停';
    case 'GAME_OVER':
      return `游戏结束！最终得分: ${gameState.value.score}`;
    default:
      return '';
  }
});

/**
 * 获取状态颜色
 */
const statusColor = computed(() => {
  switch (gameState.value.status) {
    case 'IDLE':
      return 'text-gray-400';
    case 'PLAYING':
      return 'text-green-400';
    case 'PAUSED':
      return 'text-yellow-400';
    case 'GAME_OVER':
      return 'text-red-400';
    default:
      return 'text-gray-400';
  }
});

// 生命周期钩子
onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  stopGameLoop();
});
</script>

<template>
  <div class="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
    <!-- 标题 -->
    <h1 class="text-4xl font-bold text-green-400 mb-6 tracking-wider">
      🐍 贪吃蛇 🐍
    </h1>

    <!-- 分数显示 -->
    <div class="flex gap-8 mb-4">
      <div class="text-center">
        <div class="text-gray-400 text-sm">得分</div>
        <div class="text-2xl font-bold text-white">{{ gameState.score }}</div>
      </div>
      <div class="text-center">
        <div class="text-gray-400 text-sm">速度</div>
        <div class="text-2xl font-bold text-white">{{ Math.round(1000 / gameState.speed) }} 格/秒</div>
      </div>
    </div>

    <!-- 游戏棋盘 -->
    <div 
      :style="gridStyle" 
      class="border-2 border-gray-700 rounded-lg overflow-hidden shadow-2xl"
    >
      <div
        v-for="y in config.boardHeight"
        :key="`row-${y}`"
        class="contents"
      >
        <div
          v-for="x in config.boardWidth"
          :key="`cell-${x}-${y}`"
          :class="getCellClass(x - 1, y - 1)"
          class="w-full h-full border border-gray-800/30"
        />
      </div>
    </div>

    <!-- 状态消息 -->
    <div :class="statusColor" class="mt-4 text-lg font-medium">
      {{ statusMessage }}
    </div>

    <!-- 控制按钮 -->
    <div class="mt-6 flex gap-4">
      <button
        v-if="gameState.status === 'IDLE' || gameState.status === 'GAME_OVER'"
        @click="startGame"
        class="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg transition-colors"
      >
        开始游戏
      </button>

      <button
        v-if="gameState.status === 'PLAYING'"
        @click="pauseGame"
        class="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg transition-colors"
      >
        暂停
      </button>

      <button
        v-if="gameState.status === 'PAUSED'"
        @click="resumeGame"
        class="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg transition-colors"
      >
        继续
      </button>

      <button
        v-if="gameState.status !== 'IDLE'"
        @click="restartGame"
        class="px-6 py-2 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg transition-colors"
      >
        重新开始
      </button>
    </div>

    <!-- 操作说明 -->
    <div class="mt-8 text-gray-500 text-sm text-center">
      <p>使用方向键 或 WASD 控制蛇的移动</p>
      <p>空格键 暂停/继续游戏</p>
    </div>
  </div>
</template>
