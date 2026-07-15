import { Color } from '../../math/Color.js';
import { Vector2 } from '../../math/Vector2.js';
import { Vector3 } from '../../math/Vector3.js';
import { Matrix3 } from '../../math/Matrix3.js';

// Uniforms library for shared webgl shaders
const UniformsLibMini = {

	commonmini: {
		diffuse: { value: /*@__PURE__*/ new Color( 0xffffff ) },
	},

};

export { UniformsLibMini };
