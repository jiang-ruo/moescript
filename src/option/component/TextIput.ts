/**
 * @author XiaoLOrange
 * @time 2025.08.11
 * @title
 */


import { OptionComponent, MoeDom, createMoeDom } from "../../view";

class TextInputComponent implements OptionComponent<string, "prelabel" | "label" | "input"> {
	dom: MoeDom<"prelabel" | "label" | "input">;
	constructor(option?: {placeholder?: string, label?: string, prelabel?: string}) {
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

}

export { TextInputComponent };