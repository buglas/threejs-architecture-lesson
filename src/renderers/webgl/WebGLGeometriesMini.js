/**
 * 几何体 GPU 数据管理：将 BufferGeometry 的各 attribute 同步到 WebGL buffer。
 */
function WebGLGeometriesMini( gl, attributes, bindingStates ) {
	const geometries = {};

	/** geometry 销毁时释放其关联的所有 VAO */
	function onGeometryDispose( event ) {
		const geometry = event.target;
		attributes.remove( geometry.index );
		for ( const name in geometry.attributes ) {
			attributes.remove( geometry.attributes[ name ] );
		}
		geometry.removeEventListener( 'dispose', onGeometryDispose );
		delete geometries[ geometry.id ];
		bindingStates.releaseStatesOfGeometry( geometry );
	}
	/** 获取 geometry ，如果 geometry 已注册，则直接返回原 geometry 引用，否则注册 geometry 并返回 */
	function get( geometry ) {
		if ( geometries[ geometry.id ] === true ) return geometry;
		geometry.addEventListener( 'dispose', onGeometryDispose );
		geometries[ geometry.id ] = true;
		return geometry;
	}
	/** 遍历 geometry 全部 attribute，按需创建或更新 GPU buffer 
	 * geometry: BufferGeometry
	*/
	function update( geometry ) {
		const geometryAttributes = geometry.attributes;
		for ( const name in geometryAttributes ) {
			attributes.update( geometryAttributes[ name ], gl.ARRAY_BUFFER );
		}
	}
	return {
		get: get,
		update: update,
	};
}

export { WebGLGeometriesMini };