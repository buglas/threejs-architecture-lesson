import { Material } from './Material.js';
import { Color } from '../math/Color.js';

/**
 * A minimal material.
 * Not affected by lights, fog, or textures.
 *
 * @augments Material
 */
class MeshMiniMaterial extends Material {
	constructor( parameters ) {
		super();
		this.isMeshMiniMaterial = true;
		this.type = 'MeshMiniMaterial';

		/**
		 * Color of the material. Maps to the `diffuse` uniform in meshmini.glsl.js.
		 *
		 * @type {Color}
		 * @default (1,1,1)
		 */
		this.color = new Color( 0xffffff );

		/**
		 * MeshMiniMaterial has no fog support in its shader.
		 *
		 * @type {boolean}
		 * @default false
		 */
		this.fog = false;
		this.setValues( parameters );
	}

	copy( source ) {
		super.copy( source );
		this.color.copy( source.color );
		this.fog = source.fog;
		return this;
	}
}

export { MeshMiniMaterial };
