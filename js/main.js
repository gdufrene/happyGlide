import { initControls, handleControls } from './controls.js';
import { updatePhysics, state } from './physics.js';
import { createTerrain, updateTerrain, sampleGroundHeight } from './terrain.js';
import { createSky, updateSky } from './sky.js';
import { createClouds, updateClouds } from './clouds.js';
import { updateHUD, startTimer } from './hud.js';

let scene, camera, renderer, clock, inp, thermals, glider;

init();

function init() {
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 5000);
  camera.position.set(0, 3, -10);

  renderer = new THREE.WebGLRenderer({antialias:true});
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  // lights
  const hemi = new THREE.HemisphereLight(0xffffdd, 0x4040ff, 0.9); 
  scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xfff7d6, 0.8); 
  dir.position.set(100,200,50); 
  scene.add(dir);


  // Planeur
  glider = new THREE.Group();
  const fus = new THREE.CylinderGeometry(0.18, 0.25, 3, 8);
  const fusM = new THREE.MeshStandardMaterial({color:0x222233, metalness:0.1, roughness:0.6});
  const fusMesh = new THREE.Mesh(fus, fusM); fusMesh.rotateX(Math.PI/2); glider.add(fusMesh);
  const wing = new THREE.BoxGeometry(6,0.12,0.8);
  const wingM = new THREE.MeshStandardMaterial({color:0xcc2222});
  const wingMesh = new THREE.Mesh(wing, wingM); wingMesh.position.set(0,0.1,0);
  glider.add(wingMesh);
  const tail = new THREE.BoxGeometry(1.2,0.08,0.3);
  const tailMesh = new THREE.Mesh(tail, wingM); tailMesh.position.set(0.0,0.25,-1.4);
  glider.add(tailMesh);
  scene.add(glider);

  // Modules
  createTerrain(scene);
  createSky(scene);
  thermals = createClouds(scene);

  inp = initControls();
  startTimer();

  clock = new THREE.Clock();
  animate();
}

function reset(){
  state.pos.set(0, 120, 0); 
  state.vel.set(27, 0, 0); 
  state.pitch = 0; 
  state.roll = 0; 
  state.yaw = 0; // document.getElementById('message').innerText='Reset.';
}
reset();

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();

  handleControls();
  if (!inp.pause) {
    updatePhysics(dt, inp, thermals, sampleGroundHeight);
  }
  if (inp.reset) {
    reset();
    inp.reset = false;
  }

  glider.position.copy(state.pos);
  const velDir = state.vel.clone(); velDir.normalize();
  const lookAt = state.pos.clone().add(velDir);
  glider.lookAt(lookAt);
  glider.rotateZ(-state.roll);

  updateTerrain(scene, state.pos.x, state.pos.z);
  updateSky(state.pos);
  updateClouds(state, dt, state, camera.position);

  // camera follow behind glider
  const behind = state.vel.clone().normalize().multiplyScalar(-12);
  behind.y += 3;
  if (Math.abs(state.roll) < 0.8) {
    camera.position.copy(state.pos).add(behind);
  } else {
    camera.position.y = state.pos.y + 1.5;
  }
  camera.lookAt(state.pos.clone().add(new THREE.Vector3(0,1.5,0)));

  updateHUD(state);

  renderer.render(scene, camera);
}
