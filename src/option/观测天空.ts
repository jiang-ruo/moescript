import { moe } from "../moe";
import { OptionConfig, regiterOption, Period } from "../view";

const seeSky观测天空gctk: OptionConfig = {
	panel: "基本",
	name: "自动观测天空",
	description: {
		activate: "出现天文事件时将会自动观测天空",
		deactivate: "停止自动观测天空"
	},
	flag: "观测天空",
	script: async function (): Promise<boolean> {
		const obsBtn = $("#observeBtn");
		// 判断obsBtn按钮是否存在
		if (obsBtn.length === 0) return false;
		moe.log.console(`检测到天空中出现一种罕见的天文现象，自动进行“观测天空”操作`);
		$("#observeBtn").click()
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
	period: Period.S5秒
}

const script = seeSky观测天空gctk.script;
const flag = seeSky观测天空gctk.flag;

regiterOption(seeSky观测天空gctk);

export { script, flag }
