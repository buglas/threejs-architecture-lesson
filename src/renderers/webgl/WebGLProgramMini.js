import { WebGLUniformsMini } from './WebGLUniformsMini.js';
import { WebGLShader } from './WebGLShader.js';

let programIdCount = 0;

/** 链接完成后，查询 shader 中所有 active attribute 的 location */
function fetchAttributeLocations( gl, program ) {
	const attributes = {};
	/** 获取 program 中所有 active attribute 的个数 */
	const n = gl.getProgramParameter( program, gl.ACTIVE_ATTRIBUTES );
	for ( let i = 0; i < n; i ++ ) {
		// 获取 program 中第 i 个 active attribute 的信息
		const info = gl.getActiveAttrib( program, i );
		// 获取 active attribute 的名称
		const name = info.name;
		// 获取 active attribute 的 location 大小
		let locationSize = 1;
		if ( info.type === gl.FLOAT_MAT2 ) locationSize = 2;
		if ( info.type === gl.FLOAT_MAT3 ) locationSize = 3;
		if ( info.type === gl.FLOAT_MAT4 ) locationSize = 4;
		attributes[ name ] = {
			type: info.type,
			location: gl.getAttribLocation( program, name ),
			locationSize: locationSize
		};
	}
	return attributes;
}

/** 生成精度声明字符串 */
function generatePrecision( parameters ) {
	return `precision ${parameters.precision} float;`;
}

/**
 * 单个 WebGL Program 的封装：拼接 GLSL → 编译 → 链接 → 缓存 uniform/attribute 位置。
 * prefix 注入 modelViewMatrix、projectionMatrix、position 等 Mini 版固定声明。
 * parameters: 编译 shader 所需的参数（源码、精度等）
 * {
 * 	shaderID: shaderID,
 * 	shaderType: material.type,
 * 	shaderName: material.name,
 * 	vertexShader: vertexShader,
 * 	fragmentShader: fragmentShader,
 * 	precision: precision,
 * 	uniforms:{}
 * }
 */
function WebGLProgramMini( renderer, cacheKey, parameters,bindingStates ) {
	const gl = renderer.getContext();
	let vertexShader = parameters.vertexShader;
	let fragmentShader = parameters.fragmentShader;
	const program = gl.createProgram();

	// WebGL2 固定使用 GLSL 300 es
	let versionString = '#version 300 es\n';

	// 顶点 shader 前缀：精度 + 矩阵 uniform + position 输入
	const prefixVertex = [
		generatePrecision( parameters ),
		'uniform mat4 modelViewMatrix;',
		'uniform mat4 projectionMatrix;',
		'in vec3 position;',
	].join( '\n' ) + '\n';

	// 片元 shader 前缀：指定 color attachment 0 的输出变量
	const prefixFragment = [
		'layout(location = 0) out highp vec4 pc_fragColor;',
		generatePrecision( parameters ),
	].join( '\n' ) + '\n';

	const vertexGlsl = versionString + prefixVertex + vertexShader;
	const fragmentGlsl = versionString + prefixFragment + fragmentShader;
	const glVertexShader = WebGLShader( gl, gl.VERTEX_SHADER, vertexGlsl );
	const glFragmentShader = WebGLShader( gl, gl.FRAGMENT_SHADER, fragmentGlsl );
	gl.attachShader( program, glVertexShader );
	gl.attachShader( program, glFragmentShader );
	gl.linkProgram( program );

	/** 首次访问 uniform/attribute 时懒加载 location 信息 */
	function onFirstUse( self ) {
		gl.deleteShader( glVertexShader );
		gl.deleteShader( glFragmentShader );
		cachedUniforms = new WebGLUniformsMini( gl, program );
		cachedAttributes = fetchAttributeLocations( gl, program );
	}
	let cachedUniforms;
	this.getUniforms = function () {
		if ( cachedUniforms === undefined ) {
			onFirstUse( this );
		}
		return cachedUniforms;
	};
	let cachedAttributes;
	this.getAttributes = function () {
		if ( cachedAttributes === undefined ) {
			onFirstUse( this );
		}
		return cachedAttributes;
	};
	this.destroy = function () {
		bindingStates.releaseStatesOfProgram( this );
		gl.deleteProgram( program );
		this.program = undefined;

	};
	this.type = parameters.shaderType;
	this.name = parameters.shaderName;
	this.id = programIdCount ++;
	this.cacheKey = cacheKey;
	this.usedTimes = 1;
	this.program = program;
	this.vertexShader = glVertexShader;
	this.fragmentShader = glFragmentShader;
	return this;
}

export { WebGLProgramMini };
