import { Game } from "./kittensgame";
import { operate as preOperate } from "./operate";
import { sleep } from "./util/system";
import { option as preOption, optionPanel } from "./view";

declare var gamePage: Game;

class Moe {

	/**
	 * 使用单例模式，因为gamePage对象只有一个。
	 */
	private static instance: Moe;

	/**
	 * 游戏在浏览器中缓存时使用的key
	 */
	public static readonly STORAGE_KEY = "com.nuclearunicorn.kittengame.plugin.moe";
	/**
	 * 该插件添加的所有样式，包括class和id，都会以该前缀开头
	 */
	public static readonly HTML_ELE_PREFIX = "moe-moescript-";

	public static readonly LOG_PREFIX = "猫国建设者挂机插件: ";

	/**
	 * 只有游戏加载后，Moe对象才能被创建，所以创建Moe对象时等待的时间，等同于等待插件等待游戏加载的时间
	 * @param waitTime 创建Moe对象时等待的时间
	 * @returns 
	 */
	static async getInstance(waitTime: number): Promise<Moe | undefined> {
		if(Moe.instance) return Moe.instance;
		// 每次等待初始化的时间间隔，即间隔多久检查一次是否初始化完成
		const frequency = 100;
		const maxCount = waitTime / frequency;
		let result = false;
		for(let i = 0; i < maxCount && !result; i++) {
			try {
				result = !!gamePage;
			} catch(e) {
				await sleep(frequency);
			}
		}
		if(!result) {
			alert(`${Moe.LOG_PREFIX}检测到游戏未能成功初始化，插件将不会激活。想激活插件，请进入【选项】尝试手动激活。`);
			return undefined;
		}
		// 初始化gamPage数据
		for(const tab of gamePage.tabs) {
			if(tab.visible) {
				tab.domNode.click();
				await sleep(50);
			}
		}
		// 回到第一个tab
		gamePage.bldTab.domNode.click();
		Moe.instance = new Moe();
		return Moe.instance;
	}

	private constructor() {}

	get game(): Game {
		return gamePage;
	}
	
	/**
	 * 打印日志
	 * @param msg 
	 * @param type 控制日志的输出位置，"game"表示输出到游戏日志中，"console"表示输出到控制台中，默认为"game"
	 */
	log(msg: string, type: "game" | "console" = "game"): void {
		if(type === "game") {
			this.game.console.msg(`${Moe.LOG_PREFIX}${msg}`);
		} else if(type === "console") {
			console.log(`${Moe.LOG_PREFIX}${msg}`);
		} else {
			throw new Error(`未知的日志类型: ${type}`);
		}
	}
}

namespace moe {

	export const STORAGE_KEY = Moe.STORAGE_KEY;
	// 提供所有按钮组件的一个类进行统一控制
	export const ALL_CLASS_NAME = "moe-moescript";

	/**
	 * 
	 * @returns 
	 * @deprecated
	 */
	export function game(): Game | undefined {
		return gamePage;
	}


	/**
	 * @deprecated
	 */
	export namespace log {
		let timer: boolean = false;
		// 因为gamePage是在游戏加载完成后才会有的，如果在加载完成之前就打印日志，就先将日志保存在这里
		const logs: string[] = [];

		function consumer() {
			const game = moe.game();
			if(!game) {
				// 0.5秒后再次尝试打印日志
				setTimeout(consumer, 500);
			} else {
				for(const l of logs) {
					game.console.msg(l);
				}
				timer = false;
			}
		}

		function plog(msg: string) {
			logs.push(msg);
			if(!timer) {
				consumer();
				timer = true;
			}
		}

		/**
		 * 打印在游戏日志中的日志
		 * 如果页面中gamePage对象还没加载完成，则先将日志存起来，等gamePage对象加载完成后再输出
		 * @param msg 
		 */
		export function game(msg: string) {
			const l = `${log.PREFIX}${msg}}`;
			const g = moe.game();
			if(g){
				g.console.msg(l);
			} else {
				plog(l);
			}
		}

		export const PREFIX = Moe.LOG_PREFIX;
		/**
		 * 打印在控制台中的日志
		 * @param msg 
		 */
		export function console(msg: string): void {
			window.console.log(`${PREFIX}${msg}`);
		}
	}

	export import operate = preOperate;

	export import option = preOption;

	export const load = optionPanel;
	
}

export { moe, Moe };