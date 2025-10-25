/**
 * @author XiaoLOrange
 * @time 2025.08.06
 * @title
 */
import { VERSION } from "./const";
import { getLogger } from "./util/logger";
const log = getLogger("store", "console");
import { Option } from "./view";
import { Game } from "./kittensgame";

/**
 * 游戏在浏览器中缓存时使用的key
 */
const STORAGE_KEY = "com.nuclearunicorn.kittengame.plugin.moe";

// type ConfigType = {
// 	flags: { [key: string]: any };
// }

type ConfigType2 = {
	// 所有存档中都通用的数据
	flags: {[key:string]: any};
	version: string;
	save: Array<{
		guid: string;
		// 最后修改时间，大于1年未游玩的存档会被删除
		time: number;
		flags: { [key: string]: any };
	}>
}

class Setting {
	/**
	 * 插件的所有缓存数据
	 */
	private config: ConfigType2 = {flags: {}, version: VERSION, save: []};
	/**
	 * 当前游戏存档对应的缓存数据
	 */
	#data: { guid: string; time: number; flags: { [key: string]: any }; } = {
		guid: "",
		time: Date.now(),
		flags: {},
	}

	#parseVersion(version?: string): number {
		if(!version) return 0;
		const [major, minor, _] = version.split(".");
		return Number.parseFloat(`${major}.${minor}`);
	}

	/**
	 * 游戏存档升级到1.0
	 */
	#verTo1_0(sver: number, game: Game) {
		// 检测游戏存档的版本，如果版本小于1.0，则升级到1.0
		if(sver < 1) {
			// 升级到1.0
			// 支持游戏配置分存档保存
			log.debug("升级存档到1.0.x版本:", this.config);
			const config = {
				flags: this.config.flags,
				version: "1.0.0",
				save: [{
					guid: game.telemetry.guid,
					time: Date.now(),
					flags: JSON.parse(JSON.stringify(this.config.flags)),
				}]
			}
			this.config = config;
		}
	}

	/**
	 * 游戏存档升级到2.0
	 */
	#verTo2_0(sver: number) {
		if(sver < 2.0) {
			// 升级到2.1
			// 1. 选项的配置仅支持{activate: boolean} & any类型
			// 2. 将所有合成选项的配置删除
			log.debug("升级存档到2.0.x版本:", this.config);
			for(const flag of Object.keys(this.config.flags)) {
				// 删除合成配置
				if (flag.startsWith("合成")) {
					delete this.config.flags[flag];
				}
				// 转换boolean类型为{activate: boolean}类型
				const val = this.config.flags[flag];
				if(typeof val === "boolean") {
					this.config.flags[flag] = {activate: val}
				}
			}
			for(const save of this.config.save) {
				for(const flag of Object.keys(save.flags)) {
					const val = save.flags[flag];
					if(typeof val === "boolean") {
						save.flags[flag] = {activate: val}
					}
				}
			}
			this.config.version = "2.0.0";
		}
	}

	/**
	 * 版本无实质性变动，仅修改版本号
	 */
	#verToLast(sver: number) {
		if(sver < this.#parseVersion(VERSION)) {
			// 将游戏存档的版本号设置为最新版本
			this.config.version = VERSION;
		}
	}

	#upgradeFn: Array<(sver: number, game: Game) => void> = [
		this.#verTo1_0,
		this.#verTo2_0,
		this.#verToLast,
	]

	#loadConfig(game: Game): void {
		const configStr = localStorage.getItem(STORAGE_KEY);
		// 是否存在当前游戏存档的flag
		let hasSave = false;
		if(configStr) {
			// 存在游戏存档，
			this.config = JSON.parse(configStr);
			const sver = this.#parseVersion(this.config.version);
			if(sver < this.#parseVersion(VERSION)) {
				// 升级存档
				for(const fn of this.#upgradeFn) {
					// 这里必须这么写，否则编译后，调用升级函数时，this指向会出错
					fn.call(this, sver, game);
				}
			}
			const saves = this.config.save;
			const year = 365 * 24 * 60 * 60 * 1000;
			for(let i = saves.length - 1; i >= 0; i--) {
				const save = saves[i];
				// 检查save是否是当前存档
				if(save.guid === game.telemetry.guid) {
					hasSave = true;
					save.time = Date.now();
					this.#data = save;
				} else {
					// 删除1年未游玩的存档
					if(Date.now() - save.time > year) {
						saves.splice(saves.indexOf(save), 1);
					}
				}
			}
		}
		log.debug("hasSave:", hasSave);
		if(!hasSave) {
			// 不存在游戏存档，创建新存档
			this.#data.guid = game.telemetry.guid;
			this.config.save.push(this.#data);
		}
	}

	init(game: Game, options: readonly Option[]): void {
		// 加载存档
		this.#loadConfig(game);

		
		// 检查config中的所有flag是否都在option中，如果不在，则删除
		const crossFlag: string[] = options.map(opt => opt.crossSaver ? opt.flag : undefined).filter((flag) => flag !== undefined);
		for(const flag of Object.keys(this.config.flags)) {
			log.debug("include:", crossFlag.includes(flag));
			if(!crossFlag.includes(flag)) {
				delete this.config.flags[flag];
			}
		}
		const flags: string[] = options.map(opt => !opt.crossSaver ? opt.flag : undefined).filter((flag) => flag !== undefined);
		for(const flag of Object.keys(this.#data.flags)) {
			log.debug("include:", flags.includes(flag));
			if(!flags.includes(flag)) {
				delete this.#data.flags[flag];
			}
		}
		log.debug("config:", this.config);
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
		let rs;
		if(flag in this.config.flags) {
			rs = this.config.flags[flag];
		} else {
			rs = this.#data.flags[flag];
		}
		return rs ? JSON.parse(JSON.stringify(rs)) : undefined;
	}

	set(flag: string, value: any, crossSaver: boolean): void {
		if(value === undefined) {
			this.del(flag, crossSaver);
		} else {
			if(crossSaver) {
				this.config.flags[flag] = value;
			} else {
				this.#data.flags[flag] = value;
			}
			log.debug(`设置${crossSaver ? "跨存档" : "当前存档"}选项 ${flag}:`, value);
			this.#save();
		}
	}

	del(flag: string, crossSaver: boolean): void {
		if(crossSaver) {
			delete this.config.flags[flag];
		} else {
			delete this.#data.flags[flag];
		}
		log.debug(`删除${crossSaver ? "跨存档" : "当前存档"}选项 ${flag}`);
		this.#save();
	}
}

const setting = new Setting();

export {setting}
