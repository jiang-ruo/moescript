/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */
import { getLogger } from "./util/logger";
const log = getLogger("moe", "console");
const moe = getLogger("moe", "moe");
import {Game, TabId, LockType, QueueType} from "./kittensgame";
import {view} from "./view";
import { option } from "./loader";
import { setting } from "./store";
/// <reference types="./window.d.ts" />


declare const game: Game;
declare const initGame: () => void;

const NAME = "喵喵插件~";
// 该脚本的顶级flag
const FLAG = "MOE";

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
			MoeEventManager.instance.#togglePause(); // 代理暂停事件
			MoeEventManager.instance.#tabRender(); // 代理tab渲染事件
			MoeEventManager.instance.#import(); // 代理存档导入事件
			MoeEventManager.instance.#unlock(); // 代理解锁事件
			MoeEventManager.instance.#hunt(); // 代理派出猎人事件
			MoeEventManager.instance.#addQueue(); // 代理任务队列添加事件
		}
		return MoeEventManager.instance;
	}
	private constructor() {}
	#runListener(event: string, oqueue: {[key: string]: Function}, ...params: any[]) {
		const flags = Object.keys(oqueue);
		for(const flag of flags) {
			try {
				const fn = oqueue[flag];
				if(fn) fn(...params);
			} catch (e) {
				moe.error(`执行[${event}]事件时组件${flag}发生错误，详细信息请到浏览器控制台查看。`);
				log.error(`执行[${event}]事件时组件${flag}发生错误:`, e);
			}
		}
	}
	// 选项的暂停事件
	#pauseQueue: {[key: string]: (isPaused: boolean) => void} = {};
	/**
	 * 游戏暂停/恢复事件
	 */
	#togglePause() {
		// game对象原本的暂停/恢复函数
		const togglePause = game.togglePause;
		game.togglePause = () => {
			togglePause!.apply(game);
			const isPaused = game.isPaused;
			this.#runListener("游戏暂停/恢复", this.#pauseQueue, isPaused);
		}
	}
	#renderQueue: {[key in (TabId | "Queue" | "Log")]?: {[key: string]: (tabContainer?: HTMLElement) => void}} = {};
	/**
	 * 游戏tab渲染事件
	 */
	#tabRender() {
		// 游戏tab的渲染事件
		const tabs = game.tabs;
		for(const tab of tabs) {
			const id: TabId = tab.tabId;
			const render = tab.render;
			this.#renderQueue[id] = {};
			tab.render = (tabContainer: HTMLElement) => {
				render.call(tab, tabContainer);
				this.#runListener(`${tab.tabName}tab渲染`, this.#renderQueue[id] ?? {}, tabContainer);
			}
		}
		
		if(game.ui.loadQueue) {
			const queueLoader = game.ui.loadQueue;
			this.#renderQueue["Queue"] = {};
			game.ui.loadQueue = () => {
				queueLoader.call(game.ui);
				this.#runListener("任务队列渲染", this.#renderQueue["Queue"] ?? {});
			}
			const logLoader = game.ui.loadLog;
			this.#renderQueue["Log"] = {};
			game.ui.loadLog = () => {
				logLoader.call(game.ui);
				this.#runListener("日志渲染", this.#renderQueue["Log"] ?? {});
			}
		}
	}
	#importQueue: {[key: string]: (save: string) => void} = {};
	/**
	 * 游戏存档导入事件
	 */
	#import() {
		const saveImport = game.saveImportDropboxText;
		game.saveImportDropboxText = (save: string, callback: (err?: Error) => void) => {
			saveImport.call(game, save, (e) => {
				callback(e);
				this.#runListener("游戏导入", this.#importQueue, save);
			});
		}
	}
	#unlockQueue: {[key: string]: (lock: LockType) => void} = {};
	/**
	 * 游戏解锁事件
	 */
	#unlock() {
		const unlock = game.unlock;
		game.unlock = (lock: LockType) => {
			unlock.call(game, lock);
			this.#runListener("解锁", this.#unlockQueue, lock);
		}
	}
	#huntQueue: {[key: string]: (huntCount: number) => void} = {};
	#hunt() {
		const hunt = game.village.gainHuntRes;
		game.village.gainHuntRes = (huntCount: number) => {
			hunt.call(game.village, huntCount);
			this.#runListener("派出猎人", this.#huntQueue, huntCount);
		}
	}
	#queueAdd: {[key: string]: (name: string, type: QueueType, label: string, addAll?: boolean) => void} = {}
	#addQueue() {
		if(!game.time.queue) return;
		const addToQueue = game.time.queue.addToQueue;
		game.time.queue.addToQueue = (name: string, type: QueueType, label: string, addAll?: boolean) => {
			addToQueue.call(game.time.queue, name, type, label, addAll);
			this.#runListener("任务队列添加", this.#queueAdd, name, type, label, addAll);
		}
	}

	/**
	 * 注册/监听游戏事件
	 */
	on = {
		/**
		 * 游戏暂停/恢复事件
		 * @param flag 
		 * @param fn 
		 */
		pause: (flag: string, fn: (isPaused: boolean) => void) => {
			if(flag in this.#pauseQueue) throw new Error(`游戏暂停/监听事件注册失败，标识【${flag}】已存在，请更换标识。`);
			this.#pauseQueue[flag] = fn;
		},
		/**
		 * ui渲染事件，渲染tab页时，会传入tabContainer参数，渲染Queue和Log时，无任何入参
		 * @param tabId 
		 * @param flag 
		 * @param fn 
		 */
		render: (tabId: TabId | "Queue" | "Log", flag: string, fn: (tabContainer?: HTMLElement) => void) => {
			const queue = this.#renderQueue[tabId];
			if(!queue) throw new Error(`【${tabId}】tab不存在，请检查是否加载。`);
			if(flag in queue) throw new Error(`${tabId}tab渲染事件注册失败，标识【${flag}】已存在，请更换标识。`);
			queue[flag] = fn;
		},
		/**
		 * 游戏存档导入事件
		 * @param flag 
		 * @param fn 
		 */
		import: (flag: string, fn: (save: string) => void) => {
			if(flag in this.#importQueue) throw new Error(`游戏存档导入事件注册失败，标识【${flag}】已存在，请更换标识。`);
			this.#importQueue[flag] = fn;
		},
		/**
		 * 游戏解锁事件
		 * @param flag 
		 * @param fn 
		 */
		unlock: (flag: string, fn: (lock: LockType) => void) => {
			if(flag in this.#unlockQueue) throw new Error(`游戏解锁事件注册失败，标识【${flag}】已存在，请更换标识。`);
			this.#unlockQueue[flag] = fn;
		},
		/**
		 * 派出猎人事件
		 * @param flag 
		 * @param fn 
		 */
		hunt: (flag: string, fn: (huntCount: number) => void) => {
			if(flag in this.#huntQueue) throw new Error(`派出猎人事件注册失败，标识【${flag}】已存在，请更换标识。`);
			this.#huntQueue[flag] = fn;
		},
		/**
		 * 任务队列添加事件
		 * @param flag 
		 * @param fn 
		 */
		queueAdd: (flag: string, fn: (name: string, type: QueueType, label: string, addAll?: boolean) => void) => {
			if(flag in this.#queueAdd) throw new Error(`任务队列添加事件注册失败，标识【${flag}】已存在，请更换标识。`);
			this.#queueAdd[flag] = fn;
		}
	}
	/**
	 * 解除监听
	 */
	off = {
		pause: (flag: string) => {
			delete this.#pauseQueue[flag];
		},
		render: (tabId: TabId | "Queue" | "Log", flag: string) => {
			const queue = this.#renderQueue[tabId];
			if(!queue) return;
			delete queue[flag];
		},
		import: (flag: string) => {
			delete this.#importQueue[flag];
		},
		unlock: (flag: string) => {
			delete this.#unlockQueue[flag];
		},
		hunt: (flag: string) => {
			delete this.#huntQueue[flag];
		},
		queueAdd: (flag: string) => {
			delete this.#queueAdd[flag];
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
		this.event.on.pause(FLAG, (isPaused: boolean) => {
			if(isPaused) {
				this.#stopLoop();
			} else {
				this.#startLoop();
			}
		});
		// TODO 后续将该监听移动到view中
		// 监听解锁事件，游戏解锁时，开启事件循环
		this.event.on.unlock(FLAG, (lock: LockType) => {
			log.debug("触发解锁事件:", lock);
			const keys = Object.keys(lock);
			for(const key of keys) {
				if(!(["tabs", "tech", "buildings", "jobs", "pacts", "chronoforge", "policies", "upgrades", "crafts", "zebraUpgrades"]
					.includes(key))) {
					moe.error(`检测到新的解锁项LockType: ${key}，请到控制台查看详细信息。`);
					return;
				}
			}
		});
		// 初始化选项视图
		view.init();
		log.info("加载可执行操作。")
		const options = option.load();
		// 初始化配置项
		setting.init(this.game, options);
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