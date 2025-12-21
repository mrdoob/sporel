import { Fn, uniform, storage, instanceIndex, float, vec2, vec4, sin, cos, dot, fract, If } from 'three/tsl';
import * as THREE from 'three';

// Random function
const rand = Fn( ([ co ]) => {
	return fract( sin( dot( co.xy, vec2( 12.9898, 78.233 ) ) ).mul( 43758.5453 ) );
} );

export const createSimulation = ( count ) => {

	const positionAttribute = new THREE.StorageBufferAttribute( count, 4 );
	const originAttribute = new THREE.StorageBufferAttribute( count, 4 );

	const positionBuffer = storage( positionAttribute, 'vec4', count );
	const originBuffer = storage( originAttribute, 'vec4', count );

	const timer = uniform( 0 );
	const opacity = uniform( 0 );

	const computeUpdate = Fn( () => {

		const index = instanceIndex;
		const pos = positionBuffer.element( index );
		const origin = originBuffer.element( index );

		// Simulate vUv logic from original shader for random seed
		// The original used a texture of size x size.
		const size = float( Math.sqrt( count ) );
		const uvX = float(index).mod( size ).div( size );
		const uvY = float(index).div( size ).floor().div( size );
		const vUv = vec2( uvX, uvY );

		const rnd = rand( vUv.add( timer ) );
		const life = pos.w;

		// if ( rand( vUv + timer ) > 0.99 || pos.w <= 0.0 )
		If( rnd.greaterThan( 0.99 ).or( life.lessThanEqual( 0.0 ) ), () => {

			pos.xyz.assign( origin.xyz );
			pos.w.assign( opacity );

		} ).Else( () => {

			const x = pos.x.add( timer.mul( 5.0 ) );
			const y = pos.y;
			const z = pos.z.add( timer.mul( 4.0 ) );

			pos.x.addAssign( sin( y.mul( 0.033 ) ).mul( cos( z.mul( 0.037 ) ) ).mul( 0.4 ) );
			pos.y.addAssign( sin( x.mul( 0.035 ) ).mul( cos( x.mul( 0.035 ) ) ).mul( 0.4 ) );
			pos.z.addAssign( sin( x.mul( 0.037 ) ).mul( cos( y.mul( 0.033 ) ) ).mul( 0.4 ) );
			pos.w.subAssign( 0.00001 );

		} );

	} );

	// We return the compute node and the uniforms/attributes so the main app can update/link them
	return {
		computeNode: computeUpdate().compute( count ),
		positionAttribute,
		originAttribute,
		timer,
		opacity
	};
};
