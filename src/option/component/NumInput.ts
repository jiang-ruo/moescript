/**
 * @author XiaoLOrange
 * @time 2025.08.08
 * @title
 */

import { getLogger } from "../../util/logger";
const moe = getLogger("src/option/component/NumInput");
import { randomStr } from "../../util/str";
import { OptionComponent, Option } from "../../view";

class NumInputComponent implements OptionComponent<number, HTMLInputElement> {
	#flag: string;
	#config: {min?: number, max?: number, step?: number, prelabel?: string, label?: string};
	#id: string;
	constructor(flag: string, config: {min?: number, max?: number, step?: number, prelabel?: string, label?: string}) {
		this.#flag = flag;
		this.#config = config;
		// 生成元素id，确保生成的id唯一
		this.#id = `${Option.ID_PREFIX}${this.#flag}-numinput-${randomStr()}`
	}
	get data(): number | undefined {
		const val = $(`#${this.#id}`).find('input').val();
		if(val === "") return undefined;
		return Number(val);
	}
	html(status?: number | undefined): string {
		const min = this.#config.min ? `min="${this.#config.min}"` : "";
		const max = this.#config.max ? `max="${this.#config.max}"` : "";
		const step = this.#config.step ? `step="${this.#config.step}"` : "";
		const value = status !== undefined ? `value="${status}"` : "";
		const range = `[${this.#config.min ?? "-∞"}, ${this.#config.max ?? "+∞"}]`;
		return `<span id="${this.#id}" style="white-space:nowrap;">
					${this.#config.prelabel ?? ""}
					<input type="number" style="width:60px;"
						${min}
						${max}
						${step}
						${value}
					>
					${this.#config.label ?? ""}	
					<span style="color:gray; font-size: 12px;">${range}</span>
				</span>`;
	}
	get dom(): JQuery<HTMLInputElement> {
		return $(`#${this.#id}`);
	}
	set val(value: number) {
		if(isNaN(value)) {
			moe.error(`[${this.#flag}]NumInputComponent: 错误value值[${value}]`);
			return;
		}
		if(this.#config.min && value < this.#config.min) {
			value = this.#config.min;
		}
		if(this.#config.max && value > this.#config.max) {
			value = this.#config.max;
		}
		this.dom.find('input').val(value.toString());
	}
	get val(): number {
		const val = Number(this.dom.find('input').val());
		if(isNaN(val)) {
			return NaN;
		}
		return val;
	}
	bind(callback: (status: number) => void): void {
		// 给input元素绑定修改事件
		this.dom.find('input').on('change', (e) => {
			const value = $(e.target).val();
			if(value === "") {
				// 将data设置为this.data
				$(e.target).val(this.data?.toString() ?? "");
				return;
			}
			let val = Number(value);
			if(this.#config.min && val < this.#config.min) {
				$(e.target).val(this.#config.min.toString());
				val = this.#config.min;
			}
			if(this.#config.max && val > this.#config.max) {
				$(e.target).val(this.#config.max.toString());
				val = this.#config.max;
			}
			callback(val);
		});
	}
	
}

export { NumInputComponent };