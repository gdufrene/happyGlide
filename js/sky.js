let sky;

export function createSky(scene) {
  const skyGeo = new THREE.SphereGeometry(2000,32,32);
  const skyMat = new THREE.MeshBasicMaterial({color:0x87ceeb, side:THREE.BackSide});
  sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);
}

export function updateSky(pos) {
  if (sky) sky.position.copy(pos);
}
