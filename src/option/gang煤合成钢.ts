import { OptionConfig, Period, generateResource, regiterOption, GenerateType, MoeResourceInfo, getResourceInfo, logMoe, LOG_PREFIX } from "../view"

// 原料
const ori: string = "煤";
// 合成物
const target: string = "钢";

/**
 * 根据煤的库存判断自动合成钢
 */
const generateMei2Gang煤合成钢: OptionConfig = {
	panel: "合成",
	name: `${ori}合成${target}`,
	description: {
		activate: `将在${ori}库存达到95%时自动合成${target}`,
		deactivate: `停止自动合成${target}`
	},
	flag: `${ori}合成${target}`,
	script: function (): boolean {
		const ri: MoeResourceInfo = getResourceInfo(ori) as MoeResourceInfo;
		if(ri.maxValue === 0) logMoe(`${LOG_PREFIX}合成${target}时计算异常，无法获取原料【${ori}】仓库大小。`)
		const rate = ri.value / ri.maxValue;
		if(rate < 0.95) return false;
		generateResource(target, GenerateType.GT_ALL);
		return true;
	},
	// 煤和铁生产速度较慢，故检查周期设置为1分钟
	period: Period.M1分钟
}

regiterOption(generateMei2Gang煤合成钢);
