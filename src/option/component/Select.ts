/**
 * @author XiaoLOrange
 * @time 2025.08.08
 * @title
 */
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
	#options: Array<{value: string, name: string}>;
	/**
	 * noneValue: 是否添加一个空值
	 */
	#config?: {noneValue?: boolean, prelabel?: string, label?: string};
	#id: string;
	constructor(flag: string, options: Array<{value: string, name: string}>, config?: {noneValue?: boolean, prelabel?: string, label?: string}) {
		this.#flag = flag;
		this.#options = options;
		this.#config = config;
		// 生成元素id，确保生成的id唯一
		this.#id = `${Option.ID_PREFIX}${this.#flag}-select-${randomStr()}`
	}
	html(status?: SelectConfig): string {
		status = status ?? {activate: false}
		let optHtml = "";
		for(const option of this.#options) {
			const selected = status?.activate && status.select === option.value ? 'selected' : '';
			optHtml += `<option value="${option.value}" ${selected}>${option.name}</option>`;
		}
		// 随机生成一个不再optins.value中的字符串
		let falseValue = "";
		do {
			falseValue = randomStr();
		} while(this.#options.some(option => option.value === falseValue));
		return `<span id="${this.#id}" style="white-space:nowrap;">
					${this.#config?.prelabel ?? ""}
					<select style="display:inline">
						${this.#config?.noneValue ? `<option value="${falseValue}">--</option>` : ""}
						${optHtml}
					</select>
					<span>${this.#config?.label ?? ""}</span>
				</span>`;
	}
	get dom(): JQuery<HTMLSelectElement> {
		return $(`#${this.#id}`);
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