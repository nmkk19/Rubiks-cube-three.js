export class MoveHistory {
  moves=[];
  push(face,direction){ this.moves.push({face,direction}); }
  last(){ return this.moves.at(-1); }
  pop(){ return this.moves.pop(); }
  clear(){ this.moves.length=0; }
  get length(){ return this.moves.length; }
  notation(){ return this.moves.map(m=>m.face+(m.direction===-1?"′":"")).join(' '); }
}
