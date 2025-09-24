/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */
import { getLogger } from "../util/logger";
// const log = getLogger("option/光阴似箭", "console");
const moe = getLogger("option/光阴似箭", "moe");
import { TechName } from "../kittensgame";
import { Moe } from "../moe";
import { RadioComponent } from "./component/Radio";
import { Option } from "../view";

class 光阴似箭 implements Option {
	index?: number;
	panel: string = "时间";
	name: string = "自动开启【光阴似箭】";
	condition = {
		science: ["calendar"] as TechName[]
	};
	description = { 
		activate: "进入游戏或暂停恢复时，自动开启【光阴似箭】",
		deactivate: ""
	};
	flag: string = "光阴似箭";
	crossSaver = true;
	/**
	 * 选项开启时，进行事件绑定。
	 */
	#activate(): void {
		// 立刻尝试开启光阴似箭
		this.#run();
		const event = Moe.getInstance().event.on;
		// 注册暂停事件
		event.pause(this.flag, (isPaused) => {
			if(!isPaused) this.#run();
		});
		// 注册存档导入事件
		event.import(this.flag, () => {
			this.#run();
		});
	}
	/**
	 * 执行加速功能
	 */
	#run(): void {
		const game = Moe.getInstance().game;
		// 检查是否已研究日历科技
		if(!game.science.get("calendar").researched) return;
		// 检查是否处于未加速状态
		if(game.time.isAccelerated) return;
		// 检查游戏是否处于暂停状态
		if(game.isPaused) return;
		// 检查时间通量>5(1s)
		if(game.resPool.get("temporalFlux").value < 5) return;
		// 执行加速操作
		game.time.isAccelerated = true;
		moe.debug("开启【光阴似箭】");
	}
	dom(config: {activate: boolean} | undefined, callback: (config?: {activate: boolean}, option?: {justUpdate?: boolean}) => void): JQuery<HTMLElement> {
		// 进入游戏时
		if(config?.activate) this.#activate();
		return new RadioComponent({label: this.name}).create(config?.activate, (activate: boolean) => {
			callback({activate});
			if(activate) {
				this.#activate();
			} else {
				// 关闭选项时，移除暂停事件监听
				const event = Moe.getInstance().event.off;
				event.pause(this.flag);
				event.import(this.flag);
			}
		});
	}
	period = undefined;
	script = undefined;
	
}

const option = new 光阴似箭();
export default option;