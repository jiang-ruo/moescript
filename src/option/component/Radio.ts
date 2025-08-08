/**
 * @author XiaoLOrange
 * @time 2025.08.08
 * @title
 */

import { randomStr } from "../../util/str";
import { OptionComponent, Option } from "../../view";

class RadioComponent implements OptionComponent<boolean, HTMLInputElement> {
	#flag: string;
	#label: string;
	#id: string;
	constructor(flag: string, label: string){
		this.#flag = flag;
		this.#label = label;
		// 生成元素id，确保生成的id唯一
		this.#id = `${Option.ID_PREFIX}${this.#flag}-radio-${randomStr()}`
	}
	
	html(activate?: boolean): string {
		return `<label id="${this.#id}" style="white-space:nowrap; cursor: pointer; display: inline-block;">
					<input type="checkbox" style="display:inline" ${activate ? 'checked' : ''}>
					<span>${this.#label}</span>
				</label>`;
	}
	get dom(): JQuery<HTMLInputElement> {
		return $(`#${this.#id}`);
	}
	bind(callback: (status: boolean) => void): void {
		this.dom.find('input').on('click', (e) => {
			const activate = $(e.currentTarget).is(':checked');
			// 通知外部选框状态发生改变
			callback(activate);
		});
	}
	
}

export { RadioComponent }