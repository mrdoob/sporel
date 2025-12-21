import {
	Fn, If, uniform, storage, instanceIndex,
	float, vec2,
	sin, cos, fract, dot
} from 'three/tsl';

function SimulationNode( positionBuffer, originBuffer, count, size ) {

	const timerUniform = uniform( 0 );
	const opacityUniform = uniform( 0 );

	const computeNode = Fn( () => {

		const positionStorage = storage( positionBuffer, 'vec4', count );
		const originStorage = storage( originBuffer, 'vec4', count );

		const pos = positionStorage.element( instanceIndex );
		const origin = originStorage.element( instanceIndex );

		// Calculate UV like the original shader: vec2((i % size) / size, floor(i / size) / size)
		const uvX = float( instanceIndex ).mod( size ).div( size );
		const uvY = float( instanceIndex ).div( size ).floor().div( size );

		// Original random function: fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453)
		const seed = vec2( uvX.add( timerUniform ), uvY.add( timerUniform ) );
		const rand = fract( sin( dot( seed, vec2( 12.9898, 78.233 ) ) ).mul( 43758.5453 ) );

		// Reset particle if random > 0.99 or opacity <= 0
		If( rand.greaterThan( 0.99 ).or( pos.w.lessThanEqual( 0 ) ), () => {

			pos.xyz.assign( origin.xyz );
			pos.w.assign( opacityUniform );

		} ).Else( () => {

			const x = pos.x.add( timerUniform.mul( 5 ) );
			const y = pos.y;
			const z = pos.z.add( timerUniform.mul( 4 ) );

			pos.x.addAssign( sin( y.mul( 0.033 ) ).mul( cos( z.mul( 0.037 ) ) ).mul( 0.4 ) );
			pos.y.addAssign( sin( x.mul( 0.035 ) ).mul( cos( x.mul( 0.035 ) ) ).mul( 0.4 ) );
			pos.z.addAssign( sin( x.mul( 0.037 ) ).mul( cos( y.mul( 0.033 ) ) ).mul( 0.4 ) );
			pos.w.subAssign( 0.00001 );

		} );

	} )().compute( count );

	return {

		computeNode: computeNode,

		setTimer: function ( value ) {

			timerUniform.value = value;
			return this;

		},

		setOpacity: function ( value ) {

			opacityUniform.value = value;
			return this;

		}

	};

}

export { SimulationNode };
