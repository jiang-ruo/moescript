/**
 * @author XiaoLOrange
 * @time 2025.08.08
 * @title
 */

import { OptionComponent, MoeDom, createMoeDom, OptionComponentUpdater } from "../../view";

type RadioOption = {
	label?: string
};

class RadioComponent implements OptionComponent<boolean, keyof RadioOption | "input", RadioOption> {
	dom: MoeDom<keyof RadioOption | "input">;
	constructor(option?: RadioOption){
		const span = $(`<label style="white-space:nowrap; cursor: pointer; display: inline-block;">
				<input type="checkbox" style="display:inline">
			</label>`);
		const label = document.createTextNode(option?.label ?? "");
		span.append(label);
		this.dom = createMoeDom(span.get(0) as HTMLLabelElement);
		this.dom.set("label", label);
		const input = span.find("input");
		this.dom.set("input", input.get(0) as Node);

		// 设置update
		Object.defineProperty(this.update, "label", {
			get: () => this.dom.label.nodeValue,
			set: (label?: string) => {
				this.dom.label.nodeValue = label ?? "";
			}
		});
	}

	get $dom(): JQuery<HTMLElement> {
		return $(this.dom.ele);
	}

	get val(): boolean {
		return $(this.dom.input!).is(":checked");
	}

	set val(val: boolean) {
		$(this.dom.input!).prop("checked", val);
	}

	create(config: boolean | undefined, callback: (config: boolean) => void): JQuery<HTMLElement> {
		// 根据config修改Radio的选中状态
		const input =  $(this.dom.input!);
		input.prop("checked", config ?? false);
		input.on("change", (e) => {
			const activate = $(e.currentTarget).is(":checked");
			// 通知外部选框状态发生改变
			callback(activate);
		});
		return this.$dom;
	}
	update = ((option: RadioOption) => {
		this.update.label = option.label;
	}) as OptionComponentUpdater<RadioOption>;
	
}

export { RadioComponent };
export type { RadioOption };
