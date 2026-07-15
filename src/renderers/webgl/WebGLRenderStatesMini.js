/** 单帧渲染状态，Mini 版仅保存当前相机引用 */
function WebGLRenderState( extensions ) {
	function init( camera ) {
		state.camera = camera;
	}
	const state = {
		camera: null,
	};
	return {
		init: init,
		state: state,
	};
}

/**
 * 按 scene 和嵌套深度缓存 WebGLRenderState。
 * 完整版还会在此存储 lights、shadows、fog 等环境信息。
 */
function WebGLRenderStatesMini( extensions ) {
	// 根据 scene 缓存 WebGLRenderState,key 为 scene,value 为 WebGLRenderState 数组
	let renderStates = new WeakMap();
	// 根据 scene 和嵌套深度缓存 WebGLRenderState
	function get( scene, renderCallDepth = 0 ) {
		// 获取 scene 对应的渲染状态数组
		const renderStateArray = renderStates.get( scene );
		let renderState;
		// 如果 scene 对应的渲染状态数组不存在，则创建一个新的 WebGLRenderState
		if ( renderStateArray === undefined ) {
			renderState = new WebGLRenderState( extensions );
			renderStates.set( scene, [ renderState ] );
		} else {
			// 如果嵌套深度大于渲染状态数组长度，则创建一个新的 WebGLRenderState
			if ( renderCallDepth >= renderStateArray.length ) {
				renderState = new WebGLRenderState( extensions );
				renderStateArray.push( renderState );
			} else {
				renderState = renderStateArray[ renderCallDepth ];
			}
		}
		return renderState;
	}

	function dispose() {
		renderStates = new WeakMap();
	}

	return {
		get: get,
		dispose: dispose
	};

}


export { WebGLRenderStatesMini };
