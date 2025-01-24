import { Game } from "./kittensgame";
import { operate as preOperate } from "./operate";
import { sleep } from "./util/system";
import { option as preOption, optionPanel } from "./view";

declare var gamePage: Game;

namespace moe {

	export const STORAGE_KEY = "com.nuclearunicorn.kittengame.plugin.moe";
	// 提供所有按钮组件的一个类进行统一控制
	export const ALL_CLASS_NAME = "moe-moescript";

	let init: boolean = false;

	export function game(): Game | undefined {
		try {
			waitInit();
			return gamePage;
		}catch(e) {
			return undefined;
		}
	}

	/**
	 * 返回gamePage对象是否已初始化
	 * 包括gamePage对象已经成功加载，以及gamePage中的对象已经初始化
	 */
	export async function waitInit(): Promise<boolean> {
		if(init) return true;
		let g: Game | undefined = undefined;
		// 尝试获取100次，
		let counter = 0;
		while(!g && counter < 100) {
			try {
				g = gamePage;
			} catch(e) {
				// 0.1秒后再次尝试获取gamePage对象
				await sleep(100);
				counter++;
			}
		}
		if(!g) return false;
		// 没报错说明gamePage对象已经加载完成，对其中的tab进行初始化
		if(!init){
			// 第一次加载出gamePage对象
			// 切换交易页面，初始化交易对象
			g.diplomacyTab.domNode.click();
			await sleep(50);
			// 切换到时间页，初始化<光阴似箭按钮>
			g.timeTab.domNode.click()
			await sleep(50);
			// 切换回初始tab
			g.bldTab.domNode.click();
			init = true;
		}
		return true;
	}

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

		export const PREFIX = "猫国建设者挂机插件: ";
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

export { moe };