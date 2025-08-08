/**
 * @author XiaoLOrange
 * @time 2025.08.08
 * @title
 */

function randomStr() {
	return Math.random().toString(36).substring(2, 15);
}

export {randomStr}