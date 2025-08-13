/**
 * @author XiaoLOrange
 * @time 2025.08.13
 * @title LZString 压缩解压工具
 */


declare const LZString: {
	compressToBase64(data: string): string;
	decompressFromBase64(data: string): string;

	compressToUTF16(data: string): string;
	decompressFromUTF16(data: string): string;
}

function compress(data: string) {
	return LZString.compressToBase64(data);
}
function decompress(data: string) {
	return LZString.decompressFromBase64(data);
}

export { compress, decompress };