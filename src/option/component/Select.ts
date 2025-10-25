/**
 * @author XiaoLOrange
 * @time 2025.08.08
 * @title
 */
import { getLogger } from "../../util/logger";
const moe = getLogger("src/option/component/Select");
import { OptionComponent, MoeDom, createMoeDom, OptionComponentUpdater } from "../../view"

type OptionType = {value: string, name: string, disable?: boolean};

type SelectOption = {
	prelabel?: string,
	label?: string
};

/**
 * @template
 */
class SelectComponent<K extends string, OT extends OptionType = OptionType> implements OptionComponent<string, keyof SelectOption | "select", SelectOption & {options: OT[]}> {
	dom: MoeDom<keyof SelectOption | "select">;
	#options: OT[];
	constructor(options: OT[], option?: SelectOption) {
		this.#options = options;
		// 构造dom节点
		const prelabel = document.createTextNode(option?.prelabel ?? "");
		const label = document.createTextNode(option?.label ?? "");
		const select = $(`<select style="display:inline"></select>`);
		/**
		 * <span style="white-space:nowrap;">
		 * 		prelabel
		 * 		<select style="display:inline"></select>
		 * 		label
		 * </span>
		 */
		const dom = $(`<span style="white-space:nowrap;"></span>`).append(prelabel, select, label);
		this.dom = createMoeDom(dom.get(0) as HTMLElement);
		this.dom.set("prelabel", prelabel);
		this.dom.set("label", label);
		this.dom.set("select", select.get(0) as Node);

		// 设置update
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
		Object.defineProperty(this.update, "options", {
			get: () => {
				return this.#options;
			},
			set: (options?: OT[]) => {
				const select = $(this.dom.select);
				select.empty();
				if(!options || options.length === 0) {
					this.#options = [];
					return;
				}
				this.#options = options;
				//
				let optHtml = "";
				for(const option of options) {
					const disable = option.disable ? 'disabled' : '';
					optHtml += `<option value="${option.value}" ${disable}>${option.name}</option>`;
				}
				select.append(optHtml);
				/**
				 * 默认选中第一项
				 */
				select.prop('selectedIndex', 0);
			}
		});


		// 给select添加Option
		this.update.options = options;
	}
	get $dom(): JQuery<HTMLElement> {
		return $(this.dom.ele);
	}
	get val(): K {
		return $(this.dom.select!).val() as K;
	}
	option(selected?: K): OT | undefined {
		if (selected === undefined) selected = this.val;
		for (let opt of this.#options) {
			if(opt.value === selected) {
				return opt;
			}
		}
		return undefined;
	}
	/**
	 * @param value K - 选项的value值
	 * @param value number - 选项的index值
	 */
	set val(value: K | number | undefined) {
		const select = $(this.dom.select!);
		if(value === undefined) {
			// 将select的selectedIndex设置为-1，即未选择状态
			select.prop('selectedIndex', -1);
			return;
		}
		if(typeof value === "number") {
			const opts = select.find('option');
			if(value < 0 || value >= opts.length) {
				const error = `SelectCompoent: 不存在第[${value}]个选项`;
				moe.error(error);
				throw new Error(error);
			}
			select.prop('selectedIndex', value);
		} else if(typeof value === "string") {
			select.val(value);
		}
	}
	create(config: K | undefined, callback: (selected: K, opt?: OT) => void): JQuery<HTMLElement> {
		const select = $(this.dom.select);
		this.val = config;
		select.on('change', (e) => {
			const selectElem = e.currentTarget as HTMLSelectElement;
			// // 获取选中的是第几个option
			// const selectedIndex = selectElem.selectedIndex;
			const select = selectElem.value as K;
			callback(select, this.option(select));
		});
		return this.$dom;
	}

	update = ((option: SelectOption & {options: OT[]}) => {
		this.update.prelabel = option.prelabel;
		this.update.label = option.label;
		this.update.options = option.options;
	}) as OptionComponentUpdater<SelectOption & {options: OT[]}>;
}

export {SelectComponent}
export type { SelectOption, OptionType };