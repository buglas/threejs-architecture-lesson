/**
 * 物体级几何体更新：从 Mesh 取出 geometry，触发 GPU buffer 同步。
 * geometries: WebGLGeometriesMini
 */
function WebGLObjectsMini( geometries ) {
	//object:Mesh
	function update( object ) {
		// 从Mesh中取出geometry
		const geometry = object.geometry;
		// 从geometries中取出buffergeometry
		const buffergeometry = geometries.get( geometry );
		// 更新buffergeometry
		geometries.update( buffergeometry );
		// 返回buffergeometry
		return buffergeometry;
	}
	return {
		update: update
	};
}

export { WebGLObjectsMini };
