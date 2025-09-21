/**
 * @author XiaoLOrange
 * @time 2025.08.08
 * @title
 */
import { getLogger } from "../../util/logger";
const moe = getLogger("src/option/component/Select");
import { randomStr } from "../../util/str";
import { OptionComponent, Option } from "../../view"

type SelectConfig = {
	activate: false;
} | {
	activate: true;
	select: string;
}

class SelectComponent implements OptionComponent<SelectConfig, HTMLSelectElement> {
	#flag: string;
	#options: Array<{value: string, name: string, disable?: boolean}>;
	/**
	 * noneValue: 是否添加一个空值
	 */
	#config?: {noneValue?: boolean, prelabel?: string, label?: string};
	#id: string;
	constructor(flag: string, options: Array<{value: string, name: string, disable?: boolean}>, config?: {noneValue?: boolean, prelabel?: string, label?: string}) {
		this.#flag = flag;
		this.#options = options;
		this.#config = config;
		// 生成元素id，确保生成的id唯一
		this.#id = `${Option.ID_PREFIX}${this.#flag}-select-${randomStr()}`
	}
	html(status?: SelectConfig): string {
		status = status ?? {activate: false}
		const optHtml = this.#buildOption(status?.activate && status.select ? status.select : undefined);
		return `<span id="${this.#id}" style="white-space:nowrap;">
					${this.#config?.prelabel ?? ""}
					<select style="display:inline">
						${optHtml}
					</select>
					<span>${this.#config?.label ?? ""}</span>
				</span>`;
	}
	get dom(): JQuery<HTMLSelectElement> {
		return $(`#${this.#id}`);
	}
	/**
	 * @param value string - 选项的value值
	 * @param value number - 选项的index值
	 */
	set val(value: string | number | undefined) {
		if(value === undefined) {
			if(this.#config?.noneValue) {
				// 选择第一个选项
				this.dom.find('select').prop('selectedIndex', 0);
			} else {
				moe.error(`[${this.#flag}]SelectCompoent: nonValue为false，select选项无法设置为[undefined]`);
			}
			return;
		}
		if(typeof value === "number") {
			if(value < 0 || value >= this.#options.length) {
				moe.error(`[${this.#flag}]SelectCompoent: 不存在第[${value}]个选项`);
				return;
			}
			if(this.#config?.noneValue) value++;
			this.dom.find('select').prop('selectedIndex', value);
		} else if(typeof value === "string") {
			if(!this.#options.some(option => option.value === value)) {
				moe.error(`[${this.#flag}]SelectCompoent: value值[${value}]不存在`);
				return;
			}
			this.dom.find('select').val(value);
		}
	}
	get val(): string {
		return this.dom.find('select').val() as string;
	}
	#buildOption(select?: string) {
		// 随机生成一个不再optins.value中的字符串
		let falseValue = "";
		do {
			falseValue = randomStr();
		} while(this.#options.some(option => option.value === falseValue));
		let optHtml = this.#config?.noneValue ? `<option value="${falseValue}">--</option>` : "";
		for(const option of this.#options) {
			const selected = select === option.value ? 'selected' : '';
			const disable = option.disable ? 'disabled' : '';
			optHtml += `<option value="${option.value}" ${selected} ${disable}>${option.name}</option>`;
		}
		return optHtml;
	}
	update(options: Array<{value: string, name: string, disable?: boolean}>) {
		this.#options = options;
		const select = this.dom.find('select');
		select.empty();
		select.append(this.#buildOption());
	}
	bind(callback: (status: SelectConfig) => void): void {
		this.dom.find('select').on('change', (e) => {
			const selectElem = e.currentTarget as HTMLSelectElement;
			const selectedIndex = selectElem.selectedIndex;
			const select = selectElem.value;
			// 如果选中的是第一个option，则返回{activate: false}
			if (this.#config?.noneValue && selectedIndex === 0) {
				callback({activate: false});
			} else {
				callback({activate: true, select});
			}
		});
	}

}

export {SelectComponent}
export type {SelectConfig}