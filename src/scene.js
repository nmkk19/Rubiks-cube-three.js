import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export function createScene(container){
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x868686);
  const camera=new THREE.PerspectiveCamera(42,1,0.1,100);
  camera.position.set(6,5,7);
  const renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  container.prepend(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true; controls.enablePan=false; controls.minDistance=5; controls.maxDistance=16;
  scene.add(new THREE.AmbientLight(0xffffff,2));
  const light=new THREE.DirectionalLight(0xffffff,2); light.position.set(4,8,6); scene.add(light);
  function resize(){const w=container.clientWidth,h=container.clientHeight; renderer.setSize(w,h); camera.aspect=w/h; camera.updateProjectionMatrix();}
  new ResizeObserver(resize).observe(container); resize();
  renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera);});
  return {scene,camera,renderer,controls};
}
