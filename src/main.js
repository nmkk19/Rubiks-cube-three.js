import * as THREE from 'three';
import {createScene} from './scene.js';
import {Cube} from './cube.js';
import {FACES} from './rotation.js';
import {MoveHistory} from './history.js';
import './style.css';
const $=id=>document.getElementById(id);
const {scene,camera,renderer}=createScene($('viewport'));
const cube=new Cube(scene),history=new MoveHistory();
let face='F',busy=false;
const faceButtons={};
for(const [key,data] of Object.entries(FACES)){
  const button=document.createElement('button'); button.textContent=key; button.title=data.name; button.onclick=()=>select(key); $('faces').append(button);faceButtons[key]=button;
}
function select(key){if(busy)return;face=key;update();}
function update(){
  $('selection').textContent=`Wybrana ściana: ${FACES[face].name} (${face})`;
  for(const [key,button] of Object.entries(faceButtons)){button.classList.toggle('selected',key===face);button.setAttribute('aria-pressed',String(key===face));button.disabled=busy;}
  for(const id of ['cw','ccw','scramble','reset']) $(id).disabled=busy;
  for(const id of ['undo','solve']) $(id).disabled=busy||!history.length;
  $('count').textContent=history.length;$('history').textContent=history.notation()||'Brak ruchów';cube.highlight(face);
}
async function run(label,action){if(busy)return;busy=true;$('status').textContent=label;update();try{await action();$('status').textContent='' ;}catch(error){console.error(error);$('status').textContent='Wystąpił błąd.';}finally{busy=false;update();}}
async function move(f,d,duration=280){await cube.rotate(f,d,duration);history.push(f,d);update();}
async function undo(duration=280){const m=history.last();if(!m)return;await cube.rotate(m.face,-m.direction,duration);history.pop();update();}
$('cw').onclick=()=>run('Obracanie…',()=>move(face,1));
$('ccw').onclick=()=>run('Obracanie…',()=>move(face,-1));
$('undo').onclick=()=>run('Cofanie…',()=>undo());
$('solve').onclick=()=>run('Układanie…',async()=>{while(history.length)await undo(220);});
$('scramble').onclick=()=>run('Mieszanie…',async()=>{const keys=Object.keys(FACES);let previous;for(let i=0;i<15;i++){const options=keys.filter(k=>k!==previous);previous=options[Math.floor(Math.random()*options.length)];await move(previous,Math.random()<.5?1:-1,140);}});
$('reset').onclick=()=>run('Resetowanie…',async()=>{cube.reset();history.clear();});
// Raycaster: kliknięcie powierzchni wskazuje jej aktualną normalną w świecie.
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let down;
renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};});
renderer.domElement.addEventListener('pointerup',e=>{
  if(busy||!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>5||e.button!==0)return;
  const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
  camera.updateMatrixWorld();cube.group.updateMatrixWorld(true);raycaster.setFromCamera(pointer,camera); const hit=raycaster.intersectObjects(cube.group.children, false)[0];if(!hit?.face)return;
  const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
  const vector=[n.x,n.y,n.z]; const index=vector.reduce((best,v,i)=>Math.abs(v)>Math.abs(vector[best])?i:best,0);
  const layer=Math.sign(vector[index]);if(hit.object.userData.piece.position[index]!==layer)return;
  const key=Object.keys(FACES).find(k=>FACES[k].index===index&&FACES[k].layer===layer);if(key)select(key);
});
update();
