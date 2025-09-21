/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title 原optionLoader文件
 */
// import { getLogger } from "./util/logger";
// const log = getLogger("loader");
import { Option } from "./view";
import 观测天空 from "./option/观测天空";
import 光阴似箭 from "./option/光阴似箭";
import 打猎 from "./option/打猎";
import 备份助手 from "./option/备份助手";
import 喵喵职业助手 from "./option/喵喵职业助手";
import {任务队列} from "./option/任务队列";
import 合成木材 from "./option/合成木材";
import 合成木梁 from "./option/合成木梁";
import 合成石板 from "./option/合成石板";
import 合成金属板 from "./option/合成金属板";
import 合成钢 from "./option/合成钢";
import 打猎后合成羊皮纸 from "./option/合成羊皮纸.打猎后";

import { QueueFunction } from "./queue";

export namespace option {
	const options: readonly Option[] = Object.freeze([
		观测天空,
		光阴似箭,
		打猎,
		备份助手,
		喵喵职业助手,
		任务队列,
		合成木材,
		合成木梁,
		合成石板,
		合成金属板,
		合成钢,
		打猎后合成羊皮纸,
	]);

	export function load(): readonly Option[] {
		return options;
	}
}

export namespace Queue {
	

	const queueFunction: QueueFunction[] = [

	];

	function isQueueFunction(option: Option | QueueFunction): option is QueueFunction {
		// if(typeof option !== "object" || option === null) return false;
		if(!("label" in option)) return false;
		if ("onceable" in option && "once" in option && typeof option.once === "function") {
			return true;
		}
		if("repeat" in option && typeof option.repeat === "function"
			&& "until" in option && typeof option.until === "function") {
			return true;
		}
		return false;
	}

	export function load(): readonly QueueFunction[] {
		// 从option中获取QueueFunction
		const options = option.load();
		const rs: QueueFunction[] = [...queueFunction];
		for (const option of options) {
			if(isQueueFunction(option)) {
				rs.push(option);
			}
		}

		return Object.freeze(rs);
	}

}