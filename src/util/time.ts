/**
 * @author XiaoLOrange
 * @time 2025.01.29
 * @title
 */

/**
 * js中时间的基本单位，毫秒
 */


const sec = (s: number) => s * 1000;
const min = (m: number) => m * sec(60);
const hour = (h: number) => h * min(60);
const day = (d: number) => d * hour(24);

const __sec_for_timeobj = sec;
const __min_for_timeobj = min;
const __hour_for_timeobj = hour;
const __day_for_timeobj = day;
namespace timeobj {
	export abstract class Time {
		protected __time: number;

		constructor(time: number) {
			this.__time = time;
		}

		/**
		 * 输出时间的毫秒数
		 */
		abstract get time(): number;

		/**
		 * 返回时间的类型
		 */
		get type(): string {
			return this.constructor.name;
		}

		/**
		 *
		 * @param digits 保留digits位小数
		 */
		sec(digits: number = 0) {
			const sec = this.time / 1000;
			if(digits > 0) {
				const secfixed = sec.toFixed(digits);
				const secfloat = Number.parseFloat(secfixed);
				return secfloat;
			} else {
				return Math.round(sec);
			}
		}

		min(digits: number = 0) {
			const min = this.sec() / 60;
			if(digits > 0) {
				const minfixed = min.toFixed(digits);
				const minfloat = Number.parseFloat(minfixed);
				return minfloat;
			} else {
				return Math.round(min);
			}
		}

		hour(digits: number = 0) {
			const hour = this.min() / 60;
			if(digits > 0) {
				const hourfixed = hour.toFixed(digits);
				const hourfloat = Number.parseFloat(hourfixed);
				return hourfloat;
			} else {
				return Math.round(hour);
			}
		}

		day(digits: number = 0) {
			const day = this.hour() / 24;
			if(digits > 0) {
				const dayfixed = day.toFixed(digits);
				const dayfloat = Number.parseFloat(dayfixed);
				return dayfloat;
			} else {
				return Math.round(day);
			}
		}

	}

	export class Sec extends Time {
		constructor(s: number) {
			super(s);
		}

		get time(): number {
			return __sec_for_timeobj(this.__time);
		}

	}

	export class Min extends Time {
		constructor(m: number) {
			super(m);
		}

		get time(): number {
			return __min_for_timeobj(this.__time);
		}

	}

	export class Hour extends Time {
		constructor(h: number) {
			super(h);
		}

		get time(): number {
			return __hour_for_timeobj(this.__time);
		}

	}

	export class Day extends Time {
		constructor(d: number) {
			super(d);
		}

		get time(): number {
			return __day_for_timeobj(this.__time);
		}

	}

	export const sec = (s: number) => new Sec(s);
	export const min = (m: number) => new Min(m);
	export const hour = (h: number) => new Hour(h);
	export const day = (d: number) => new Day(d);

}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
const sleeps = (s: number): Promise<void> => sleep(sec(s));
const sleepm = (m: number): Promise<void> => sleep(min(m));
const sleeph = (h: number): Promise<void> => sleep(hour(h));
const sleepd = (d: number): Promise<void> => sleep(day(d));

export {timeobj, sec, min, hour, day, sleep, sleeps, sleepm, sleeph, sleepd}
