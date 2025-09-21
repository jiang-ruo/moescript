/**
 * @author XiaoLOrange
 * @time 2025.08.19
 * @title
 */
import { getLogger } from "../util/logger";
const log = getLogger("option/合成木材", "console");
const moe = getLogger("option/合成木材", "moe");
import { Moe } from "../moe";
import { timeobj } from "../util/time";
import { Option } from "../view";
import { NumInputComponent } from "./component/NumInput";
import { SelectComponent, SelectConfig } from "./component/Select";
import { QueueRepeatable } from "../queue";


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
			return `可合成${sval}次木材时，合成${uval}木材`;
		} else if(selected === "threshold") {
			return `猫薄荷达到${sval}%时，合成${uval}木材`;
		} else if(selected === "number") {
			return `猫薄荷达到${sval}株时，合成${uval}木材`;
		}
		throw new Error("未设置合成木材方式");
	};
	deactivate = "停止自动合成木材";
}

class 合成木材 implements Option, QueueRepeatable {
	index = 1;
    panel: string = "合成";
    name: string = "自动合成木材";
	flag: string = "合成木材";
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
    #sourceSelect: SelectComponent = new SelectComponent(this.flag, [
        {value: "time", name: "可合成次数"},
        {value: "threshold", name: "猫薄荷阈值"},
        {value: "number", name: "猫薄荷数量"},
    ], {noneValue: true});
	// 合成数量判断
	#generateNum?: NumInputComponent;
	#generateSelect: SelectComponent = new SelectComponent(this.flag, [
        {value: "threshold", name: "%"},
        {value: "number", name: "次"},
	])
	// [--/可合成次数/猫薄荷数量/猫薄荷阈值]达到[number](次/株/%)时，合成(猫薄荷上限)[number][次/%]木材
	#loadHtml(callback: (activate: ConfigType, justUpdate?: boolean) => void): void {
		if(!this.#config.activate) return;
		const container = $(`#${Option.ID_PREFIX}${this.flag}`);
		container.empty();
		if(this.#config.select === "time") {
			this.#sourceNum = new NumInputComponent(this.flag, {min: 1, step: 1, label: "次"});
		} else if(this.#config.select === "threshold") {
			this.#sourceNum = new NumInputComponent(this.flag, {min: 1, max: 100, step: 1, label: "%"});
		} else if(this.#config.select === "number") {
			this.#sourceNum = new NumInputComponent(this.flag, {min: 1, step: 1, label: "株"});
		}
		if(this.#config.unit === "threshold") {
			this.#generateNum = new NumInputComponent(this.flag, {min: 1, step: 1, prelabel: "最大可合成次数"});
		} else if(this.#config.unit === "number") {
			this.#generateNum = new NumInputComponent(this.flag, {min: 1, step: 1});
		}
		const html = `达到${this.#sourceNum?.html(this.#config.selectVal)}时，
		合成${this.#generateNum?.html(this.#config.unitVal)}
		${this.#generateSelect.html({activate: true, select: this.#config.unit})}木材`;
		container.html(html);
		this.#sourceNum!.bind((val: number) => {
			this.#config.selectVal = val;
			callback(JSON.parse(JSON.stringify(this.#config)));
		});
		this.#generateNum!.bind((val: number) => {
			this.#config.unitVal = val;
			callback(JSON.parse(JSON.stringify(this.#config)));
		});
		this.#generateSelect.bind((data: SelectConfig) => {
			log.debug("合成木材", data);
			if(!data.activate) return;
			const select = data.select as "threshold" | "number";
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
	}
	#deactivate(): void {
		if(!this.#config.activate) return;
		this.#config.activate = false;
		$(`#${Option.ID_PREFIX}${this.flag}`).empty();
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
	html(activate?: ConfigType): string {
		if (activate) this.#config = activate;
		const sourceSelectHtml = this.#sourceSelect.html({activate: this.#config.activate, select: this.#config.select});
		return `${this.name}
		${sourceSelectHtml}
		<span id="${Option.ID_PREFIX}${this.flag}"><span>`;
	}
	bind(callback: (activate: ConfigType, justUpdate?: boolean) => void, activate?: ConfigType): void {
		if(activate?.activate) this.#loadHtml(callback);
		this.#sourceSelect.bind((data: SelectConfig) => {
			if(!data.activate) {
				this.#deactivate();
				this.#config.activate = false;
				callback(JSON.parse(JSON.stringify(this.#config)));
			} else {
				if(this.#config.activate && this.#config.select === data.select) return;
				if(this.#config.selectVal) {
					if(this.#config.select === "time") {
						this.#config.lastSelectTime = this.#config.selectVal;
					} else if(this.#config.select === "threshold") {
						this.#config.lastSelectThreshold = this.#config.selectVal;
					} else if(this.#config.select === "number") {
						this.#config.lastSelectNumber = this.#config.selectVal;
					}
				}
				if(data.select === "time") {
					this.#config.selectVal = this.#config.lastSelectTime;
				} else if(data.select === "threshold") {
					this.#config.selectVal = this.#config.lastSelectThreshold;
				} else if(data.select === "number") {
					this.#config.selectVal = this.#config.lastSelectNumber;
				}
				this.#config.activate = true;
				this.#config.select = data.select as "time" | "threshold" | "number";
				callback(JSON.parse(JSON.stringify(this.#config)));
				this.#loadHtml(callback);
			}

		});
	}
	period = timeobj.sec(30);
	#from: "catnip" = "catnip";
	#to = "wood";
	script() {
		if(!this.#config.activate) return false;
		const game = Moe.getInstance().game;
		// 判断合成条件是否达成
		let isdo = false;
		let msg = "";
		const select = this.#config.select;
		const sval = this.#config.selectVal!;
		if(select === "time") {
			const time = this.#getCraftCount();
			isdo = time >= sval;
			msg = `可合成次数(${time})已达到设定值(${sval})，`;
		} else if(select === "threshold") {
			const cn = game.resPool.get(this.#from);
			const threshold = +(cn.value / cn.maxValue * 100).toFixed(1);
			isdo = threshold >= sval;
			msg = `猫薄荷数量(${threshold}%)达到阈值(${sval}%)，`;
		} else if(select === "number") {
			const cnVal = game.resPool.get(this.#from).value;
			isdo = cnVal >= sval;
			msg = `猫薄荷数量(${cnVal})已达到设定值(${sval})，`;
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
			msg += `尝试合成${time}次(${uval}%)木材`;
			moe.debug(msg);
			return this.#craft(time);
		} else if(unit === "number") {
			msg += `尝试合成${uval}次木材`;
			moe.debug(msg);
			return this.#craft(uval);
		}
		return false;
	};
	/**
	 * 获取可合成次数
	 * @returns 可合成次数
	 */
	#getCraftCount(): number {
		const game = Moe.getInstance().game;
		const time = game.workshop.getCraftAllCount(this.#to);
		return time;
	}
	/**
	 * 合成num次木材
	 * @param num 
	 * @param forceAll 资源不足时是否退化为“尽可能合成全部”
	 * @returns 是否合成成功
	 */
	#craft(num: number, forceAll: boolean = true): boolean {
		const game = Moe.getInstance().game;
		return game.workshop.craft(this.#to, num, true, forceAll);
	}

	label = "木材";
	repeat = (t: number = 1): number => {
		if(t < 1) return 0;
		const time = this.#getCraftCount();
		if(time < 1) return 0;
		const min = Math.min(time, t);
		const rs =  this.#craft(min, false);
		return rs ? min : 0;
	};
	until = (num: number): boolean => {
		// 判断资源是否已经达标
		const game = Moe.getInstance().game;
		const val = game.resPool.get(this.#from).value;
		if(val >= num) return true;
		// 判断可合成次数
		const ctime = this.#getCraftCount();
		if(ctime < 1) return false;
		const subtraction = num - val;
		// 计算需要合成多少次
		const to = game.workshop.getCraft(this.#to);
		const price = game.workshop.getCraftPrice(to)[0];
		const time = Math.ceil(subtraction / price.val);
		this.#craft(time);
		// // 没有执行合成
		// if(!rs) return false;
		const nval = game.resPool.get(this.#from).value
		// 执行合成后，判断资源是否达到目标
		return nval >= num;
	};
}

const option = new 合成木材();
export default option;