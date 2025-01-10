import { Game } from "./kittensgame";
import { operate as preOperate } from "./operate";
import { option as preOption, optionPanel } from "./view";

declare var gamePage: Game;

namespace moe {

	export const STORAGE_KEY = "com.nuclearunicorn.kittengame.plugin.moe";
	// 提供所有按钮组件的一个类进行统一控制
	export const ALL_CLASS_NAME = "moe-moescript";

	export function game(): Game | undefined {
		try {
			return gamePage;
		}catch(e) {
			return undefined;
		}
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