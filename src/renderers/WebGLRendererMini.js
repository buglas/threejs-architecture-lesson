import { Vector4 } from '../math/Vector4.js';
import { WebGLAttributesMini } from './webgl/WebGLAttributesMini.js';
import { WebGLBackgroundMini } from './webgl/WebGLBackgroundMini.js';
import { WebGLBindingStatesMini } from './webgl/WebGLBindingStatesMini.js';
import { WebGLBufferRendererMini } from './webgl/WebGLBufferRendererMini.js';
import { WebGLGeometriesMini } from './webgl/WebGLGeometriesMini.js';
import { WebGLObjectsMini } from './webgl/WebGLObjectsMini.js';
import { WebGLProgramsMini } from './webgl/WebGLProgramsMini.js';
import { WebGLProperties } from './webgl/WebGLProperties.js';
import { WebGLRenderListMini } from './webgl/WebGLRenderListsMini.js';
import { WebGLStateMini } from './webgl/WebGLStateMini.js';
import { WebGLUniformsMini } from './webgl/WebGLUniformsMini.js';
import { WebGLMaterialsMini } from './webgl/WebGLMaterialsMini.js';
import { createCanvasElement } from '../utils.js';

/**
 * WebGL 渲染器精简版：保留「场景遍历 → 渲染列表 → 着色器 → VAO → drawArrays」主链路。
 * 仅支持 WebGL2、不透明物体、MeshMiniMaterial；无透明排序、阴影、多 Pass 等。
 */
class WebGLRendererMini {
	constructor( parameters = {} ) {
		const {
			canvas = createCanvasElement(),
		} = parameters;

		/** 当前帧的渲染项列表，仅在 render() 执行期间有效 */
		let currentRenderList = null;

		this.domElement = canvas;
		const _this = this;
		let _width = canvas.width;
		let _height = canvas.height;
		let _pixelRatio = 1;
		const _viewport = new Vector4( 0, 0, _width, _height );
		let _gl = canvas.getContext( 'webgl2', );

		// 各子系统实例，在 initGLContext 中初始化
		let state;
		let properties;
		let attributes, geometries, objects;
		let programCache, materials;
		let background, bufferRenderer;
		let bindingStates;

		/** 组装 WebGL 子系统，与完整版 WebGLRenderer 的 initGLContext 结构对应 */
		function initGLContext() {
			// 初始化 GL 状态
			state = new WebGLStateMini( _gl );
			// 初始化材质/对象运行时缓存
			properties = new WebGLProperties();
			// 初始化 BufferGeometry → GPU buffer 管线
			attributes = new WebGLAttributesMini( _gl );
			// 初始化 VAO 与顶点属性绑定
			bindingStates = new WebGLBindingStatesMini( _gl, attributes );
			// 初始化几何体管理，管理几何体缓存
			geometries = new WebGLGeometriesMini( _gl, attributes, bindingStates );
			// 初始化对象管理，管理对象缓存
			objects = new WebGLObjectsMini( geometries );
			// 初始化 shader 编译缓存
			programCache = new WebGLProgramsMini( _this, bindingStates );
			// 初始化材质 uniform 同步
			materials = new WebGLMaterialsMini();
			// 初始化清屏
			background = new WebGLBackgroundMini( _this, state );
			// 初始化底层 draw call
			bufferRenderer = new WebGLBufferRendererMini( _gl );
		}

		initGLContext();

		this.getContext = function () {
			return _gl;
		};

		// 设置画布大小
		this.setSize = function ( width, height ) {
			canvas.width = Math.floor( width * _pixelRatio );
			canvas.height = Math.floor( height * _pixelRatio );
			canvas.style.width = width + 'px';
			canvas.style.height = height + 'px';
			this.setViewport( 0, 0, width, height );
		};

		// 设置视口
		this.setViewport = function ( x, y, width, height ) {
			_viewport.set( x, y, width, height );
			state.viewport( _viewport );
		};

		// 清屏
		this.clear = function () {
			_gl.clear( _gl.COLOR_BUFFER_BIT );
		};

		/**
		 * 单个几何体的直接绘制入口：选 program → 绑 VAO → gl.drawArrays。
		 * 完整版 renderBufferDirect 还处理 Instancing、多 group、线框等，此处仅三角形。
		 */
		this.renderBufferDirect = function ( camera, scene, geometry, material, object ) {
			const program = setProgram( camera, scene, geometry, material, object );
			const position = geometry.attributes.position;
			// 设置 VAO 与顶点属性绑定
			bindingStates.setup( program, geometry ); 
			// 设置绘制模式
			bufferRenderer.setMode( _gl.TRIANGLES );
			// 绘制几何体
			bufferRenderer.render( 0, position.count );
		};

		/** 主渲染入口：遍历场景 → 清屏 → 按 opaque 列表逐对象绘制 */
		this.render = function ( scene, camera ) {
			camera.updateMatrixWorld();
			currentRenderList = new WebGLRenderListMini();
			projectObject( scene, camera );
			background.render( scene );
			renderScene( currentRenderList, scene, camera );
		};

		/** 深度优先遍历场景树，将 Mesh 的 geometry/material 推入渲染列表 */
		function projectObject( object, camera ) {
			if ( object.isMesh ) {
				// 将 BufferGeometry 同步到 GPU（attributes 有变化时才上传）
				const geometry = objects.update( object );
				const material = object.material;
				currentRenderList.push( object, geometry, material );
			}
			const children = object.children;
			for ( let i = 0, l = children.length; i < l; i ++ ) {
				projectObject( children[ i ], camera );
			}
		}

		/** Mini 版仅 opaque 队列，无 transparent 排序与多 Pass */
		function renderScene( currentRenderList, scene, camera ) {
			const { opaque: opaqueObjects } = currentRenderList;
			renderObjects( opaqueObjects, scene, camera );
		}

		function renderObjects( renderList, scene, camera ) {
			for ( let i = 0, l = renderList.length; i < l; i ++ ) {
				const renderItem = renderList[ i ];
				const { object, geometry, material } = renderItem;
				renderObject( object, scene, camera, geometry, material );
			}
		}

		function renderObject( object, scene, camera, geometry, material ) {
			// modelView = view × model，供顶点着色器变换
			object.modelViewMatrix.multiplyMatrices( camera.matrixWorldInverse, object.matrixWorld );
			_this.renderBufferDirect( camera, scene, geometry, material, object );
		}

		/**
		 * 按材质获取 WebGLProgramMini：先查材质级缓存，未命中则编译并写入全局 programsMap。
		 * currentProgram 相同时直接返回，避免重复 useProgram。
		 */
		function getProgram( material ) {
			const materialProperties = properties.get( material );
			const parameters = programCache.getParameters( material );
			const programCacheKey = programCache.getProgramCacheKey( parameters );
			let programs = materialProperties.programs;

			if ( programs === undefined ) {
				material.addEventListener( 'dispose', onMaterialDispose );
				programs = new Map();
				materialProperties.programs = programs;
			}

			let program = programs.get( programCacheKey );

			if ( program !== undefined && materialProperties.currentProgram === program ) {
				return program;
			}

			if ( program === undefined ) {
				parameters.uniforms = programCache.getUniforms( material );
				program = programCache.acquireProgram( parameters, programCacheKey );
				programs.set( programCacheKey, program );
				materialProperties.uniforms = parameters.uniforms;
				materialProperties.uniformsList = null; // 新 program 需重建 uniform 上传列表
			}

			materialProperties.currentProgram = program;
			return program;
		}

		/** 将 program 的 uniform 声明序列与材质 uniform 值配对，结果缓存供 upload 复用 */
		function getUniformList( materialProperties ) {
			if ( materialProperties.uniformsList === null ) {
				// 获取WebglProgram的uniforms
				const progUniforms = materialProperties.currentProgram.getUniforms();
				materialProperties.uniformsList = WebGLUniformsMini.seqWithValue( progUniforms.seq, materialProperties.uniforms );
			}

			return materialProperties.uniformsList;
		}

		/** 切换 shader、上传 projectionMatrix / modelViewMatrix 及材质 uniform 
		 * material: Material
		*/
		function setProgram( camera, scene, geometry, material, object ) {
			const materialProperties = properties.get( material );
			// 并向materialProperties.uniforms 写入WebglProgram的uniforms
			const program = getProgram( material );
			// 从program中获取uniforms,p_uniforms:WebGLUniformsMini
			const p_uniforms = program.getUniforms();
			// 自定义的uniforms，如ShaderLibMini.mini.uniforms
			const m_uniforms = materialProperties.uniforms;
			state.useProgram( program.program );
			// 设置projectionMatrix
			p_uniforms.setValue( _gl, 'projectionMatrix', camera.projectionMatrix );
			// 刷新材质的uniforms，将material的uniforms同步到program的m_uniforms
			materials.refreshMaterialUniforms( m_uniforms, material );
			// 上传材质的uniforms，将program的uniforms同步到GPU
			// getUniformList( materialProperties ) 获取program的uniforms列表
			WebGLUniformsMini.upload( _gl, getUniformList( materialProperties ), m_uniforms );
			// 设置modelViewMatrix
			p_uniforms.setValue( _gl, 'modelViewMatrix', object.modelViewMatrix );
			// 返回program
			return program;
		}

		/** 材质销毁时，释放 program 引用 */
		function onMaterialDispose( event ) {
			console.log('onMaterialDispose', event);
			const material = event.target;
			material.removeEventListener( 'dispose', onMaterialDispose );
			deallocateMaterial( material );
		}

		function deallocateMaterial( material ) {
			releaseMaterialProgramReferences( material );
			properties.remove( material );
		}

		function releaseMaterialProgramReferences( material ) {
			const materialProperties = properties.get( material );
			const programs = materialProperties.programs;
			if ( programs !== undefined ) {
				for ( const program of programs.values() ) {
					programCache.releaseProgram( program );
				}
			}
		}
	}
}

export { WebGLRendererMini };
