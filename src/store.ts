/**
 * @author XiaoLOrange
 * @time 2025.08.06
 * @title
 */
import { Option } from "./view";

/**
 * 游戏在浏览器中缓存时使用的key
 */
const STORAGE_KEY = "com.nuclearunicorn.kittengame.plugin.moe";

type ConfigType = {
	sort: "index" | "panel";
	flags: { [key: string]: boolean };
}

class Setting {
	private config: ConfigType = {sort: "index", flags: {}};

	init(options: Option[]): void {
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

	get sort(): ConfigType["sort"] {
		return this.config.sort;
	}

	set sort(value: ConfigType["sort"]) {
		this.config.sort = value;
	}

	flag(flag: string): boolean {
		return this.config.flags[flag] ?? false;
	}

	set(flag: string, value: boolean): void {
		if(value) {
			this.config.flags[flag] = true;
		} else {
			delete this.config.flags[flag];
		}
		this.#save();
	}
}

const setting = new Setting();

export {setting}
