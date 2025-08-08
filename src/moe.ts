/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */
import { getLogger } from "./util/logger";
const log = getLogger("moe", "console");
const moe = getLogger("moe", "moe");
import {Game} from "./kittensgame";
import {view} from "./view";
import { option } from "./loader";
import { setting } from "./store";
/// <reference types="./window.d.ts" />


declare const game: Game;
declare const initGame: () => void;

const NAME = "喵喵插件~";

type TimerCreater = {
	/**
	 * 创建秒级事件，每秒执行一次该事件
	 */
	sec?(): () => void;
	/**
	 * 创建分钟级事件，每分钟执行一次该事件
	 */
	min?(): () => void;
}

class MoeEventManager {

	private static instance: MoeEventManager;
	static getInstance(): MoeEventManager {
		if(!MoeEventManager.instance) {
			MoeEventManager.instance = new MoeEventManager();
			MoeEventManager.instance.#togglePause(); // 初始化暂停事件
		}
		return MoeEventManager.instance;
	}
	private constructor() {}
	// 选项的暂停事件
	#pauseQueue: {[key: string]: (isPaused: boolean) => void} = {};
	#togglePause() {
		// game对象原本的暂停/恢复函数
		const togglePause = game.togglePause;
		game.togglePause = () => {
			togglePause!.apply(game);
			const isPaused = game.isPaused;
			const queue = Object.values(this.#pauseQueue);
			for(const fn of queue) {
				try {
					fn(isPaused);
				} catch (e) {
					log.error("执行暂停事件时发生错误:", e);
				}
			}
		}
	}

	/**
	 * 注册事件
	 */
	on = {
		pause: (flag: string, fn: (isPaused: boolean) => void) => {
			if(flag in this.#pauseQueue) throw new Error(`事件标识【${flag}】已存在，请更换标识。`);
			this.#pauseQueue[flag] = fn;
		}
	}
	/**
	 * 解除事件
	 */
	off = {
		pause: (flag: string) => {
			delete this.#pauseQueue[flag];
		}
	}

	/**
	 * 因为game.village.gainHuntRes打猎没有消耗喵力，所以这里写一个打猎事件
	 * 该打猎事件，模拟game.village.huntAll实现
	 * @param squads 打猎次数
	 */
	hunt(squads: number) {
		if(squads <= 0) {
			return;
		}
		const res = game.resPool.get("manpower");
		const power = squads * 100; // 每次打猎消耗100喵力
		// 检查喵力>
		if(res.value < power) {
			moe.error(`喵力不足，无法执行打猎${squads}次事件`)
			return;
		}
		// 消耗喵力
		game.resPool.addResEvent("manpower", -power);
		// 执行打猎
		game.village.gainHuntRes(squads);
		if(squads >= 1000) {
			const challenge = game.challenges.getChallenge("pacifism");
			if(!challenge.unlocked) {
				challenge.unlocked = true; // 解锁和平主义挑战(解锁不是激活，激活需要用户自己点击按钮)
			}
		}
	}

	/**
	 * 导出游戏存档
	 * @returns 
	 */
	save(): string {
		var data = game.save();
		data = JSON.stringify(data);

        return game.compressLZData(data);
	}
}

class Moe {

	private static instance: Moe;

	static getInstance(): Moe {
		if(!Moe.instance) {
			Moe.instance = new Moe();
		}
		return Moe.instance;
	}
	private constructor() {}

	get game(): Game {
		return game;
	}

	#interval?: NodeJS.Timeout;
	#timers: {[key: string]: {time: number, timers: Array<() => void>}} = {
		min: {
			time: 60, // 每分钟60秒
			timers: []
		},
		sec: {
			time: 1, // 每秒1秒
			timers: []
		}
	};

	/**
	 * 游戏中的事件控制器
	 */
	event = MoeEventManager.getInstance();

	run(): void {
		log.info(`加载【${NAME}】`);
		// 监听暂停事件，游戏暂停移除事件循环
		this.event.on.pause("moe-pause", (isPaused: boolean) => {
			if(isPaused) {
				this.#stopLoop();
			} else {
				this.#startLoop();
			}
		});
		// 初始化选项视图
		view.init();
		log.info("加载可执行操作。")
		const options = option.load();
		// 初始化配置项
		setting.init(options);
		const viewTimeCreater = view.addOptions(options);
		this.addTimerCreater(viewTimeCreater);
		this.#startLoop(); // 开启事件循环
	}

	addTimerCreater(creator: TimerCreater): void {
		if(creator.sec) {
			this.#timers.sec.timers.push(creator.sec());
		}
		if(creator.min) {
			this.#timers.min.timers.push(creator.min());
		}
	}

	/**
	 * 开启事件循环
	 */
	#startLoop(): void {
		if(this.#interval) return; // 如果已经有事件循环在运行，直接返回
		this.#interval = setInterval(() => {
			const secTimers = this.#timers.sec.timers;
			for(const secTimer of secTimers) {
				try {
					secTimer();
				} catch (e) {
					log.error("执行秒级事件时发生错误:", e);
				}
			}
			const min = this.#timers.min;
			min.time--;
			if(min.time <= 0) {
				min.time = 60; // 重置分钟计时器
				for(const minTimer of min.timers) {
					try {
						minTimer();
					} catch (e) {
						log.error("执行分钟级事件时发生错误:", e);
					}
				}
			}
		}, 1000);
	}

	/**
	 * 停止事件循环
	 */
	#stopLoop(): void {
		if(this.#interval) {
			clearInterval(this.#interval);
			this.#interval = undefined;
		}
	}

}

/**
 * 初始化项目
 * @returns 
 */
async function createMoe(): Promise<Moe> {
	return new Promise<Moe>((resolve) => {
		// 保存原始的 initGame 函数
		let originalInitGame: () => void;

		// 创建新的 initGame 函数
		function customInitGame() {

			// 调用原始的 initGame 函数
			if (originalInitGame) originalInitGame();

			log.info("游戏初始化完成~~");
			resolve(Moe.getInstance());
		}

		// 等待页面加载，然后覆盖 initGame
		function overrideInitGame() {
			if (typeof initGame !== 'undefined') {
				originalInitGame = initGame;
				unsafeWindow.initGame = customInitGame;
			} else {
				// 如果 initGame 还没定义，稍后再试
				setTimeout(overrideInitGame, 100);
			}
		}

		// 页面加载完成后开始监听
		if (document.readyState === 'loading') {
			document.addEventListener('DOMContentLoaded', overrideInitGame);
		} else {
			overrideInitGame();
		}
	});
}

export {Moe, NAME, createMoe}