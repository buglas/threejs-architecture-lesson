/**
 * 将 JS 侧 Material 属性同步到 shader uniform 对象。
 * Mini 版仅处理 MeshMiniMaterial 的 diffuse（纯色）颜色。
 */
function WebGLMaterialsMini() {
	// 刷新材质的uniforms,uniforms 是WebGLUniformsMini的实例
	function refreshMaterialUniforms( uniforms, material ) {
		if ( material.isMeshMiniMaterial ) {
			uniforms.diffuse.value.copy( material.color );
		}
	}
	return {
		refreshMaterialUniforms: refreshMaterialUniforms
	};
}

export { WebGLMaterialsMini };