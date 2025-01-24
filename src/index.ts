// 首先加载moe，否则后续其它模块使用moe的时候会出现moe从其它模块import的字段未定义的情况
import { moe } from "./moe";
import "./option/optionLoader"

// TODO 1. 设置仓库容量条的长度，半屏的时候，进度条会过长
// TODO 2. 页面上方保存按钮旁边添加【MOE保存】，【MOE导入存档】按钮
// TODO 3. 将changeTab修改为使用domNode实现
// TODO 4. 将互斥选项修改为单选
// TODO 5. 将所有选项的时间修改为可自定义，但是有一个默认值
// TODO 6. 资源合成做一个优先级，比如，铁先尝试合成钢，合成失败再尝试合成金属板
(function() {
	"use strict";

	moe.load();

})();