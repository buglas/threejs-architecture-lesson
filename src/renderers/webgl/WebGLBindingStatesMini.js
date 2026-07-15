/**
 * 管理 VAO（Vertex Array Object）与顶点属性绑定。
 * 按 geometry.id + program.id 缓存 VAO，仅在 attribute version 变化时重新绑定。
 */
function WebGLBindingStatesMini( gl, attributes ) {
	// 缓存 VAO 与顶点属性：bindingStates[ geometryId ][ programId ] → { object: VAO, attributes: {...} }
	const bindingStates = {};
	// 当前绑定的 VAO
	let currentState = null;
	/**
	 * 根据geometry和program 绑定 VAO 
	 * 切换 geometry和program 时才 bindVertexArray；数据未变则跳过 vertexAttribPointer。
	 */
	function setup( program, geometry ) {
		const state = getBindingState( geometry, program );
		if ( currentState !== state ) {
			currentState = state;
			gl.bindVertexArray( state.object );
		}
		if ( needsUpdate( state, geometry, program ) ) {
			setupVertexAttributes( program, geometry );
			saveCache( state, geometry, program );
		}
	}
	/** 获取 geometry/program 对应的 VAO */
	function getBindingState( geometry, program ) {
		let geometryMap = bindingStates[ geometry.id ];
		if ( geometryMap === undefined ) {
			geometryMap = {};
			bindingStates[ geometry.id ] = geometryMap;
		}
		let state = geometryMap[ program.id ];
		if ( state === undefined ) {
			state = {
				geometry: null,
				program: null,
				object: gl.createVertexArray(),
				attributes: {},
			};
			geometryMap[ program.id ] = state;
		}
		return state;
	}
	/** 比较缓存的 geometry/program id 与各 attribute 的 version */
	function needsUpdate( state, geometry, program ) {
		if ( state.geometry !== geometry.id || state.program !== program.id ) {
			return true;
		}
		// 比较 geometry 的 attributes 的 version
		const geometryAttributes = geometry.attributes;
		for ( const name in geometryAttributes ) {
			const attribute = geometryAttributes[ name ];
			const cached = state.attributes[ name ];
			if ( cached === undefined || cached.version !== attribute.version ) {
				return true;
			}
		}
		return false;
	}
	/** 保存缓存的 geometry/program id 与各 attribute 的 version */
	function saveCache( state, geometry, program ) {
		state.geometry = geometry.id;
		state.program = program.id;
		const geometryAttributes = geometry.attributes;
		for ( const name in geometryAttributes ) {
			const attribute = geometryAttributes[ name ];
			let cached = state.attributes[ name ];
			if ( cached === undefined ) {
				cached = {};
				state.attributes[ name ] = cached;
			}
			cached.version = attribute.version;
		}
	}

	/**
	 * 将 geometry 的 position 等属性绑定到 shader 对应的 attribute location。
	 * Mini 版固定使用 location 0（对应 prefix 中 in vec3 position）。
	 */
	function setupVertexAttributes( program, geometry ) {
		const programAttribute = program.getAttributes().position;
		const geometryAttribute = geometry.attributes.position;
		const normalized = geometryAttribute.normalized;
		const size = geometryAttribute.itemSize;
		const attribute = attributes.get( geometryAttribute );
		const buffer = attribute.buffer;
		const type = attribute.type;
		const bytesPerElement = attribute.bytesPerElement;
		gl.enableVertexAttribArray( programAttribute.location );
		gl.bindBuffer( gl.ARRAY_BUFFER, buffer );
		gl.vertexAttribPointer(
			programAttribute.location,
			size,
			type,
			normalized,
			size * bytesPerElement,
			0
		);
	}
	/** program 销毁时释放其关联的所有 VAO */
	function releaseStatesOfProgram( program ) {
		for ( const geometryId in bindingStates ) {
			const geometryMap = bindingStates[ geometryId ];
			const state = geometryMap[ program.id ];
			if ( state !== undefined ) {
				if ( currentState === state ) {
					currentState = null;
				}
				gl.deleteVertexArray( state.object );
				delete geometryMap[ program.id ];
			}
		}
	}
	/** geometry 销毁时释放其关联的所有 VAO */
	function releaseStatesOfGeometry( geometry ) {
		const geometryMap = bindingStates[ geometry.id ];
		if ( geometryMap === undefined ) return;
		for ( const programId in geometryMap ) {
			const state = geometryMap[ programId ];
			if ( state !== undefined ) {
				if ( currentState === state ) {
					currentState = null;
				}
				gl.deleteVertexArray( state.object );
			}
		}
		delete bindingStates[ geometry.id ];
	}
	return {
		setup: setup,
		releaseStatesOfProgram: releaseStatesOfProgram,
		releaseStatesOfGeometry: releaseStatesOfGeometry,
	};
}

export { WebGLBindingStatesMini };