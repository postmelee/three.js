import { HTMLTexture } from '../../../../src/textures/HTMLTexture.js';

export default QUnit.module( 'Textures', () => {

	QUnit.module( 'HTMLTexture', () => {

		QUnit.test( 'independent paint listeners on the same canvas', ( assert ) => {

			const canvas = document.createElement( 'canvas' );
			canvas.requestPaint = () => {};

			const onpaint = () => {};

			canvas.onpaint = onpaint;

			const a = document.createElement( 'div' );
			const b = document.createElement( 'div' );
			canvas.append( a, b );

			const first = new HTMLTexture( a );
			const second = new HTMLTexture( b );

			const paint = new Event( 'paint' );
			paint.changedElements = [ a ];
			canvas.dispatchEvent( paint );

			assert.strictEqual( first.version, 2, 'Updates the changed element' );
			assert.strictEqual( second.version, 1, 'Skips unchanged elements' );

			paint.changedElements = [ b ];
			canvas.dispatchEvent( paint );

			assert.strictEqual( first.version, 2, 'Skips changes to the sibling' );
			assert.strictEqual( second.version, 2, 'Updates the sibling independently' );

			second.dispose();

			paint.changedElements = [ a, b ];
			canvas.dispatchEvent( paint );

			assert.strictEqual( first.version, 3, 'Still updates after a sibling is disposed' );
			assert.strictEqual( second.version, 2, 'Stops listening after disposal' );

			a.remove();
			first.dispose();

			canvas.dispatchEvent( paint );
			assert.strictEqual( first.version, 3, 'Stops listening even if detached before disposal' );
			assert.strictEqual( canvas.onpaint, onpaint, 'Preserves the application handler' );

		} );

	} );

} );
