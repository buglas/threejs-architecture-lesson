/**
 * 最底层的 draw call 封装，对应 gl.drawArrays。
 */
function WebGLBufferRendererMini( gl ) {
	let mode;
	function setMode( value ) {
		mode = value;
	}
	function render( start, count ) {
		gl.drawArrays( mode, start, count );
	}
	this.setMode = setMode;
	this.render = render;
}

export { WebGLBufferRendererMini };
