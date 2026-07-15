/**
 * 单帧渲染项列表。Mini 版只有 opaque 队列
 */
function WebGLRenderListMini() {
	const opaque = [];
	function push( object, geometry, material ) {
		opaque.push( {
			id: object.id,
			object: object,
			geometry: geometry,
			material: material,
		});
	}
	return {
		opaque: opaque,
		push: push,
	};
}

export { WebGLRenderListMini };
