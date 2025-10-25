/**
 * @author XiaoLOrange
 * @time 2025.08.19
 * @title
 */
import { Moe } from "../moe";
import { QueueRepeatable } from "../queue";
import {合成} from "./class/合成.ts";


class 合成木材 extends 合成 implements QueueRepeatable {
	index = 1;

	constructor() {
		super(["catnip"], "wood");
	}

	/**
	 * 获取可合成次数
	 * @returns 可合成次数
	 */
	#getCraftCount(): number {
		const game = Moe.getInstance().game;
		const time = game.workshop.getCraftAllCount(this.to);
		return time;
	}
	/**
	 * 合成num次木材
	 * @param num 
	 * @param forceAll 资源不足时是否退化为“尽可能合成全部”
	 * @returns 是否合成成功
	 */
	#craft(num: number, forceAll: boolean = true): boolean {
		const game = Moe.getInstance().game;
		return game.workshop.craft(this.to, num, true, forceAll);
	}

	label = "木材";
	repeat = (t: number = 1): number => {
		if(t < 1) return 0;
		const time = this.#getCraftCount();
		if(time < 1) return 0;
		const min = Math.min(time, t);
		const rs =  this.#craft(min, false);
		return rs ? min : 0;
	};
	until = (num: number): boolean => {
		// 判断资源是否已经达标
		const game = Moe.getInstance().game;
		// const val = game.resPool.get(this.from).value;
		const val = game.resPool.get("catnip").value;
		if(val >= num) return true;
		// 判断可合成次数
		const ctime = this.#getCraftCount();
		if(ctime < 1) return false;
		const subtraction = num - val;
		// 计算需要合成多少次
		const to = game.workshop.getCraft(this.to);
		const price = game.workshop.getCraftPrice(to)[0];
		const time = Math.ceil(subtraction / price.val);
		this.#craft(time);
		// // 没有执行合成
		// if(!rs) return false;
		// const nval = game.resPool.get(this.from).value
		const nval = game.resPool.get("catnip").value
		// 执行合成后，判断资源是否达到目标
		return nval >= num;
	};
}

const option = new 合成木材();
export default option;