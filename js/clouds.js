
// === CLOUDS WITH THERMALS ===
const clouds = [];
const wind = new THREE.Vector3((Math.random()-0.5)*0.02, 0, (Math.random()-0.5)*0.02);
const thermals = [];
let showThermals = false;

export function createClouds(scene) {

  const loader = new THREE.TextureLoader();
  loader.load('A_2D_digital_photograph_captures_a_large,_billowin.png', tex => {
    tex.transparent = true;
    const cloudGeo = new THREE.PlaneGeometry(40,20);
    const cloudMat = new THREE.MeshBasicMaterial({map: tex, transparent:true, depthWrite:false});
    for(let i=0;i<40;i++){
      const c = new THREE.Mesh(cloudGeo, cloudMat.clone());
      c.position.set((Math.random()-0.5)*900, 150 + Math.random()*20, (Math.random()-0.5)*900);
      scene.add(c);
      clouds.push(c);

      // thermique associé sous le nuage
      const t = new THREE.Mesh(
        new THREE.CylinderGeometry(8, 8, c.position.y - 80, 8, 1, true), 
        new THREE.MeshBasicMaterial({color:0xffff00, transparent:true, opacity:0.15, visible:true, side:THREE.FrontSide})
      );
      t.position.set(c.position.x, c.position.y / 2 + 30 , c.position.z);
      scene.add(t);
      thermals.push({mesh:t, cloud:c});
    }
  });

  return thermals;

}

export function updateClouds(scene, dt, state, camPos) {
    // orient clouds to face camera + drift, thermals follow
    for(let i=0;i<clouds.length;i++){
      const c = clouds[i];
      c.position.addScaledVector(wind, dt*60);

      // thermique suit le nuage
      thermals[i].mesh.position.set(c.position.x, thermals[i].mesh.position.y, c.position.z);

      // billboard conditionnel : seulement si nuage devant caméra et pas trop proche du planeur
      const toCloud = c.position.clone().sub(state.pos).normalize();
      const forward = state.vel.clone().normalize();
      const dot = forward.dot(toCloud);
      if(dot > 0.2 || c.position.distanceTo(state.pos) > 100) {
        c.lookAt(camPos);
      }
    }
}