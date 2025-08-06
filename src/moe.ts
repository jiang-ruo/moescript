/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */
import { getLogger } from "./util/logger";
const log = getLogger("moe");
import {Game} from "./kittensgame";
import {view} from "./view";
import { option } from "./loader";
import { setting } from "./store";
/// <reference types="./window.d.ts" />


declare const game: Game;
declare const initGame: () => void;

const NAME = "喵喵插件~";

class Moe {

	run(): void {
		log.info(`加载【${NAME}】`);
		// 初始化选项视图
		view.init();
		log.info("加载可执行操作。")
		const options = option.load();
		// 初始化配置项
		setting.init(options);
		view.addOptions(options);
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
			resolve(new Moe());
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

function gameObj() {
	return game;
}

export {NAME, createMoe, gameObj}