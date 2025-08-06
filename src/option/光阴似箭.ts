/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */
import { getLogger } from "../util/logger";
const moe = getLogger("option/光阴似箭", "moe");
import { TechName } from "../kittensgame";
import { gameObj } from "../moe";
import { Period, RadioOption } from "../view";

class 光阴似箭 extends RadioOption {
	index: number = 2;
	panel: string = "时间";
	name: string = "自动开启【光阴似箭】";
	condition = {
		science: ["calendar"] as TechName[]
	};
	description = { 
		activate: "进入游戏或暂停恢复时，自动开启【光阴似箭】",
		deactivate: "停止自动开启【光阴似箭】"
	};
	flag: string = "光阴似箭";
	/**
	 * game对象原本的暂停/恢复函数
	 */
	#togglePause?: () => void;
	/**
	 * 选项开启时，进行事件绑定。
	 */
	#activate(): void {
		if(this.#togglePause) return;
		// 绑定暂停事件
		const game = gameObj();
		this.#togglePause = game.togglePause;
		game.togglePause = () => {
			this.#togglePause!.apply(game);
			this.#run();
		}
		// 立刻尝试开启光阴似箭
		this.#run();
	}
	/**
	 * 执行加速功能
	 */
	#run(): void {
		const game = gameObj();
		// 检查是否已研究日历科技
		if(!game.science.get("calendar").researched) return;
		// 检查是否处于未加速状态
		if(game.time.isAccelerated) return;
		// 检查时间通量>5(1s)
		if(game.resPool.get("temporalFlux").value < 5) return;
		// 执行加速操作
		game.time.isAccelerated = true;
		moe.debug("开启【光阴似箭】");
	}
	html(activate: boolean): string {
		// 进入游戏时
		if(activate) this.#activate();
		return super.html(activate);
	};
	bind(callback: (activate: boolean) => void): void {
		// 开启选项时
		super.bind((activate: boolean) => {
			callback(activate);
			if(activate) {
				this.#activate();
			} else {
				// 关闭选项时，移除事件监听
				if(this.#togglePause) {
					const game = gameObj();
					game.togglePause = this.#togglePause;
					this.#togglePause = undefined;
				}
			}
		});
	}
	period?: Period | undefined;
	script?: (() => Promise<boolean>) | undefined;
	
}

const option = new 光阴似箭();
export default option;