export let state = {
  boost:false,
  distance:0,
  time:0,
  pos: new THREE.Vector3(0, 60, 0),
  vel: new THREE.Vector3(15, 0, 0),
  quat: new THREE.Quaternion(),
  pitch: 0, 
  roll: 0, 
  yaw: 0,
  throttle: 0,
};

const CONFIG = {
  gravity: 9.81,
  mass: 430,
  wingArea: 10.5,
  airDensity: 1.225,
  liftCoef0: 0.02, //0.02
  liftSlope: 15.0, //5.0
  dragCoef0: 0.02, // 0.02
  dragSlope: 0.375, // 0.04
  maxSpeed: 75, // 270km/h
  minSpeed: 20.83, // 75km/h 
  boostForce: 2500,
  thermalStrength: 16,
  turnRateFactor: 2
};

let lastPos = state.pos.clone();

export function updatePhysics(dt, inp, thermals, fnGroundY) {
  state.pitch += inp.pitch * 0.6 * dt; state.roll += inp.roll * 1.2 * dt;
  state.pitch = THREE.MathUtils.clamp(state.pitch, -0.9, 0.9);
  state.roll = THREE.MathUtils.clamp(state.roll, -1.2, 1.2);

  const speed = state.vel.length();
  const flightPathAngle = Math.atan2(state.vel.y, Math.max(1e-3, Math.sqrt(state.vel.x*state.vel.x + state.vel.z*state.vel.z)));
  const aoa = state.pitch - flightPathAngle;

  const Cl = CONFIG.liftCoef0 + CONFIG.liftSlope * aoa;
  const lift = 0.5 * CONFIG.airDensity * speed*speed * CONFIG.wingArea * Cl;
  const Cd = CONFIG.dragCoef0 + CONFIG.dragSlope * Math.max(0, aoa*aoa);
  const drag = 0.5 * CONFIG.airDensity * speed*speed * CONFIG.wingArea * Cd;
  const weight = CONFIG.mass * CONFIG.gravity;


  let thermalUp = 0;
  for(const t of thermals){
    const d = t.mesh.position.distanceTo(state.pos);
    if(d < 36) {
      // const fromCore = Math.max(1, 1 - (d-12) / 24);
      // thermalUp = Math.max( thermalUp, CONFIG.thermalStrength * fromCore ); 
      thermalUp = CONFIG.thermalStrength;
    }
  }
  let boost = 0; 
  if(inp.boost) boost = CONFIG.boostForce;

  const accY = (lift - weight)/CONFIG.mass + thermalUp/1.0 + boost/CONFIG.mass;
  const dragAcc = drag / CONFIG.mass;

  const horiz = Math.sqrt(state.vel.x*state.vel.x + state.vel.z*state.vel.z);
  if(horiz > 1e-3){
    const dec = dragAcc * dt;
    const scale = Math.max(0, 1 - dec / horiz);
    state.vel.x *= scale; state.vel.z *= scale;
  }

  state.vel.y += accY * dt;

  const turnRate = -state.roll * CONFIG.turnRateFactor;
  const heading = Math.atan2(state.vel.z, state.vel.x) + turnRate * dt;
  const horizSpeed = Math.sqrt(state.vel.x*state.vel.x + state.vel.z*state.vel.z);

  state.vel.x = Math.cos(heading) * horizSpeed;
  state.vel.z = Math.sin(heading) * horizSpeed;


  const accelForwardFromPitch = Math.sin(-state.pitch) * 6.0;
  const newHoriz = Math.min(CONFIG.maxSpeed, horizSpeed + accelForwardFromPitch*dt + (boost>0?5*dt:0));
  if(horizSpeed > 1e-3){
    const ratio = newHoriz / horizSpeed; state.vel.x *= ratio; state.vel.z *= ratio;
  } else {
    state.vel.x += Math.cos(heading) * 0.1 * dt;
    state.vel.z += Math.sin(heading) * 0.1 * dt;
  }

  state.pos.addScaledVector(state.vel, dt);

  const groundY = fnGroundY(state.pos.x, state.pos.z);
  if(state.pos.y <= groundY + 1.0){
    state.pos.y = groundY + 1.0;
    state.vel.y = Math.abs(state.vel.y) * 0.2;
    state.vel.multiplyScalar(0.6);
    // document.getElementById('message').innerText = 'Touche le sol ! Presse R pour reprendre.';
  }


  const totalSpeed = state.vel.length();
  if(totalSpeed < CONFIG.minSpeed){
    state.pitch -= 1.0 * dt;
    state.vel.multiplyScalar(0.98);
    // document.getElementById('message').innerText = 'Décrochage — reprendre de la vitesse !';
  } else {
    // document.getElementById('message').innerText = '';
  }

  // Temps de vol
  state.time += dt;
}
