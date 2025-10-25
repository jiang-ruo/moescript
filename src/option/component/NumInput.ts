/**
 * @author XiaoLOrange
 * @time 2025.08.08
 * @title
 */

// import { getLogger } from "../../util/logger";
// const moe = getLogger("src/option/component/NumInput");
import { OptionComponent, MoeDom, createMoeDom, OptionComponentUpdater } from "../../view";

type NumInputOption = {
	min?: number,
	max?: number,
	step?: number,
	prelabel?: string,
	label?: string,
	suflabel?: string,
};

class NumInputComponent implements OptionComponent<number, Exclude<keyof NumInputOption, "step"> | "input", NumInputOption> {
	/**
	 * input的最大最小值
	 */
	#option: {min?: number, max?: number};
	readonly dom: MoeDom<Exclude<keyof NumInputOption, "step"> | "input">;
	constructor(option?: NumInputOption) {
		this.#option = option ?? {};
		// 构造dom节点
		const prelabel = document.createTextNode(option?.prelabel ?? "");
		const label = document.createTextNode(option?.label ?? "");
		// range [min, max]
		const rangePrefx = document.createTextNode("[");
		const rangeMin = document.createTextNode(option?.min?.toString() ?? "-∞");
		const rangeMid = document.createTextNode(", ");
		const rangeMax = document.createTextNode(option?.max?.toString() ?? "+∞");
		const rangeSuffix = document.createTextNode("]");
		const range = $(`<span style="color:gray; font-size: 12px;"></span>`).append(rangePrefx, rangeMin, rangeMid, rangeMax, rangeSuffix);
		//
		const suflabel = document.createTextNode(option?.suflabel ?? "");
		const inputHtml = `<input type="number" style="width:60px;"
			${option?.min ? `min="${option.min}"` : ""}
			${option?.max ? `max="${option.max}"` : ""}
			${option?.step ? `step="${option.step}"` : ""}>`;
		const input = $(inputHtml);
		/**
		 * <span style="white-space:nowrap;">
		 * 		prelabel
		 * 		<input>
		 * 		label
		 * 		<span>range</span>
		 * 		suflabel
		 * </span>
		 */
		const dom = $(`<span style="white-space:nowrap;"></span>`).append(prelabel, input, label, range, suflabel);
		this.dom = createMoeDom(dom.get(0) as HTMLElement);
		this.dom.set("prelabel", prelabel);
		this.dom.set("label", label);
		this.dom.set("min", rangeMin);
		this.dom.set("max", rangeMax);
		this.dom.set("input", input.get(0) as Node);
		this.dom.set("suflabel", suflabel);

		// 设置update
		Object.defineProperty(this.update, "min", {
			get: () => this.#option?.min,
			set: (min?: number) => {
				this.#option["min"] = min;
				$(this.dom.input).attr("min", min?.toString() ?? "");
				this.dom.min.nodeValue = min?.toString() ?? "-∞";
			}
		});
		Object.defineProperty(this.update, "max", {
			get: () => this.#option?.max,
			set: (max?: number) => {
				this.#option["max"] = max;
				$(this.dom.input).attr("max", max?.toString() ?? "");
				this.dom.max.nodeValue = max?.toString() ?? "+∞";
			}
		});
		Object.defineProperty(this.update, "step", {
			get: () => $(this.dom.input).attr("step"),
			set: (step?: number) => {
				$(this.dom.input).attr("step", step?.toString() ?? "");
			}
		});
		Object.defineProperty(this.update, "prelabel", {
			get: () => this.dom.prelabel.nodeValue,
			set: (prelabel?: string) => {
				this.dom.prelabel.nodeValue = prelabel ?? "";
			}
		});
		Object.defineProperty(this.update, "label", {
			get: () => this.dom.label.nodeValue,
			set: (label?: string) => {
				this.dom.label.nodeValue = label ?? "";
			}
		});
		Object.defineProperty(this.update, "suflabel", {
			get: () => this.dom.suflabel.nodeValue,
			set: (suflabel?: string) => {
				this.dom.suflabel.nodeValue = suflabel ?? "";
			}
		});
	}

	get $dom(): JQuery<HTMLElement> {
		return $(this.dom.ele);
	}

	get val(): number {
		const input = $(this.dom.input!);
		const val = Number(input.val());
		if(isNaN(val)) {
			return NaN;
		}
		return val;
	}

	set val(value: number | undefined) {
		const input = $(this.dom.input!);
		if(value === undefined || isNaN(value)) {
			input.val("");
			return;
		}
		if(this.#option?.min && value < this.#option.min) {
			value = this.#option.min;
		}
		if(this.#option?.max && value > this.#option.max) {
			value = this.#option.max;
		}
		input.val(value.toString());
	}

	create(config: number | undefined, callback: (config: number) => void): JQuery<HTMLElement> {
		const input = $(this.dom.input!);
		this.val = config;
		input.on("change", () => {
			const value = this.val;
			if(isNaN(value)) {
				callback(NaN);
			} else {
				let val = value;
				if(this.#option?.min && value < this.#option.min) {
					val = this.#option.min;
				}
				if(this.#option?.max && value > this.#option.max) {
					val = this.#option.max;
				}
				callback(val);
			}
		});
		return this.$dom;
	}

	update = ((option: NumInputOption) => {
		this.update.min = option.min;
		this.update.max = option.max;
		this.update.step = option.step;
		this.update.prelabel = option.prelabel;
		this.update.label = option.label;
		this.update.suflabel = option.suflabel;
	}) as OptionComponentUpdater<NumInputOption>;
}

export { NumInputComponent };
export type { NumInputOption };