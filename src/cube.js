import * as THREE from 'three';
import {initialState,selectedPieces,rotationMatrix,moveAngle,transform,FACES} from './rotation.js';
const spacing=1.04;
// Kolejność materiałów BoxGeometry: +X, -X, +Y, -Y, +Z, -Z.
const colors=[0xd72838,0xff8424,0xffffff,0xffdb29,0x20b866,0x2878ed];
const normals=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
export class Cube {
  constructor(scene){
    this.group=new THREE.Group(); scene.add(this.group); this.pieces=initialState();
    const geometry=new THREE.BoxGeometry(.98,.98,.98);
    for(const piece of this.pieces){
      const materials=normals.map((n,i)=>new THREE.MeshStandardMaterial({color:n.some((v,j)=>v!==0&&v===piece.position[j])?colors[i]:0x151515,roughness:.65}));
      const mesh=new THREE.Mesh(geometry,materials); mesh.userData.piece=piece;
      piece.mesh=mesh; this.group.add(mesh); this.renderPiece(piece,piece);
    }
  }
  renderPiece(piece,state){
    piece.mesh.position.set(...state.position.map(n=>n*spacing));
    const m=state.orientation;
    // Three.js wyświetla orientację wyliczoną przez naszą macierz.
    const matrix=new THREE.Matrix4().set(...m[0],0,...m[1],0,...m[2],0,0,0,0,1);
    piece.mesh.quaternion.setFromRotationMatrix(matrix);
  }
  highlight(face){
    for(const p of this.pieces){const active=p.position[FACES[face].index]===FACES[face].layer;
      for(const mat of p.mesh.material){mat.emissive.setHex(active?0x273342:0x000000);mat.emissiveIntensity=.65;}
    }
  }
  async rotate(face,direction,duration=280){
    const pieces=selectedPieces(this.pieces,face),axis=FACES[face].axis,angle=moveAngle(face,direction);
    // Stan logiczny pozostaje niezmienny aż do końca animacji.
    await new Promise(resolve=>{
      let start;
      const frame=now=>{start??=now;const t=Math.min(1,(now-start)/duration); const eased=t*t*(3-2*t);
        const m=rotationMatrix(axis,angle*eased);
        for(const p of pieces) this.renderPiece(p,transform(p,m));
        if(t<1) requestAnimationFrame(frame); else resolve();
      }; requestAnimationFrame(frame);
    });
    const m=rotationMatrix(axis,angle);
    for(const p of pieces){Object.assign(p,transform(p,m,true));this.renderPiece(p,p);}
  }
  reset(){const initial=initialState(); for(let i=0;i<this.pieces.length;i++){Object.assign(this.pieces[i],initial[i]);this.renderPiece(this.pieces[i],this.pieces[i]);}}
}
