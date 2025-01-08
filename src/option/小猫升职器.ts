import { OptionConfig, regiterOption, Period, TabEnum } from "../view";
import { sleep } from "../util/system";
import { moe } from "../moe";

const level: number = 0.95

const goldPromoteCat提拔小猫: OptionConfig = {
	panel: "基本",
	name: "小猫升职器",
	description: {
		activate: `黄金达到${level * 100}%时自动提拔小猫`,
		deactivate: "停止自动提拔小猫"
	},
	flag: "升职器",
	script: async function (): Promise<boolean> {
		const rate = moe.operate.getResourceRatio("黄金");
		if(rate < level) return false;
		moe.log.console(`检测到黄金储量达到${level * 100}%，自动提拔小猫`);
		// 执行自动提拔小猫
		// 记录当前tab
		const tab: TabEnum = moe.operate.getActiveTab();
		// 切换到管理标签页
		moe.operate.changeTab(TabEnum.村庄);
		// 0.5s后执行提拔小猫
		await sleep(500);
		moe.operate.提拔小猫();
		// 提拔小猫后切换回原标签页, 0.5s后切换回原标签页
		await sleep(500);
		moe.operate.changeTab(tab);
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

const script = goldPromoteCat提拔小猫.script;
const flag = goldPromoteCat提拔小猫.flag;

regiterOption(goldPromoteCat提拔小猫);

export { script, flag }
