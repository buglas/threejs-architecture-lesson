import { Vector4 } from '../../math/Vector4.js';

/**
 * GL 固定功能状态的最小封装。
 * Mini 版仅包含 clearColor、useProgram、viewport，不含深度/混合/裁剪等。
 */
function WebGLStateMini( gl ) {
	// 颜色缓冲区,如果当前颜色与传入颜色相同，则不进行操作
	function ColorBuffer() {
		const color = new Vector4();
		const currentColorClear = new Vector4( 0, 0, 0, 0 );
		return {
			setClear: function ( r, g, b, a ) {
				color.set( r, g, b, a );
				if ( currentColorClear.equals( color ) === false ) {
					gl.clearColor( r, g, b, a );
					currentColorClear.copy( color );
				}
			},
		};
	}
	// 颜色缓冲区实例
	const colorBuffer = new ColorBuffer();
	// 当前程序
	let currentProgram = null;
	// 设置颜色缓冲区清除颜色
	colorBuffer.setClear( 0, 0, 0, 1 );
	// 当前视口
	const currentViewport = new Vector4()

	// 使用着色器程序,如果当前程序与传入程序相同，则不进行操作
	function useProgram( program ) {
		if ( currentProgram !== program ) {
			gl.useProgram( program );
			currentProgram = program;
			return true;
		}
		return false;
	}
	// 设置视口,如果当前视口与传入视口相同，则不进行操作
	function viewport( viewport ) {
		if ( currentViewport.equals( viewport ) === false ) {
			gl.viewport( viewport.x, viewport.y, viewport.z, viewport.w );
			currentViewport.copy( viewport );
		}
	}
	return {
		buffers: {
			color: colorBuffer,
		},
		useProgram: useProgram,
		viewport: viewport,
	};
}

export { WebGLStateMini };
