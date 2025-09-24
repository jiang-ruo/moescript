/**
 * @author XiaoLOrange
 * @time 2025.08.19
 * @title
 */
import { getLogger } from "../util/logger";
// const log = getLogger("option/合成钢", "console");
const moe = getLogger("option/合成钢", "moe");
import { Moe } from "../moe";
import { timeobj } from "../util/time";
import { Option } from "../view";
import { NumInputComponent } from "./component/NumInput";
import { SelectComponent } from "./component/Select";


type ConfigType = {
	activate: boolean,
	select: "time" | "ironThreshold" | "ironNumber" | "coalThreshold" | "coalNumber",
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
	#selected: () => "time" | "ironThreshold" | "ironNumber" | "coalThreshold" | "coalNumber";
	#sval: () => number;
	#unit: () => "threshold" | "number";
	#uval: () => number;
	constructor(selected: () => "time" | "ironThreshold" | "ironNumber" | "coalThreshold" | "coalNumber",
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
			return `可合成${sval}次钢时，合成${uval}钢`;
		} else if(selected === "ironThreshold") {
			return `铁矿达到${sval}%时，合成${uval}钢`;
		} else if(selected === "ironNumber") {
			return `铁矿达到${sval}个时，合成${uval}钢`;
		} else if(selected === "coalThreshold") {
			return `煤矿达到${sval}%时，合成${uval}钢`;
		} else if(selected === "coalNumber") {
			return `煤矿达到${sval}个时，合成${uval}钢`;
		}
		throw new Error("未设置合成钢方式");
	};
	deactivate = "停止自动合成钢";
}

class 合成钢 implements Option {
	index = 5;
    panel: string = "合成";
    name: string = "自动合成钢";
	flag: string = "合成钢";
	crossSaver = true;
    #config: ConfigType = {
		activate: false,
		select: "coalThreshold",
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
	// [--/可合成次数/铁矿数量/铁矿阈值/煤矿数量/煤矿阈值]达到[number](次/个/%)时，合成(铁矿上限)[number][次/%]钢
	#loadHtml(callback: (activate: ConfigType) => void): void {
		if(!this.#config.activate) return;
		const container = this.#span!;
		container.empty();
		if(this.#config.select === "time") {
			this.#sourceNum = new NumInputComponent({min: 1, step: 1, label: "次"});
		} else if(this.#config.select === "ironThreshold" || this.#config.select === "coalThreshold") {
			this.#sourceNum = new NumInputComponent({min: 1, max: 100, step: 1, label: "%"});
		} else if(this.#config.select === "ironNumber" || this.#config.select === "coalNumber") {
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
			"钢")
	}
	#deactivate(): void {
		if(!this.#config.activate) return;
		this.#config.activate = false;
		this.#span!.empty();
		this.#sourceNum = undefined;
		if(this.#config.select === "time") {
			this.#config.lastSelectTime = this.#config.selectVal!;
		} else if(this.#config.select === "ironThreshold" || this.#config.select === "coalThreshold") {
			this.#config.lastSelectThreshold = this.#config.selectVal!;
		} else if(this.#config.select === "ironNumber" || this.#config.select === "coalNumber") {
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
		const select = new SelectComponent<"" | "time" | "ironThreshold" | "ironNumber" | "coalThreshold" | "coalNumber">([
			{value: "", name: ""},
			{value: "time", name: "可合成次数"},
			{value: "ironThreshold", name: "铁矿阈值"},
			{value: "ironNumber", name: "铁矿数量"},
			{value: "coalThreshold", name: "煤矿阈值"},
			{value: "coalNumber", name: "煤矿数量"},
		]).create(config?.activate ? config.select : "", (select: "" | "time" | "ironThreshold" | "ironNumber" | "coalThreshold" | "coalNumber") => {
			if(!select) {
				this.#deactivate();
				this.#config.activate = false;
				callback(JSON.parse(JSON.stringify(this.#config)));
			} else {
				if(this.#config.activate && this.#config.select === select) return;
				if(this.#config.selectVal) {
					if(this.#config.select === "time") {
						this.#config.lastSelectTime = this.#config.selectVal;
					} else if(this.#config.select === "ironThreshold" || this.#config.select === "coalThreshold") {
						this.#config.lastSelectThreshold = this.#config.selectVal;
					} else if(this.#config.select === "ironNumber" || this.#config.select === "coalNumber") {
						this.#config.lastSelectNumber = this.#config.selectVal;
					}
				}
				if(select === "time") {
					this.#config.selectVal = this.#config.lastSelectTime;
				} else if(select === "ironThreshold" || select === "coalThreshold") {
					this.#config.selectVal = this.#config.lastSelectThreshold;
				} else if(select === "ironNumber" || select === "coalNumber") {
					this.#config.selectVal = this.#config.lastSelectNumber;
				}
				this.#config.activate = true;
				this.#config.select = select as "time" | "ironThreshold" | "ironNumber" | "coalThreshold" | "coalNumber";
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
	#fromIron: "iron" = "iron";
	#fromCoal: "coal" = "coal";
	#to = "steel";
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
		} else if(select === "ironThreshold") {
			const cn = game.resPool.get(this.#fromIron);
			const threshold = +(cn.value / cn.maxValue * 100).toFixed(1);
			isdo = threshold >= sval;
			msg = `铁矿数量(${threshold}%)达到阈值(${sval}%)，`;
		} else if(select === "ironNumber") {
			const cnVal = game.resPool.get(this.#fromIron).value;
			isdo = cnVal >= sval;
			msg = `铁矿数量(${cnVal})已达到设定值(${sval})，`;
		} else if(select === "coalThreshold") {
			const cn = game.resPool.get(this.#fromCoal);
			const threshold = +(cn.value / cn.maxValue * 100).toFixed(1);
			isdo = threshold >= sval;
			msg = `煤矿数量(${threshold}%)达到阈值(${sval}%)，`;
		} else if(select === "coalNumber") {
			const cnVal = game.resPool.get(this.#fromCoal).value;
			isdo = cnVal >= sval;
			msg = `煤矿数量(${cnVal})已达到设定值(${sval})，`;
		}
		if(!isdo) return false;
		// 合成条件达成，开始执行合成 
		const unit = this.#config.unit;
		const uval = this.#config.unitVal!;
		if(unit === "threshold") {
			const source = game.workshop.getCraft(this.#to);
			const price = game.workshop.getCraftPrice(source) as [{name: "coal", val: number}, {name: "iron", val: number}];
			const ironPrice = price.find(item => item.name === "iron")?.val as number;
			const coalPrice = price.find(item => item.name === "coal")?.val as number;
			const ironVal = game.resPool.get(this.#fromIron).maxValue;
			// 计算上限可合成数量
			const ironMax = Math.floor(ironVal / ironPrice);
			const coalVal = game.resPool.get(this.#fromCoal).maxValue;
			const coalMax = Math.floor(coalVal / coalPrice);
			const maxTime = Math.min(ironMax, coalMax);
			const time = Math.floor(maxTime * (uval / 100));
			msg += `尝试合成${time}次(${uval}%)钢`;
			moe.debug(msg);
			return game.workshop.craft(this.#to, time, true, true, false);
		} else if(unit === "number") {
			msg += `尝试合成${uval}次钢`;	
			moe.debug(msg);
			return game.workshop.craft(this.#to, uval, true, true, false);
		}
		return false;
	};
}

const option = new 合成钢();
export default option;