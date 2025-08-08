/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */

import { getLogger } from "../util/logger";
const log = getLogger("option/打猎", "console");
const moe = getLogger("option/打猎", "moe");
import { TechName } from "../kittensgame";
import { SelectOption, Option } from "../view";
import { timeobj } from "../util/time";
import { Moe } from "../moe";

class 打猎Description {
	#selected: () => string | undefined;
	#val: () => number | undefined;
	constructor(selected: () => string | undefined, val: () => number | undefined) {
		this.#selected = selected;
		this.#val = val;
	}
	get activate(): string {
		const selected = this.#selected();
		if(selected === undefined) return "";
		const val = this.#val();
		if(selected === "threshold") {
			return `喵力达到${val}%时自动打猎`;
		} else if(selected === "number") {
			return `可派出${val}次猎人时自动打猎`;
		}
		throw new Error("未设置打猎方式");
	};
	deactivate = "停止自动打猎";
}

type ActivateType = {
	/**
	 * 选项是否激活
	 */
	activate: boolean;
	/**
	 * 选中的打猎方式
	 * "threshold" | "number"
	 */
	select?: string;
	/**
	 * 设置的数值
	 * - 当选中"threshold"时，表示喵力阈值百分比
	 * - 当选中"number"时，表示打猎次数
	 */
	val?: number;
	/**
	 * 上次的喵力阈值
	 * - 当选中"threshold"时，表示上次设置的喵力阈值
	 */
	lastThreshold?: number;
	/**
	 * 上次的打猎次数
	 * - 当选中"number"时，表示上次设置的打猎次数
	 */
	lastNumber?: number;
};

const DEFAULT_ACTIVATE: ActivateType = Object.freeze({
	activate: false,
	lastThreshold: 95,
	lastNumber: 1,
});

/**
 * // TODO 添加指定打猎次数功能
 */
class 打猎 extends SelectOption {
	index?: number;
	panel = "杂项";
	name: string = "自动打猎";
	condition = {
		// 箭术
		science: ["archery"] as TechName[]
	};
	flag: string = "打猎";

	#config: ActivateType = {activate: false};
	description = new 打猎Description(() => this.#config?.select, () => this.#config?.val);
	options: { value: string; name: string; }[] = [
		{ value: "threshold", name: "按喵力阈值" },
		{ value: "number", name: "按打猎次数" }
	];
	#inputContainer = `<span id="${Option.ID_PREFIX}${this.flag}-val" style="margin-left:4px;"></span>`;
	html(activate?: ActivateType): string {
		log.debug("打猎.html:activate参数:", activate);
		this.#config = activate ? JSON.parse(JSON.stringify(activate)) : JSON.parse(JSON.stringify(DEFAULT_ACTIVATE));
		
		const html = super.html(activate);

		return html + this.#inputContainer;
	};
	/**
	 * 根据选择事件修改inputHtml
	 */
	#select(callback: (activate: ActivateType) => void): void {
		// 清空inputContainer
		$(`#${Option.ID_PREFIX}${this.flag}-val`).empty();
		if(!this.#config.activate) return;

		log.debug("渲染打猎数字框，配置: ", this.#config)
		// 在html后添加一个数字输入框，根据activate?.activate设置其激活状态。
		// 根据activate?.val设置其值
		// 当selected为threshold时，取值为1-100
		// 当selected为number时，取值为>0
		const inputMin = 1;
		const inputMax = this.#config.select === "threshold" ? 100 : "";
		const inputStep = 1;
		const inputValue = this.#config.val!.toString();
		const inputPlaceholder = this.#config.select === "threshold" ? "1-100" : "≥1";
		const range = this.#config.select === "threshold" ? `[${inputMin}, ${inputMax}]` : `[${inputMin}, +∞]`;

		const inputHtml = `
			<input 
				type="number"
				style="width:60px; margin-left:8px;" 
				min="${inputMin}" 
				${inputMax ? `max="${inputMax}"` : ""} 
				step="${inputStep}" 
				value="${inputValue}" 
				placeholder="${inputPlaceholder}" 
			>${range}
		`;
		$(`#${Option.ID_PREFIX}${this.flag}-val`).html(inputHtml);
		// 给input元素绑定修改事件
		$(`#${Option.ID_PREFIX}${this.flag}-val input`).on("change", (e) => {
			log.debug("input change");
			const value = $(e.target).val();
			if(value === "") return;
			const val = Number(value);
			// 检测value是否在范围内
			const isLegal = val >= inputMin && (inputMax ? val <= inputMax : true);
			log.debug("isLegal:", isLegal);
			log.debug("val:", val);
			log.debug("inputMin:", inputMin);
			log.debug("inputMax:", inputMax);
			if(isLegal) {
				this.#config.val = val;
				callback(JSON.parse(JSON.stringify(this.#config)));
			}
		});
	}
	bind(callback: (activate: ActivateType) => void): void {
		this.#select(callback);
		super.bind((activate: ActivateType) => {
			// TODO 检查是否处于和平主义挑战（该挑战禁止打猎），如果是则进行提示。game.challenges.isActive("pacifism") === true
			// 选项发生改变
			// 判断之前的选项，并将val保存到历史值中
			if(this.#config.select === "threshold") {
				this.#config.lastThreshold = this.#config.val;
			} else if(this.#config.select === "number") {
				this.#config.lastNumber = this.#config.val;
			}
			// 更新select和value数据
			if(!activate.activate) {
				delete this.#config.select;
			} else {
				if(activate.select === "threshold") {
					this.#config.val = this.#config.lastThreshold;
				} else if(activate.select === "number") {
					this.#config.val = this.#config.lastNumber;
				}
			}
			// 将activate的内容覆盖到this.#config
			this.#config = {...this.#config, ...activate};
			log.debug("打猎.bind:this.#config:", this.#config);
			// 刷新inputContainer
			this.#select(callback);
			callback(JSON.parse(JSON.stringify(this.#config)));
		})
	}
	period = timeobj.min(1);
	/**
	 * TODO 计算喵力占喵力上限的百分比resMap[manpower] = res.value / res.maxValue
	 * TODO 后续添加一个选项，用于平衡贸易和打猎
	 */
	script = () => {
		if(!this.#config.activate) return false;
		const game = Moe.getInstance().game;
		const res = game.resPool.get("manpower");
		const val = this.#config.val!;
		const huntNum = Math.floor(res.value / 100);
		let isdo = false;
		let msg = "";
		if(this.#config.select === "threshold") {
			const threshold: number = +(res.value / res.maxValue * 100).toFixed(1);
			log.debug(`当前喵力阈值: ${threshold}`)
			isdo = threshold >= val;
			msg = `喵力(${threshold}%)达到阈值(${val}%)，执行打猎`;
		} else {
			isdo = huntNum >= val;
			msg = `可打猎次数(${huntNum})已达到设定值(${val})，执行打猎`;
		}
		if(isdo) {
			moe.debug(msg);
			// 指定次数进行打猎
			// Moe.getInstance().event.hunt(huntNum);
			game.village.huntAll();
		}
		return true;
	};
	
}

const option = new 打猎();
export default option;