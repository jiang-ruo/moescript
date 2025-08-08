/**
 * @author XiaoLOrange
 * @time 2025.08.08
 * @title
 */
import { RadioComponent } from "../component/Radio";
import { Option } from "../../view";

/**
 * @deprecated 使用RadioComponent代替
 */
abstract class RadioOption extends Option {
	#radio?: RadioComponent;
	html(activate?: boolean): string {
		this.#radio = new RadioComponent(this.flag, this.name);
		return this.#radio.html(activate);
	}

	bind(callback: (activate: boolean) => void): void {
		this.#radio!.bind(callback);
	}
}

export {RadioOption}