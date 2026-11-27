// Macierze zapisane wierszami. Wektory traktujemy jako kolumny.
export const identity = () => [[1,0,0],[0,1,0],[0,0,1]];
export const FACES = {
  R:{axis:'x',index:0,layer:1,name:'Prawa'}, L:{axis:'x',index:0,layer:-1,name:'Lewa'},
  U:{axis:'y',index:1,layer:1,name:'Górna'}, D:{axis:'y',index:1,layer:-1,name:'Dolna'},
  F:{axis:'z',index:2,layer:1,name:'Przednia'}, B:{axis:'z',index:2,layer:-1,name:'Tylna'}
};
export function rotationMatrix(axis, angle) {
  const c=Math.cos(angle), s=Math.sin(angle);
  if(axis==='x') return [[1,0,0],[0,c,-s],[0,s,c]];
  if(axis==='y') return [[c,0,s],[0,1,0],[-s,0,c]];
  if(axis==='z') return [[c,-s,0],[s,c,0],[0,0,1]];
  throw new Error('Nieznana oś');
}
export function multiplyVector(m,v) { return m.map(row=>row.reduce((sum,n,i)=>sum+n*v[i],0)); }
export function multiplyMatrices(a,b) { return a.map(row=>b[0].map((_,j)=>row.reduce((sum,n,k)=>sum+n*b[k][j],0))); }
// Obrót zgodny z zegarem, patrząc na ścianę od zewnątrz.
export function moveAngle(face,direction) { return -FACES[face].layer*direction*Math.PI/2; }
export function transform(piece,m,snap=false) {
  let position=multiplyVector(m,piece.position);
  let orientation=multiplyMatrices(m,piece.orientation);
  if(snap){ position=position.map(n=>Math.round(n)||0); orientation=orientation.map(row=>row.map(n=>Math.round(n)||0)); }
  return {position,orientation};
}
export function initialState(){
  const pieces=[];
  for(let x=-1;x<=1;x++) for(let y=-1;y<=1;y++) for(let z=-1;z<=1;z++) pieces.push({id:`${x},${y},${z}`,position:[x,y,z],orientation:identity()});
  return pieces;
}
export function selectedPieces(pieces,face){ const {index,layer}=FACES[face]; return pieces.filter(p=>p.position[index]===layer); }
export function applyMove(pieces,face,direction){
  const matrix=rotationMatrix(FACES[face].axis,moveAngle(face,direction));
  for(const piece of selectedPieces(pieces,face)) Object.assign(piece,transform(piece,matrix,true));
}
