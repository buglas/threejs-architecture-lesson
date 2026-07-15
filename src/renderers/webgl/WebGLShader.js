function WebGLShader( gl, type, string ) {

	const shader = gl.createShader( type );

	gl.shaderSource( shader, string );
	gl.compileShader( shader );
	
	// shader：指向 GPU 侧 shader 资源的 JS 句柄
	return shader;

}

export { WebGLShader };
