import { Color } from '../../math/Color.js';

/**
 * 背景
 * Mini 版使用固定黄色，完整版会根据 scene.background 渲染天空盒或纯色。
 */
function WebGLBackgroundMini( renderer, state ) {
	const clearColor = new Color( 0xffff00 );
	function render() {
		state.buffers.color.setClear( clearColor.r, clearColor.g, clearColor.b );
		renderer.clear();
	}
	return {
		render: render,
	};
}

export { WebGLBackgroundMini };
