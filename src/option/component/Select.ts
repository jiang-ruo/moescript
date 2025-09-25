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

class SelectComponent<K extends string> implements OptionComponent<string, keyof SelectOption | "select", SelectOption & {options: OptionType[]}> {
	dom: MoeDom<keyof SelectOption | "select">;
	constructor(options: OptionType[], option?: SelectOption) {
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
				const opts: OptionType[] = [];
				const soptions = $(this.dom.select).find('option');
				for(const option of soptions) {
					opts.push({
						value: $(option).val()!,
						name: $(option).text(),
						disable: $(option).is(':disabled')
					});
				}
				return opts;
			},
			set: (options?: OptionType[]) => {
				const select = $(this.dom.select);
				select.empty();
				if(!options || options.length === 0) return;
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
	create(config: K | undefined, callback: (config: K) => void): JQuery<HTMLElement> {
		const select = $(this.dom.select);
		this.val = config;
		select.on('change', (e) => {
			const selectElem = e.currentTarget as HTMLSelectElement;
			// // 获取选中的是第几个option
			// const selectedIndex = selectElem.selectedIndex;
			const select = selectElem.value as K;
			callback(select);
		});
		return this.$dom;
	}

	update = ((option: SelectOption & {options: OptionType[]}) => {
		this.update.prelabel = option.prelabel;
		this.update.label = option.label;
		this.update.options = option.options;
	}) as OptionComponentUpdater<SelectOption & {options: OptionType[]}>;
}

export {SelectComponent}
export type { SelectOption, OptionType };