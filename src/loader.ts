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

export namespace option {
	const options: readonly Option[] = Object.freeze([
		观测天空,
		光阴似箭,
		打猎,
		备份助手,
		喵喵职业助手,
	]);

	export function load(): readonly Option[] {
		return options;
	}
}