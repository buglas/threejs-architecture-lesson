import * as meshmini from './ShaderLib/meshmini.glsl.js';

/** GLSL 源码片段索引，供 ShaderLibMini 引用 */
export const ShaderChunkMini = {
	meshmini_vert: meshmini.vertex,
	meshmini_frag: meshmini.fragment,
};
