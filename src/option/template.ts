import { moe } from "../moe";
import { GenerateType } from "../view";


class GenerateByPeriod implements moe.option.OptionConfig {
	// 允许任意添加字段
	[x: string]: any;

	protected from: string;
	protected to: string;

	constructor(from: string, to: string, period: moe.option.Period){
		this.from = from;
		this.to = to;
		this.period = period;
	}

	period: moe.option.Period;

	get panel(): string {
		return "合成"
	};

	get name(): string {
		return `${this.from}合成${this.to}`;
	}

	get description(): {activate: string, deactivate: string} {
		if(this.period === moe.option.Period.S0立即执行) {
			return {
				activate: `立即执行合成${this.to}(激活)`,
				deactivate: `立即执行合成${this.to}(关闭)`
			}
		}

		let p: string;
		switch (this.period) {
			case moe.option.Period.S5秒:
				p = "每5秒";
				break;
			case moe.option.Period.S15秒:
				p = "每15秒";
				break;
			case moe.option.Period.S30秒:
				p = "每30秒";
				break;
			case moe.option.Period.M1分钟:
				p = "每分钟";
				break;
			case moe.option.Period.M5分钟:
				p = "每5分钟";
				break;
			case moe.option.Period.H1小时:
				p = "每小时";
				break;
			default:
				throw new Error("未定义的时间周期")
		}
		return {
			activate: `${p}自动将所有${this.to}合成${this.from}`,
			deactivate: `停止自动合成${this.to}`
		}
	}

	get flag(): string {
		return `${this.from}合成${this.to}`;
	}

	async script(): Promise<boolean> {
		moe.log.console(`执行自动合成${this.to}`);
		moe.operate.generateResource(this.to, GenerateType.GT_ALL);
		return true;
	}

}

class GenerateByRatio extends GenerateByPeriod {

	#ratio: number;

	constructor(from: string, to: string, period: moe.option.Period, ratio: number){
		super(from, to, period);
		if(ratio <= 0 || ratio > 1) throw new Error("ratio must be in (0, 1]");
		this.#ratio = ratio;
	}

	get description(): {activate: string, deactivate: string} {
		return {
			activate: `将在${this.from}库存达到${this.#ratio * 100}%时自动合成${this.to}`,
			deactivate: `停止自动合成${this.to}`
		}
	}

	async script(): Promise<boolean> {
		const rate = moe.operate.getResourceRatio(this.from);
		if(rate === Infinity) {
			moe.log.game(`合成${this.to}时计算异常，无法获取原料【${this.from}】仓库大小。`)
			return false;
		}
		if(rate < this.#ratio) return false;
		moe.log.console(`检测到${this.from}储量达到${this.#ratio * 100}%，自动合成${this.to}`);
		moe.operate.generateResource(this.to, GenerateType.GT_ALL);
		return true;
	}

}

class TradeByRatio extends GenerateByPeriod {

	#ratio: number;
	// to中存放的是该物种的中文名称
	#to: moe.operate.SpecialEnum;

	constructor(from: "喵力" | "黄金", to: moe.operate.SpecialEnum, period: moe.option.Period, ratio: number){
		super(from, moe.operate.specialName(to), period);
		if(ratio <= 0 || ratio > 1) throw new Error("ratio must be in (0, 1]");
		this.#ratio = ratio;
		this.#to = to;
	}

	get panel(): string {
		return "贸易"
	};

	get name(): string {
		return `自动与${this.to}贸易`;
	}

	get flag(): string {
		return `自动与${this.to}贸易`;
	}

	get description(): {activate: string, deactivate: string} {
		return {
			activate: `${this.from}达到${this.#ratio * 100}%时自动与${this.to}交易`,
			deactivate: `停止自动与${this.to}贸易`
		}
	}

	async script(): Promise<boolean> {
		const rate = moe.operate.getResourceRatio(this.from);
		if(rate < this.#ratio) return false;
		moe.log.console(`检测到${this.from}储量达到${this.#ratio * 100}%，自动与${this.to}贸易`);
		moe.operate.tradeAll(this.#to);
		return true;
	}

}



export { GenerateByPeriod, GenerateByRatio, TradeByRatio }

