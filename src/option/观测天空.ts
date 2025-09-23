/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */
import { getLogger } from "../util/logger";
const log = getLogger("option/观测天空", "console");
const moe = getLogger("option/观测天空", "moe");
import { Moe } from "../moe";
import { RadioComponent } from "./component/Radio";
import { Option } from "../view";

class 观测天空 implements Option{
	index?: number;
	panel = "杂项";
	name = "自动观测天文现象";
	condition = undefined;
	description = { 
		activate: "出现天文事件时将会自动观测天空",
		deactivate: "停止自动观测天空"
	};
	flag = "观测天空";
	crossSaver = true;

	#radio: RadioComponent = new RadioComponent(this.flag, this.name);
	#observe?: MutationObserver;
	/**
	 * 选项开启时，进行事件绑定。
	 */
	#activate(): void {
		if(this.#observe) return;
		this.#observe = new MutationObserver((mutations) => {
			// mutations只可能为1
			if(mutations.length === 0) {
				log.warn("$('#observeButton') MutationObserver没有检测到任何变化!!!");
			} else {
				if(mutations.length > 2) {
					log.info(`$('#observeButton') mutations数量: ${mutations.length}`);
					moe.error("异常情况，mutatioin大于2，请注意检查")
					log.info("mutation:", mutations);
				}
				for (const mutation of mutations) {
					if(mutation.type === "childList") {
						const length = mutation.addedNodes.length;
						if(length > 0) {
							if(length > 1) {
								moe.error("异常情况，addNodes数量大于1");
								log.info("mutation: ", mutation);
							}
							const game = Moe.getInstance().game;
							if(!game.calendar.observeBtn){
								moe.error("脚本异常，为检测到观测天空按钮")
							} else {
								// 延迟2s进行观测天空
								setTimeout(() => {
									// 节点添加变化
									moe.debug(`检测到天空中出现一种罕见的天文现象，自动进行“观测天空”操作`);
									game.calendar.observeHandler();
								}, 2000);
							}
						}
					}
				}
			}
		});
			
		// 开始观察
		this.#observe.observe($('#observeButton')[0], {
			childList: true,      // 监听子节点变化
			subtree: false,       // 不监听子节点的子节点
			attributes: false,    // 不监听属性变化
			characterData: false  // 不监听文本内容变化
		});
	}
	html(activate: boolean): string {
		if(activate) this.#activate();
		return this.#radio.html(activate);
	};
	bind(callback: (activate: boolean) => void): void {
		this.#radio.bind((activate: boolean) => {
			callback(activate);
			if(activate) {
				this.#activate();
			} else {
				this.#observe?.disconnect();
				this.#observe = undefined;
			}
		});
	};
	period = undefined;
	script = undefined;
}
const option = new 观测天空();

export default option;
