/**
 * @author XiaoLOrange
 * @time 2025.08.11
 * @title
 */


import { randomStr } from "../../util/str";
import { OptionComponent, Option } from "../../view";

class TextInputComponent implements OptionComponent<string, HTMLInputElement> {
	#flag: string;
	#config: {placeholder?: string, label?: string, prelabel?: string};
	#id: string;
	constructor(flag: string, config: {placeholder?: string, label?: string, prelabel?: string}) {
		this.#flag = flag;
		this.#config = config;
		// 生成元素id，确保生成的id唯一
		this.#id = `${Option.ID_PREFIX}${this.#flag}-textinput-${randomStr()}`
    }
    get data(): string | undefined {
        const val = $(`#${this.#id}`).find('input').val();
        return val;
    }
	html(status?: string | undefined): string {
        const placeholder = this.#config.placeholder ? `placeholder="${this.#config.placeholder}"` : "";
		return `<span id="${this.#id}" style="white-space:nowrap;">
                    ${this.#config.prelabel ?? ""}
					<input type="text" style="width:120px;" 
						${status}
                        ${placeholder}
					>${this.#config.label ?? ""}
				</span>`;
	}
	get dom(): JQuery<HTMLInputElement> {
		return $(`#${this.#id}`);
	}
	bind(callback: (status: string) => void): void {
		this.dom.find('input').on('change', (e) => {
			const val = $(e.currentTarget).val();
			callback(val ?? "");
		});
	}

}

export { TextInputComponent };