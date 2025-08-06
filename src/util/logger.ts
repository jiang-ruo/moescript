/**
 * @author XiaoLOrange
 * @time 2025.08.05
 * @title 日志模块
 */
import {Game} from "../kittensgame";
declare const gamePage: Game;

enum LogLevel {
	none, // 无日志
	error, // 最严重的日志级别
	warn, // 潜在问题
	info, // 关键信息
	http, // HTTP 请求相关信息
	verbose, // 更详细的信息
	debug, // 调试信息
	silly // 最详细的日志级别
}

const LOG_PREFIX = "喵喵插件~:"
const DEFAULT_LOG_LEVEL = LogLevel.silly;
const LOG_TAG = "moeLogger";

interface Logger<T extends Function> {
	/**
	 * 级别0
	 * 是最严重的日志级别，通常用于记录程序运行时出现的错误信息，这些错误会导致程序无法正常工作或者功能受损。例如，数据库连接失败、文件读写错误等。
	 * @param msg
	 */
	error: T;
	/**
	 * 级别1
	 * 表示潜在的问题，虽然不会立即导致程序崩溃，但可能会在未来引发问题。比如，配置文件中的某些参数即将过期，或者系统资源快耗尽。
	 * @param msg
	 */
	warn: T;
	/**
	 * 级别2
	 * 用于记录程序运行过程中的关键信息，帮助开发者了解程序的运行状态。例如，服务器启动成功、用户登录等。
	 * @param msg
	 */
	info: T;
	/**
	 * 级别3
	 * 专门用于记录 HTTP 请求相关的信息，在 Web 应用里能帮助开发者追踪请求的处理情况。比如，记录请求的 URL、状态码等。
	 * @param msg
	 */
	http: T;
	/**
	 * 级别4
	 * 提供比 info 更详细的信息，主要用于调试和排查问题。不过，这类日志信息较多，可能会影响性能，一般在开发环境使用。
	 * @param msg
	 */
	verbose: T;
	/**
	 * 级别5
	 * 级别日志用于开发阶段的调试，记录详细的程序执行信息，像变量的值、函数的调用等。
	 * @param msg
	 */
	debug: T;
	/**
	 * 级别6
	 * 是最详细的日志级别，包含大量的调试信息，通常在深度调试时使用，生产环境一般不会启用。
	 * @param msg
	 */
	silly: T;
}

class ConsoleLog implements Logger<(...logs: any) => void> {
	#level: LogLevel;
	//@ts-ignore - 忽略该变量未使用的问题。
	#module: string;
	constructor(module: string, level: LogLevel = DEFAULT_LOG_LEVEL) {
		this.#level = level ?? DEFAULT_LOG_LEVEL;
		this.#module = module;
	}
	error(...logs: any): void {
		if (this.#level < LogLevel.error) return;
		console.error(LOG_PREFIX, ...logs);
	}
	warn(...logs: any): void {
		if (this.#level < LogLevel.warn) return;
		console.warn(LOG_PREFIX, ...logs);
	}
	info(...logs: any): void {
		if (this.#level < LogLevel.info) return;
		console.log(LOG_PREFIX, ...logs);
	}
	http(...logs: any): void {
		if (this.#level < LogLevel.http) return;
		this.info(...logs);
	}
	verbose(...logs: any): void {
		if (this.#level < LogLevel.verbose) return;
		this.http(...logs);
	}
	debug(...logs: any): void {
		if (this.#level < LogLevel.debug) return;
		console.debug(...logs);
	}
	silly(...logs: any): void {
		if (this.#level < LogLevel.silly) return;
		this.debug(...logs);
	}

}

class MoeLog implements Logger<(msg: string, noBullet?: boolean) => void> {
	#level: LogLevel;
	//@ts-ignore - 忽略该变量未使用的问题。
	#module: string;
	constructor(module: string, level: LogLevel = DEFAULT_LOG_LEVEL) {
		this.#level = level ?? DEFAULT_LOG_LEVEL;
		this.#module = module;
	}
	error(msg: string, noBullet: boolean = false): void {
		if (this.#level < LogLevel.error) return;
		gamePage.msg(msg, "alert", LOG_TAG, noBullet);
	}
	warn(msg: string, noBullet: boolean = false): void {
		if (this.#level < LogLevel.warn) return;
		gamePage.msg(msg, "important", LOG_TAG, noBullet);
	}
	info(msg: string, noBullet: boolean = false): void {
		if (this.#level < LogLevel.info) return;
		gamePage.msg(msg, "default", LOG_TAG, noBullet);
	}
	http(msg: string, noBullet: boolean = false): void {
		if (this.#level < LogLevel.http) return;
		this.info(msg, noBullet);
	}
	verbose(msg: string, noBullet: boolean = false): void {
		if (this.#level < LogLevel.verbose) return;
		this.http(msg, noBullet);
	}
	debug(msg: string, noBullet: boolean = false): void {
		if (this.#level < LogLevel.debug) return;
		gamePage.msg(msg, "notice", LOG_TAG, noBullet);
	}
	silly(msg: string, noBullet: boolean = false): void {
		if (this.#level < LogLevel.silly) return;
		gamePage.msg(msg, "urgent", LOG_TAG, noBullet);
	}
}

type LogOption = {
	// 日志级别
	level: LogLevel;
}

type LoggerType = {
	"console": (...logs: any) => void;
	"moe": (msg: string, noBullet?: boolean) => void; // Not implemented yet
}

function getLogger<T extends keyof LoggerType>(module: string, type: T = <T>"console", option?: LogOption): Logger<LoggerType[T]> {
	if (type === "moe") {
		return <Logger<LoggerType[T]>><unknown>new MoeLog(module, option?.level);
	} else {
		return <Logger<LoggerType[T]>><unknown>new ConsoleLog(module, option?.level);
	}
}

export { getLogger, LogLevel }