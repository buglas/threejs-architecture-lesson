import { ShaderChunkMini } from './ShaderChunkMini.js';
import { mergeUniforms } from './UniformsUtils.js';
import { Vector2 } from '../../math/Vector2.js';
import { Vector3 } from '../../math/Vector3.js';
import { Color } from '../../math/Color.js';
import { Matrix3 } from '../../math/Matrix3.js';
import { UniformsLibMini } from './UniformsLibMini.js';

/**
 * Mini 版内置 shader 库。
 * WebGLProgramsMini 通过 shaderIDs[ 'MeshMiniMaterial' ] → 'mini' 查找此处的定义。
 */
const ShaderLibMini = {
	mini: {
		uniforms: {
			diffuse: { value: /*@__PURE__*/ new Color( 0xffffff ) }
		},
		vertexShader: ShaderChunkMini.meshmini_vert,
		fragmentShader: ShaderChunkMini.meshmini_frag
	},

};

export { ShaderLibMini };
