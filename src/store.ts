/**
 * @author XiaoLOrange
 * @time 2025.08.06
 * @title
 */
import { getLogger } from "./util/logger";
const log = getLogger("store", "console");
import { Option } from "./view";

/**
 * 游戏在浏览器中缓存时使用的key
 */
const STORAGE_KEY = "com.nuclearunicorn.kittengame.plugin.moe";

type ConfigType = {
	flags: { [key: string]: any };
}

class Setting {
	private config: ConfigType = {flags: {}};

	init(options: readonly Option[]): void {
		const configStr = localStorage.getItem(STORAGE_KEY);
		this.config = configStr ? JSON.parse(configStr) : this.config;

		
		// 检查config中的所有flag是否都在option中，如果不在，则删除
		const flags: string[] = options.map(opt => opt.flag);
		for(const flag of Object.keys(this.config.flags)) {
			if(!flags.includes(flag)) {
				delete this.config.flags[flag];
			}
		}
		this.#save();
	}

	#save() {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
	}

	/**
	 * 
	 * @param flag 
	 * @returns undefined - 该flag未定义
	 */
	flag(flag: string): any | undefined {
		return this.config.flags[flag];
	}

	set(flag: string, value: any): void {
		this.config.flags[flag] = value;
		log.debug(`设置选项 ${flag}:`, value);
		this.#save();
	}
}

const setting = new Setting();

export {setting}
