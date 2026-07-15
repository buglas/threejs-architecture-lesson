/**
 * 管理 BufferAttribute 与 WebGL buffer 的映射。
 * 首次上传用 bufferData，后续仅在 attribute.version 变化时用 bufferSubData 增量更新。
 */
function WebGLAttributesMini( gl ) {
	const buffers = new WeakMap();
	/** 首次创建 GPU 端 ARRAY_BUFFER 并上传完整数据 */
	function createBuffer( attribute, bufferType ) {
		const array = attribute.array;
		const usage = attribute.usage;
		const size = array.byteLength;
		const buffer = gl.createBuffer();
		gl.bindBuffer( bufferType, buffer );
		gl.bufferData( bufferType, array, usage );
		let type;
		if ( array instanceof Float32Array ) {
			type = gl.FLOAT;
		}
		return {
			buffer: buffer,
			type: type,
			bytesPerElement: array.BYTES_PER_ELEMENT,
			version: attribute.version,
			size: size
		};
	}
	/** 顶点数据变更时，原地更新已有 buffer（不支持改变 array 字节长度） */
	function updateBuffer( buffer, attribute, bufferType ) {
		gl.bindBuffer( bufferType, buffer );
		// TODO: 支持 updateRanges
		gl.bufferSubData( bufferType, 0, attribute.array );
	}

	/** 获取 attribute 对应的 GPU buffer */
	function get( attribute ) {
		return buffers.get( attribute );
	}

	/** 删除 attribute 对应的 GPU buffer */
	function remove( attribute ) {
		const data = buffers.get( attribute );
		if ( data ) {
			gl.deleteBuffer( data.buffer );
			buffers.delete( attribute );
		}
	}

	/** 更新 attribute 对应的 GPU buffer 
	 * attribute: BufferAttribute
	*/
	function update( attribute, bufferType ) {
		const data = buffers.get( attribute );
		console.log('attribute',attribute);
		if ( data === undefined ) {
			buffers.set( attribute, createBuffer( attribute, bufferType ) );
		} else if ( data.version < attribute.version ) {
			if ( data.size !== attribute.array.byteLength ) {
				throw new Error( 'THREE.WebGLAttributesMini: The size of the buffer attribute\'s array buffer does not match the original size. Resizing buffer attributes is not supported.' );
			}
			updateBuffer( data.buffer, attribute, bufferType );
			data.version = attribute.version;
		}
	}
	return {
		get: get,
		remove: remove,
		update: update
	};
}

export { WebGLAttributesMini };