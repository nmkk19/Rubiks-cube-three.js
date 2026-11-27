import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,applyMove,selectedPieces,FACES,rotationMatrix,multiplyVector} from '../src/rotation.js';
import {MoveHistory} from '../src/history.js';
test('macierz Z: (1,1,0) -> (-1,1,0)',()=>assert.deepEqual(multiplyVector(rotationMatrix('z',Math.PI/2),[1,1,0]).map(Math.round),[-1,1,0]));
for(const face of Object.keys(FACES)){
 test(`${face}: 9 elementów, cztery obroty przywracają stan`,()=>{const p=initialState();assert.equal(selectedPieces(p,face).length,9);for(let i=0;i<4;i++)applyMove(p,face,1);assert.deepEqual(p,initialState());});
 test(`${face}: ruch i odwrotność`,()=>{const p=initialState();applyMove(p,face,1);applyMove(p,face,-1);assert.deepEqual(p,initialState());});
}
test('100 ruchów i cofnięcie stosu',()=>{const p=initialState(),h=new MoveHistory(),keys=Object.keys(FACES);let seed=17;for(let i=0;i<100;i++){seed=(seed*16807)%2147483647;const f=keys[seed%6],d=seed%2?1:-1;applyMove(p,f,d);h.push(f,d);assert.equal(new Set(p.map(x=>x.position.join(','))).size,27);}while(h.length){const m=h.last();applyMove(p,m.face,-m.direction);h.pop();}assert.deepEqual(p,initialState());});
