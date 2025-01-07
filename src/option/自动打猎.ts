import { OptionConfig, regiterOption, Period, LOG_PREFIX, MoeResourceInfo, getResourceInfo, logMoe } from "../view";

const hunt打猎: OptionConfig = {
	panel: "基本",
	name: "自动打猎",
	description: {
		activate: "喵力达到95%时自动打猎",
		deactivate: "停止自动打猎"
	},
	flag: "打猎",
	script: function (): boolean {
		const ri: MoeResourceInfo = getResourceInfo("喵力") as MoeResourceInfo;
		if(ri.maxValue === 0) logMoe(`${LOG_PREFIX}无法获取最大喵力大小。`)
		const rate = ri.value / ri.maxValue;
		if(rate < 0.95) return false;
		// 执行自动打猎
		$("#fastHuntContainerCount").click()
		return true;
	},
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

regiterOption(hunt打猎);
