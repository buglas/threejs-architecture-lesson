import { FloatType, HalfFloatType, RGBAFormat, UnsignedByteType } from '../../constants.js';
import { warn } from '../../utils.js';

function WebGLCapabilitiesMini( gl, extensions, parameters, utils ) {


	let precision = parameters.precision !== undefined ? parameters.precision : 'highp';

	return {

		precision: precision,

	};

}


export { WebGLCapabilitiesMini };
