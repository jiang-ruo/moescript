import { moe } from "../moe";
import { OptionConfig, regiterOption, Period } from "../view";

const level: number = 0.95

const script = async function (): Promise<boolean> {
	const rate: number = moe.operate.getResourceRatio("喵力");
	if(rate < level) return false;
	moe.log.console(`检测到达到${level * 100}%，自动执行打猎。`);
	// 执行自动打猎
	$("#fastHuntContainerCount").click()
	return true;
}

const hunt打猎: OptionConfig = {
	panel: "基本",
	name: "自动打猎",
	description: {
		activate: `喵力达到${level * 100}%时自动打猎`,
		deactivate: "停止自动打猎"
	},
	flag: "打猎",
	script,
	/**
	 * 观测天空选项会持续30天(60秒)
	 * 但是当先前的天文事件未被观测时，新的天文事件仍有可能发生。
	 * 这会导致覆盖之前的事件，所以如果出现了天文事件，需要尽快处理。
	 * 
	 * 时间设定为5s，会有极小概率错过天文事件(两次天文事件产生在5s内)，实测错过概率< 1%
	 * 如果不像错过天文事件，可以将时间将时间改到3s内
	 */
	period: Period.M1分钟
}

const flag = hunt打猎.flag;

regiterOption(hunt打猎);

export { script, flag }
