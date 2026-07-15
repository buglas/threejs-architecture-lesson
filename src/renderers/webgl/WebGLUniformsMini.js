

// Matrix uniform 上传时使用临时 Float32Array，避免每帧分配
const mat4array = new Float32Array( 16 );

function arraysEqual( a, b ) {
	if ( a.length !== b.length ) return false;
	for ( let i = 0, l = a.length; i < l; i ++ ) {
		if ( a[ i ] !== b[ i ] ) return false;
	}
	return true;
}

function copyArray( a, b ) {
	for ( let i = 0, l = b.length; i < l; i ++ ) {
		a[ i ] = b[ i ];
	}
}

function setValueV3f( gl, v ) {
	const cache = this.cache;
	if ( v.x !== undefined ) {
		if ( cache[ 0 ] !== v.x || cache[ 1 ] !== v.y || cache[ 2 ] !== v.z ) {
			gl.uniform3f( this.addr, v.x, v.y, v.z );
			cache[ 0 ] = v.x;
			cache[ 1 ] = v.y;
			cache[ 2 ] = v.z;
		}
	} else if ( v.r !== undefined ) {
		if ( cache[ 0 ] !== v.r || cache[ 1 ] !== v.g || cache[ 2 ] !== v.b ) {
			gl.uniform3f( this.addr, v.r, v.g, v.b );
			cache[ 0 ] = v.r;
			cache[ 1 ] = v.g;
			cache[ 2 ] = v.b;
		}
	} else {
		if ( arraysEqual( cache, v ) ) return;
		gl.uniform3fv( this.addr, v );
		copyArray( cache, v );
	}
}

function setValueM4( gl, v ) {
	const cache = this.cache;
	const elements = v.elements;
	if ( elements === undefined ) {
		if ( arraysEqual( cache, v ) ) return;
		gl.uniformMatrix4fv( this.addr, false, v );
		copyArray( cache, v );
	} else {
		if ( arraysEqual( cache, elements ) ) return;
		mat4array.set( elements );
		gl.uniformMatrix4fv( this.addr, false, mat4array );
		copyArray( cache, elements );
	}
}

/** 根据 GL uniform type 常量选择对应的 gl.uniform* 函数 */
function getSingularSetter( type ) {
	switch ( type ) {
		case 0x8b51: return setValueV3f; // _VEC3
		case 0x8b5c: return setValueM4; // _MAT4
	}
}


// --- Uniform Classes ---

/** 单个 uniform 变量：保存 GPU location (addr) 和对应的 setValue 函数 */
class SingleUniform {
	constructor( id, activeInfo, addr ) {
		this.id = id;
		this.addr = addr;
		this.cache = [];
		this.type = activeInfo.type;
		this.setValue = getSingularSetter( activeInfo.type );
		console.log( 'activeInfo', activeInfo );
	}
}

function addUniform( container, uniformObject ) {
	container.seq.push( uniformObject );
	container.map[ uniformObject.id ] = uniformObject;
	// console.log( 'addUniform', container );
}

function parseUniform( activeInfo, addr, container ) {
	const path = activeInfo.name;
	addUniform( container, new SingleUniform( path, activeInfo, addr ) );
}

/**
 * 解析已链接 program 的全部 active uniform，建立 name → location 映射。
 * upload() 批量将 JS 侧 { value, needsUpdate } 同步到 GPU。
 */
class WebGLUniformsMini {
	constructor( gl, program ) {
		this.seq = [];
		this.map = {};
		const n = gl.getProgramParameter( program, gl.ACTIVE_UNIFORMS );
		console.log( 'gl.getProgramParameter( program, gl.ACTIVE_UNIFORMS )', n );
		for ( let i = 0; i < n; ++ i ) {
			const info = gl.getActiveUniform( program, i );
			// 获取uniform的location,用于后续上传uniform值
			const addr = gl.getUniformLocation( program, info.name );
			parseUniform( info, addr, this );
		}
		console.log( 'WebGLUniformsMini', this );
	}

	setValue( gl, name, value ) {
		const u = this.map[ name ];
		if ( u !== undefined ) u.setValue( gl, value );
	}

	/** 遍历材质 uniform 列表，调用对应的 gl.uniform* 上传 
	 * seq: WebGLUniformsMini的实例
	 * values: 材质的uniforms
	 * 
	*/
	static upload( gl, seq, values ) {
		console.log( 'upload', seq, values );
		for ( let i = 0, n = seq.length; i !== n; ++ i ) {
			const u = seq[ i ];
			const v = values[ u.id ];
			if ( v.needsUpdate !== false ) {
				u.setValue( gl, v.value );
			}
		}
	}

	/** 过滤出 shader 中存在且材质也定义了的 uniform，避免 upload 无效项 */
	static seqWithValue( seq, values ) {
		const r = [];
		for ( let i = 0, n = seq.length; i !== n; ++ i ) {
			const u = seq[ i ];
			if ( u.id in values ) r.push( u );
		}
		return r;
	}
}

export { WebGLUniformsMini }
