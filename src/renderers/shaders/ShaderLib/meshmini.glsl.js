// 顶点着色器：MVP 变换（modelViewMatrix、projectionMatrix 由 WebGLProgramMini prefix 注入）
export const vertex = /* glsl */`
void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`;

// 片元着色器：输出纯色（diffuse 由 MeshMiniMaterial.color 经 WebGLMaterialsMini 上传）
export const fragment = /* glsl */`
uniform vec3 diffuse;
void main() {
	pc_fragColor = vec4( diffuse, 1.0 );
}
`;

// #include <colorspace_fragment>
