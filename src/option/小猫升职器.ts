import { OptionConfig, regiterOption, Period, LOG_PREFIX, MoeResourceInfo, getResourceInfo, logMoe, TabEnum, getActiveTab, changeTab, _提拔小猫 } from "../view";

const goldPromoteCat提拔小猫: OptionConfig = {
	panel: "基本",
	name: "小猫升职器",
	description: {
		activate: "黄金达到95%时自动提拔小猫",
		deactivate: "停止自动提拔小猫"
	},
	flag: "升职器",
	script: function (): boolean {
		const ri: MoeResourceInfo = getResourceInfo("黄金") as MoeResourceInfo;
		if(ri.maxValue === 0) logMoe(`${LOG_PREFIX}提拔小猫时发生异常，无法获取【黄金】仓库大小。。`)
		const rate = ri.value / ri.maxValue;
		if(rate < 0.95) return false;
		// 执行自动提拔小猫
		// 记录当前tab
		const tab: TabEnum = getActiveTab();
		// 切换到管理标签页
		changeTab(TabEnum.村庄);
		// 0.2s后执行提拔小猫
		setTimeout(() => {
			_提拔小猫();
			// 提拔小猫后切换回原标签页, 0.2s后切换回原标签页
			setTimeout(() => {
				changeTab(tab);
			}, 200);
		}, 200);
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

regiterOption(goldPromoteCat提拔小猫);
