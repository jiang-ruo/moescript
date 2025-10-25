/**
 * @author XiaoLOrange
 * @time 2025.09.17
 * @title
 */
import { getLogger } from "../../util/logger";
// const log = getLogger("option/合成木梁", "console");
const moe = getLogger("option/合成木梁", "moe");
import {Condition, Option} from "../../view";
import {timeobj} from "../../util/time.ts";
import {ResourceName} from "../../kittensgame";
import {SelectComponent} from "../component/Select.ts";
import {NumInputComponent} from "../component/NumInput.ts";
import {Moe} from "../../moe.ts";
// import { QueueFunction } from "../../queue";

type ConfigType = {
	activate: boolean,
	select: "time" | "threshold" | "number", // 按可合成次数、按原料阈值、按原料数量
	from?: ResourceName,	// 选择的判断材料，当select为threshold或number时，from生效
	lastSelectTime: number, // 上一次设置的可合成次数
	lastSelectThreshold: number, // 上一次设置的原料阈值
	lastSelectNumber: number, // 上一次设置的原料数量
	unit: "threshold" | "number", // 按百分比合成、按次数合成
	lastUnitThreshold: number, // 上一次设置的合成百分比
	lastUnitNumber: number, // 上一次设置的合成次数
}

type JudgeSelectType = {
	value: string,
	name: string,
	hc_type?: "threshold" | "number",
	hc_res?: ResourceName
}

abstract class 合成 extends Option {
	index?: number;
	panel = "合成";
	name: string;
	flag: string;

	crossSaver = true;
	condition?: Condition;

	from: ResourceName[];
	to: ResourceName;

	/**
	 * 原材料的选择框
	 * 例：合成钢的方式有铁/煤，
	 * 则该选择框有
	 * 1. 可合成次数
	 * 2. 铁数量
	 * 3. 铁阈值
	 * 4. 煤数量
	 * 5. 煤阈值
	 */
	judgeSelect: SelectComponent<string, JudgeSelectType>;

	/**
	 * 负责范围为
	 * 达到[number] % [1, 100]时，
	 */
	judgeNumber: NumInputComponent = new NumInputComponent({prelabel: "达到", min: 1, step: 1, suflabel: `时，`})

	/**
	 * 负责范围为
	 * 合成最大可合成次数[number][1, 100]
	 */
	toNumber: NumInputComponent = new NumInputComponent({min: 1, step: 1});
	/**
	 * 负责范围为
	 * [%/次]的钢
	 */
	toUnit: SelectComponent<"threshold" | "number"> = new SelectComponent([
		{value: "threshold", name: "%"},
		{value: "number", name: "次"},
	]);
	constructor(from: ResourceName[], to: ResourceName) {
		super();
		this.from = from;
		this.to = to;
		const toname = this._res2name(this.to);
		this.name = `自动合成${toname}`;
		this.flag = `合成${toname}`;
		// [this.name][JudgeSelect]达到[JudgeNumber]，合成[toNumber][次/%(toUnit)]的[label(this.to)]
		const jsopts: JudgeSelectType[] = [
			{value: "", name: ""},
			{value: "time", name: "可合成次数"},
		]
		for (let ori of this.from) {
			const oriname = this._res2name(ori);
			jsopts.push({value: `threshold_${ori}`, name: `${oriname}阈值`, hc_type: "threshold", hc_res: ori});
			jsopts.push({value: `number_${ori}`, name: `${oriname}数量`, hc_type: "number", hc_res: ori});
		}
		this.judgeSelect = new SelectComponent<string, JudgeSelectType>(jsopts);
		this.toUnit.update.label = toname;
	}

	protected _res2name(res: ResourceName): string {
		switch (res) {
			case "catnip": return "猫薄荷";
			case "wood": return "木材";
			// case "beam": return "木梁";
			// case "steel": return "钢";
			// case "coal": return "煤";
		}
		throw new Error("资源值未映射: " + res);
	}
	description = {
		_activate: (): string => {
			const uval = this.toNumber.val;
			const unit = this._config.unit === "threshold" ? "%" : "次";
			const sval = this.judgeNumber.val;
			const tname = this._res2name(this.to);
			if (this._config.select === "time") {
				return `可合成${sval}次${tname}时，合成${uval}${unit}${tname}`
			} else {
				const fname = this._res2name(this._config.from!)
				return `${fname}数量达到${sval}${unit}时，合成${uval}${unit}${tname}`
			}
			throw new Error(`未设置${tname}合成方式`);
		},
		get activate() {
			return this._activate();
		},
		_deactivate: (): string => {
			return `停止${this.name}`;
		},
		get deactivate() {
			return this._deactivate();
		},
	};

	protected _config: ConfigType = {
		activate: false,
		select: "threshold",
		from: undefined,
		lastSelectTime: 1,
		lastSelectThreshold: 95,
		lastSelectNumber: 100,
		unit: "number",
		lastUnitThreshold: 95,
		lastUnitNumber: 1,
	};
	dom(config: ConfigType | undefined, callback: (config?: ConfigType, option?: { justUpdate?: boolean }) => void): JQuery<HTMLElement> {
		if (config) this._config = config;
		const cb = () => {
			config = JSON.parse(JSON.stringify(this._config));
			callback(config);
		}
		// 设置配置的默认值
		if (!this._config.from) this._config.from = this.from[0];
		this._update.judgeNumber();
		this._update.toNumber();
		if (this._config.activate) {
			this._activate();
		} else {
			this._deactivate();
		}

		// 设置judgeSelect的初始值
		const activate = this._config.activate ? `${this._config.select}_${this._config.from}` : undefined;
		const judgeSelect = this.judgeSelect.create(activate, (selected, option) => {
			if (!selected) {
				if (!this._config.activate) return;
				// 选项切换为关闭状态
				this._deactivate();
				this._config.activate = false;
				cb();
				return;
			}
			// 选项激活
			if (this._config.activate) {
				// 判断选项是否修改，没修改则直接return
				if (this._config.select === "time" && selected === "time") return;
				const sd = `${option!.hc_type}_${option!.hc_res}`;
				if (this._config.select === sd) return;
			}
			if (selected === "time") {
				this._config.select = selected;
			} else {
				this._config.select = option!.hc_type!;
				this._config.from = option!.hc_res;
			}
			this._update.judgeNumber();
			this._activate();
			this._config.activate = true;
			cb();
		});
		// 设置judgeNumber的初始值
		const jnval = this._config.select === "time" ? this._config.lastSelectTime : this._config.select === "threshold" ? this._config.lastSelectThreshold : this._config.lastSelectNumber;
		const judgeNumber = this.judgeNumber.create(jnval, val => {
			if (this._config.select === "time") {
				this._config.lastSelectTime = val;
			} else if (this._config.select === "threshold") {
				this._config.lastSelectThreshold = val;
			} else if (this._config.select === "number") {
				this._config.lastSelectNumber = val;
			}
			cb();
		})
		// 设置toNumber的初始值
		const tnval = this._config.unit === "threshold" ? this._config.lastUnitThreshold : this._config.lastUnitNumber;
		const toNumber = this.toNumber.create(tnval, val => {
			if (this._config.unit === "threshold") {
				this._config.lastUnitThreshold = val;
			} else if (this._config.unit === "number") {
				this._config.lastUnitNumber = val;
			}
			cb();
		})
		// 设置toUnit的初始值
		const toUnit = this.toUnit.create(this._config.unit, selected => {
			if (this._config.unit === selected) return;
			this._config.unit = selected;
			this._update.toNumber();
			cb();
		})
		const container = $()
			.add(document.createTextNode(this.name))
			.add(judgeSelect)
			.add(judgeNumber)
			.add(toNumber)
			.add(toUnit);

		return container;
	}

	/**
	 * 根据this.#config更新对应组件的数据
	 * @private
	 */
	protected _update = {
		judgeNumber: () => {
			if (this._config.select === "time") {
				this.judgeNumber.update.max = undefined;
				this.judgeNumber.update.label = "次";
				this.judgeNumber.val = this._config.lastSelectTime
			} else if (this._config.select === "threshold") {
				this.judgeNumber.update.max = 100;
				this.judgeNumber.update.label = "%";
				this.judgeNumber.val = this._config.lastSelectThreshold;
			} else if (this._config.select === "number") {
				this.judgeNumber.update.max = undefined;
				this.judgeNumber.update.label = "个";
				this.judgeNumber.val = this._config.lastSelectNumber;
			}
		},
		toNumber: () => {
			if (this._config.unit === "threshold") {
				this.toNumber.update.max = 100;
				this.toNumber.update.prelabel = "合成最大可合成次数";
				this.toNumber.val = this._config.lastUnitThreshold;
			} else if (this._config.unit === "number") {
				this.toNumber.update.max = undefined;
				this.toNumber.update.prelabel = "合成";
				this.toNumber.val = this._config.lastUnitNumber;
			}
		}
	}

	protected _activate(){
		this.judgeNumber.$dom.show();
		this.toNumber.$dom.show();
		this.toUnit.$dom.show();
	}

	protected _deactivate() {
		this.judgeNumber.$dom.hide();
		this.toNumber.$dom.hide();
		this.toUnit.$dom.hide();
	}

	period = timeobj.sec(30);

	script = (): boolean => {
		if (!this._config.activate) return false;
		const game = Moe.getInstance().game;
		// 判断合成条件是否达成
		let isdo = false;
		let msg = "";
		const select = this._config.select;
		const sval = this.judgeNumber.val;
		if (select === "time") {
			// 可合成次数
			const time = game.workshop.getCraftAllCount(this.to);
			isdo = time >= sval;
			msg = `可合成次数(${time})已达到设定值(${sval})，`;
		} else if (select === "threshold") {
			const cn = game.resPool.get(this._config.from!);
			const threshold = +(cn.value / cn.maxValue * 100).toFixed(1);
			isdo = threshold >= sval;
			msg = `${this._res2name(this._config.from!)}数量(${threshold}%)达到阈值(${sval}%)，`;
		} else if (select === "number") {
			const cnVal = game.resPool.get(this._config.from!).value;
			isdo = cnVal >= sval;
			msg = `${this._res2name(this._config.from!)}数量(${cnVal})已达到设定值(${sval})，`;
		}
		if (!isdo) return false;
		// 合成条件达成，开始执行合成
		const unit = this._config.unit;
		const uval = this.toNumber.val;
		if(unit === "threshold") {
			const source = game.workshop.getCraft(this.to);
			const prices = game.workshop.getCraftPrice(source) as [{name: "coal", val: number}, {name: "iron", val: number}];
			// 计算上限可合成数量
			const maxs: number[] = []
			for (let price of prices) {
				const val = game.resPool.get(price.name).maxValue;
				maxs.push(Math.floor(val / price.val));
			}
			const maxTime = Math.min(...maxs);
			const time = Math.floor(maxTime * (uval / 100));
			msg += `尝试合成${time}次(${uval}%)${this._res2name(this.to)}`;
			moe.debug(msg);
			return game.workshop.craft(this.to, time, true, true, false);
		} else if(unit === "number") {
			msg += `尝试合成${uval}次${this._res2name(this.to)}`;
			moe.debug(msg);
			return game.workshop.craft(this.to, uval, true, true, false);
		}
		return false;
	}
}

export {合成}
