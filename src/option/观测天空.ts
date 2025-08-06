/**
 * @author XiaoLOrange
 * @time 2025.01.07
 * @title
 */

import { Period, RadioOption } from "../view";

class 观测天空 extends RadioOption {
	index = 1;
	panel = "基本";
	name = "自动观测天文现象";
	description = { 
		activate: "出现天文事件时将会自动观测天空",
		deactivate: "停止自动观测天空"
	};
	flag = "观测天空";
	script(): Promise<boolean> {
		throw new Error("Method not implemented.");
	};
	bind(callback: (activate: boolean) => void): void {
		super.bind((activate: boolean) => {
			callback(activate);
			if(activate) {
				alert("激活!");
			} else {
				alert("停用!");
			}
		});
	};
	period?: Period | undefined;
}
const option = new 观测天空();

export default option;
