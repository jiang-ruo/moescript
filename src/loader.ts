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

export namespace option {
	const options: Option[] = [
		观测天空,
		光阴似箭
	];

	export function load(): Option[] {
		// load option后，options不再允许修改
		Object.freeze(options);
		return options;
	}
}