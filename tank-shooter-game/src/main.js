/**
 * main.js —— 游戏入口（Bolt 1 行走骨架）。
 *
 * 初始化 Canvas、输入系统、世界与渲染器，装配 GameEngine 并启动主循环。
 * 本文件只做装配，不含任何游戏逻辑。
 */

import { GameEngine } from './engine.js';
import { InputSystem } from './input.js';
import { Renderer } from './renderer.js';
import { World } from './world.js';

const canvas = document.getElementById('game');

const input = new InputSystem(canvas);
const world = new World(canvas.width, canvas.height);
const renderer = new Renderer(canvas);
const engine = new GameEngine({ input, world, renderer });

engine.start();
