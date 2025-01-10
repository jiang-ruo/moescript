// 首先加载moe，否则后续其它模块使用moe的时候会出现moe从其它模块import的字段未定义的情况
import { moe } from "./moe";
import "./option/optionLoader"

// TODO 1. 设置仓库容量条的长度
// TODO 2. 在进入页面的时候，自动开启加速
// TODO 3. 页面上方保存按钮旁边添加【MOE保存】，【MOE导入存档】按钮
(function() {
	"use strict";

	moe.load();

})();