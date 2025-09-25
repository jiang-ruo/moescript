/**
 * @author XiaoLOrange
 * @time 2025.08.11
 * @title
 */


import {OptionComponent, MoeDom, createMoeDom, OptionComponentUpdater} from "../../view";

type TextInputOption = {
	placeholder?: string,
	label?: string,
	prelabel?: string
}

class TextInputComponent implements OptionComponent<string, Exclude<keyof TextInputOption, "placeholder"> | "input", TextInputOption> {
	dom: MoeDom<Exclude<keyof TextInputOption, "placeholder"> | "input">;
	constructor(option?: TextInputOption) {
		const prelabel = document.createTextNode(option?.prelabel ?? "");
		const label = document.createTextNode(option?.label ?? "");
		const input = $(`<input type="text" style="width:120px;"
			${option?.placeholder ? `placeholder="${option?.placeholder}"` : ""}/>`);
		/**
		 * <span style="white-space:nowrap;">
		 * 		prelabel
		 * 		<input/>
		 * 		label
		 * </span>
		 */
		const dom = $(`<span style="white-space:nowrap;"></span>`).append(prelabel, input, label);
		this.dom = createMoeDom(dom.get(0) as HTMLElement);
		this.dom.set("prelabel", prelabel);
		this.dom.set("label", label);
		this.dom.set("input", input.get(0) as Node);

		// 设置update
		Object.defineProperty(this.update, "prelabel", {
			get: () => this.dom.prelabel.nodeValue,
			set: (prelabel?: string) => {
				this.dom.prelabel.nodeValue = prelabel ?? "";
			}
		})
		Object.defineProperty(this.update, "label", {
			get: () => this.dom.label.nodeValue,
			set: (label?: string) => {
				this.dom.label.nodeValue = label ?? "";
			}
		})
		Object.defineProperty(this.update, "placeholder", {
			get: () => $(this.dom.input).attr('placeholder'),
			set: (placeholder?: string) => {
				$(this.dom.input).attr("placeholder", placeholder ?? "")
			}
		})
    }
	get $dom(): JQuery<HTMLElement> {
		return $(this.dom.ele);
	}
    get val(): string | undefined {
        const val = $(this.dom.input!).val() as string | undefined;
        return val;
    }
	set val(value: string | undefined) {
		const input = $(this.dom.input!);
		input.val(value ?? "");
	}
	create(config: string | undefined, callback: (config: string) => void): JQuery<HTMLElement> {
		const input = $(this.dom.input!);
		input.val(config ?? "");
		input.on('change', (e) => {
			const val = $(e.currentTarget).val() as string | undefined;
			callback(val ?? "");
		});
		return this.$dom;
	}

	update = ((option: TextInputOption) => {
		this.update.placeholder = option.placeholder;
		this.update.prelabel = option.prelabel;
		this.update.label = option.label;
	}) as OptionComponentUpdater<TextInputOption>
}

export { TextInputComponent };