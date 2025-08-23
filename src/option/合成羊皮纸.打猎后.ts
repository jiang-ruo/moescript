/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */
import { getLogger } from "../util/logger";
const log = getLogger("option/合成羊皮纸.打猎后", "console");
const moe = getLogger("option/合成羊皮纸.打猎后", "moe");
import { Moe } from "../moe";
import { NumInputComponent } from "./component/NumInput";
import { SelectComponent, SelectConfig } from "./component/Select";
import { Option } from "../view";

type ConfigType = {
	activate: boolean,
	/**
	 * 选择合成次数或阈值
	 * number: 合成次数
	 * threshold: (当前可合成上限)的百分比
	 */
	select: "number" | "threshold",
	val: number
}

/**
 * // TODO 判断合成羊皮纸科技是否已解锁
 */
class 打猎后合成羊皮纸 {
	index = 14;
	panel = "合成";
	name = "打猎后合成羊皮纸";
	description = { 
		activate: "派出猎人后，会自动将毛皮合成为羊皮纸",
		deactivate: ""
	};
	flag = "合成羊皮纸-打猎后";
	crossSaver = true;
	#config = {
		activate: false,
		val: 0,
		select: "number"
	}
	#numInput?: NumInputComponent;
	#select: SelectComponent = new SelectComponent(this.flag, [
        {value: "number", name: "次"},
        {value: "threshold", name: "%"},
	]);
	#loadHtml(callback: (config: ConfigType, justUpdate?: boolean) => void): void {
		let hasDe = false;
		if(this.#config.select === "number") {
			this.#numInput = new NumInputComponent(this.flag, {min: 0, step: 1, label: "次"});
		} else if(this.#config.select === "threshold") {
			this.#numInput = new NumInputComponent(this.flag, {min: 0, max: 100, step: 1, label: "%", prelabel: "可合成次数"});
			hasDe = true;
		}
		const container = $(`#${Option.ID_PREFIX}${this.flag}`);
		container.empty();
		container.html(this.#numInput!.html(this.#config.val) + (hasDe ? "的" : ""));
		this.#numInput!.bind((val) => {
			if(val > 0) {
				if(!this.#config.activate) {
					this.#config.activate = true;
					const event = Moe.getInstance().event;
					event.on.hunt(this.flag, () => {
						this.script();
					});
				};
				this.#config.val = val;
			} else {
				const event = Moe.getInstance().event;
				event.off.hunt(this.flag);
				this.#config.activate = false;
				this.#config.val = 0;
			}
			callback(JSON.parse(JSON.stringify(this.#config)));
		});
	};
	// 打猎后自动合成(可合成次数)[number][次/%]羊皮纸
	html(config: ConfigType): string {
		if(config) this.#config = config;
		return `打猎后自动合成<span id="${Option.ID_PREFIX}${this.flag}"></span>
		${this.#select.html({activate: true, select: this.#config.select})}羊皮纸`;
	};
	bind(callback: (config: ConfigType, justUpdate?: boolean) => void): void {
		this.#loadHtml(callback);
		if(this.#config.activate) {
			const event = Moe.getInstance().event;
			event.on.hunt(this.flag, () => {
				this.script();
			});
		}
		this.#select.bind((data: SelectConfig) => {
			const select = (data as {activate: true, select: "number" | "threshold"}).select!;
			if(select === this.#config.select) return;
			this.#config.select = select;
			callback(JSON.parse(JSON.stringify(this.#config)), true);
			this.#loadHtml(callback);
		});
	};
	#from: "furs" = "furs";
	#to = "parchment";
	/**
	 * 执行合成羊皮纸
	 * @returns 
	 */
	script(): boolean {
		if(!this.#config.activate) return false;
		const game = Moe.getInstance().game;
		// 判断合成条件是否达成
		const select = this.#config.select;
		const val = this.#config.val!;
		log.debug("打猎后合成羊皮纸: ", this.#config);
		if(select === "threshold") {
			// 合成可合成次数[val]%的羊皮纸
			const all = game.workshop.getCraftAllCount(this.#to);
			if(all === 0) return false;
			const time = Math.floor(all * (val / 100));
			let result = false;
			if(time > 0) {
				result = game.workshop.craft(this.#to, time, true, true, false);
			}
			moe.debug(`本次打猎后，可合成羊皮纸${all}次，尝试合成${time}次(${val}%)羊皮纸`);
			return result;
		} else if(select === "number") {
			const cnVal = game.resPool.get(this.#from).value.toFixed(2);
			const result = game.workshop.craft(this.#to, val, true, true, false);
			moe.debug(`本次打猎后，毛皮数量为${cnVal}，尝试合成${val}次羊皮纸`);
			return result;
		}
		return false;
	};
}
const option = new 打猎后合成羊皮纸();

export default option;
