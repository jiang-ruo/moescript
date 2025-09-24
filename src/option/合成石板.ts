/**
 * @author XiaoLOrange
 * @time 2025.08.19
 * @title
 */
import { getLogger } from "../util/logger";
// const log = getLogger("option/合成石板", "console");
const moe = getLogger("option/合成石板", "moe");
import { Moe } from "../moe";
import { timeobj } from "../util/time";
import { Option } from "../view";
import { NumInputComponent } from "./component/NumInput";
import { SelectComponent } from "./component/Select";


type ConfigType = {
	activate: boolean,
	select: "time" | "threshold" | "number",
	selectVal: number,
	lastSelectTime: number, // 上一次设置可合成次数时，设置的值，如果是第一次选择，则代表默认值
	lastSelectThreshold: number, // 上一次设置猫薄荷阈值时，设置的值，如果是第一次选择，则代表默认值
	lastSelectNumber: number, // 上一次设置猫薄荷数量时，设置的值，如果是第一次选择，则代表默认值
	unit: "threshold" | "number",
	unitVal: number,
	lastUnitThreshold: number, // 上一次设置合成数量时，设置的值，如果是第一次选择，则代表默认值
	lastUnitNumber: number, // 上一次设置合成次数时，设置的值，如果是第一次选择，则代表默认值
}

class description {
	#selected: () => "time" | "threshold" | "number";
	#sval: () => number;
	#unit: () => "threshold" | "number";
	#uval: () => number;
	constructor(selected: () => "time" | "threshold" | "number",
	sval: () => number,
	unit: () => "threshold" | "number",
	uval: () => number) {
		this.#selected = selected;
		this.#sval = sval;
		this.#unit = unit;
		this.#uval = uval;
	};
	get activate(): string {
		const unitMap = {
			threshold: "%",
			number: "次",
		}
		const uval = this.#uval() + unitMap[this.#unit()];
		const selected = this.#selected();
		const sval = this.#sval();
		if(selected === "time") {
			return `可合成${sval}次石板时，合成${uval}石板`;
		} else if(selected === "threshold") {
			return `木材达到${sval}%时，合成${uval}石板`;
		} else if(selected === "number") {
			return `木材达到${sval}个时，合成${uval}石板`;
		}
		throw new Error("未设置合成石板方式");
	};
	deactivate = "停止自动合成石板";
}

class 合成石板 implements Option {
	index = 3;
    panel: string = "合成";
    name: string = "自动合成石板";
	flag: string = "合成石板";
	crossSaver = true;
    #config: ConfigType = {
		activate: false,
		select: "threshold",
		selectVal: 95,
		lastSelectTime: 1,
		lastSelectThreshold: 95,
		lastSelectNumber: 100,
		unit: "number",
		unitVal: 1,
		lastUnitThreshold: 95,
		lastUnitNumber: 1,
	};
    description = new description(() => this.#config.select,
	() => this.#config.selectVal,
	() => this.#config.unit,
	() => this.#config.unitVal!);
	// 猫薄荷判断
	#sourceNum?: NumInputComponent;
	#span?: JQuery<HTMLSpanElement>;
	// 合成数量判断
	#generateNum?: NumInputComponent;
	#generateSelect: SelectComponent<"threshold" | "number"> = new SelectComponent([
        {value: "threshold", name: "%"},
        {value: "number", name: "次"},
	])
	// [--/可合成次数/矿物数量/矿物阈值]达到[number](次/个/%)时，合成(猫薄荷上限)[number][次/%]石板
	#loadHtml(callback: (config?: ConfigType, option?: {justUpdate?: boolean}) => void): void {
		if(!this.#config.activate) return;
		const container = this.#span!;
		container.empty();
		if(this.#config.select === "time") {
			this.#sourceNum = new NumInputComponent({min: 1, step: 1, label: "次"});
		} else if(this.#config.select === "threshold") {
			this.#sourceNum = new NumInputComponent({min: 1, max: 100, step: 1, label: "%"});
		} else if(this.#config.select === "number") {
			this.#sourceNum = new NumInputComponent({min: 1, step: 1, label: "个"});
		}
		if(this.#config.unit === "threshold") {
			this.#generateNum = new NumInputComponent({min: 1, step: 1, prelabel: "最大可合成次数"});
		} else if(this.#config.unit === "number") {
			this.#generateNum = new NumInputComponent({min: 1, step: 1});
		}
		const sourceNum = this.#sourceNum!.create(this.#config.selectVal, (val: number) => {
			this.#config.selectVal = val;
			callback(JSON.parse(JSON.stringify(this.#config)));
		});
		const generateNum = this.#generateNum!.create(this.#config.unitVal, (val: number) => {
			this.#config.unitVal = val;
			callback(JSON.parse(JSON.stringify(this.#config)));
		});
		const generateSelect = this.#generateSelect.create(this.#config.unit, (select: "threshold" | "number") => {
			if(this.#config.unit === select) return;
			if(this.#config.unit === "threshold") {
				this.#config.lastUnitThreshold = this.#config.unitVal;
			} else if(this.#config.unit === "number") {
				this.#config.lastUnitNumber = this.#config.unitVal;
			}
			if(select === "threshold") {
				this.#config.unitVal = this.#config.lastUnitThreshold;
			} else if(select === "number") {
				this.#config.unitVal = this.#config.lastUnitNumber;
			}
			this.#config.unit = select;
			callback(JSON.parse(JSON.stringify(this.#config)));
			this.#loadHtml(callback);
		});
		container.append("达到",
			sourceNum,
			"时，合成",
			generateNum,
			generateSelect,
			"石板")
	}
	#deactivate(): void {
		if(!this.#config.activate) return;
		this.#config.activate = false;
		this.#span!.empty();
		this.#sourceNum = undefined;
		if(this.#config.select === "time") {
			this.#config.lastSelectTime = this.#config.selectVal!;
		} else if(this.#config.select === "threshold") {
			this.#config.lastSelectThreshold = this.#config.selectVal!;
		} else if(this.#config.select === "number") {
			this.#config.lastSelectNumber = this.#config.selectVal!;
		}
		this.#generateNum = undefined;
	}
	/**
	 * ${this.name}${sourceSelectHtml}<span><span>
	 * @param config 
	 * @param callback 
	 * @returns 
	 */
	dom(config: ConfigType | undefined, callback: (config?: ConfigType, option?: { justUpdate?: boolean; }) => void): JQuery<HTMLElement> {
		if (config) this.#config = config;
		const select = new SelectComponent<"" | "time" | "threshold" | "number">([
			{value: "", name: ""},
			{value: "time", name: "可合成次数"},
			{value: "threshold", name: "矿物阈值"},
			{value: "number", name: "矿物数量"},
		]).create(config?.activate ? config.select : "", (select: "" | "time" | "threshold" | "number") => {
			if(!select) {
				this.#deactivate();
				this.#config.activate = false;
				callback(JSON.parse(JSON.stringify(this.#config)));
			} else {
				if(this.#config.activate && this.#config.select === select) return;
				if(this.#config.selectVal) {
					if(this.#config.select === "time") {
						this.#config.lastSelectTime = this.#config.selectVal;
					} else if(this.#config.select === "threshold") {
						this.#config.lastSelectThreshold = this.#config.selectVal;
					} else if(this.#config.select === "number") {
						this.#config.lastSelectNumber = this.#config.selectVal;
					}
				}
				if(select === "time") {
					this.#config.selectVal = this.#config.lastSelectTime;
				} else if(select === "threshold") {
					this.#config.selectVal = this.#config.lastSelectThreshold;
				} else if(select === "number") {
					this.#config.selectVal = this.#config.lastSelectNumber;
				}
				this.#config.activate = true;
				this.#config.select = select as "time" | "threshold" | "number";
				callback(JSON.parse(JSON.stringify(this.#config)));
				this.#loadHtml(callback);
			}
		});
		this.#span = $(`<span></span>`);
		if (config?.activate) this.#loadHtml(callback);
		const dom = $().add(document.createTextNode(this.name))
		.add(select)
		.add(this.#span);
		return dom;
	}
	period = timeobj.sec(30);
	#from: "minerals" = "minerals";
	#to = "slab";
	script() {
		if(!this.#config.activate) return false;
		const game = Moe.getInstance().game;
		// 判断合成条件是否达成
		let isdo = false;
		let msg = "";
		const select = this.#config.select;
		const sval = this.#config.selectVal!;
		if(select === "time") {
			const time = game.workshop.getCraftAllCount(this.#to);
			isdo = time >= sval;
			msg = `可合成次数(${time})已达到设定值(${sval})，`;
		} else if(select === "threshold") {
			const cn = game.resPool.get(this.#from);
			const threshold = +(cn.value / cn.maxValue * 100).toFixed(1);
			isdo = threshold >= sval;
			msg = `矿物数量(${threshold}%)达到阈值(${sval}%)，`;
		} else if(select === "number") {
			const cnVal = game.resPool.get(this.#from).value;
			isdo = cnVal >= sval;
			msg = `矿物数量(${cnVal})已达到设定值(${sval})，`;
		}
		if(!isdo) return false;
		// 合成条件达成，开始执行合成 
		const unit = this.#config.unit;
		const uval = this.#config.unitVal!;
		if(unit === "threshold") {
			const source = game.workshop.getCraft(this.#to);
			const price = game.workshop.getCraftPrice(source) as [{name: string, val: number}];
			const cnVal = game.resPool.get(this.#from).maxValue;
			// 计算上限可合成数量
			const maxTime = Math.floor(cnVal / price[0].val);
			const time = Math.floor(maxTime * (uval / 100));
			msg += `尝试合成${time}次(${uval}%)石板`;
			moe.debug(msg);
			return game.workshop.craft(this.#to, time, true, true, false);
		} else if(unit === "number") {
			msg += `尝试合成${uval}次石板`;
			moe.debug(msg);
			return game.workshop.craft(this.#to, uval, true, true, false);
		}
		return false;
	};
}

const option = new 合成石板();
export default option;