
// 引入项目中的文件：
import Test from './test'


(function(){
	
	// => { '4': 1, '6': 2 }
	console.log([6.1, 4.2, 6.3])

	const test = new Test()
	test.doTest()

	console.log('new content')
})();

