import { WebGLProgramMini } from './WebGLProgramMini.js';
import { WebGLShaderCache } from './WebGLShaderCache.js';
import { ShaderLibMini } from '../shaders/ShaderLibMini.js';
import { UniformsUtils } from '../shaders/UniformsUtils.js';

/**
 * 着色器程序池：根据材质类型选择 shader 源码，编译/缓存 WebGLProgramMini。
 * 全局 programsMap 按 cacheKey 共享；每个 Material 另有独立的 programs Map。
 */
function WebGLProgramsMini( renderer, bindingStates ) {
	const programs = [];
	const programsMap = new Map();
	let precision = 'highp';
	// 内置材质类型 
	const shaderIDs = {
		MeshMiniMaterial: 'mini',
	};
	/** 收集编译 shader 所需的参数（源码、精度等）
	 * material: Material
	 */
	function getParameters( material ) {
		const shaderID = shaderIDs[ material.type ];
		const shader = ShaderLibMini[ shaderID ];
		let vertexShader = shader.vertexShader;
		let fragmentShader = shader.fragmentShader;
		const parameters = {
			shaderID: shaderID,
			shaderType: material.type,
			shaderName: material.name,
			vertexShader: vertexShader,
			fragmentShader: fragmentShader,
			precision: precision,
		};
		return parameters;
	}
	/** 获取用于缓冲 shader 的 cacheKey */
	function getProgramCacheKey( parameters ) {
		const array = [];
		array.push( parameters.shaderID );
		return array.join();
	}
	/** 获取在CPU中预定义的uniforms */
	function getUniforms( material ) {
		const shaderID = shaderIDs[ material.type ];
		const shader = ShaderLibMini[ shaderID ];
		let uniforms = UniformsUtils.clone( shader.uniforms );
		return uniforms;
	}
	/** 从programsMap 中获取program，如果获取不到，则创建新的program */
	function acquireProgram( parameters, cacheKey ) {
		let program = programsMap.get( cacheKey );
		if ( program !== undefined ) {
			++ program.usedTimes;
		} else {
			program = new WebGLProgramMini( renderer, cacheKey, parameters,bindingStates );
			programs.push( program );
			programsMap.set( cacheKey, program );
		}
		return program;
	}
	function releaseProgram( program ) {
		if ( -- program.usedTimes === 0 ) {
			// Remove from unordered set
			const i = programs.indexOf( program );
			programs[ i ] = programs[ programs.length - 1 ];
			programs.pop();
			// Remove from map
			programsMap.delete( program.cacheKey );
			// Free WebGL resources
			program.destroy();
		}
	}
	function releaseShaderCache( material ) {
		_customShaders.remove( material );
	}
	function dispose() {
		_customShaders.dispose();
	}

	return {
		getParameters: getParameters,
		getProgramCacheKey: getProgramCacheKey,
		getUniforms: getUniforms,
		acquireProgram: acquireProgram,
		releaseProgram: releaseProgram,
		programs: programs,
	};
}

export { WebGLProgramsMini };
