
const TILE_SIZE = 256;
const TILE_SEGMENTS = 64;
const TILES_RADIUS = 2;

let tiles = new Map();

export function createTerrain(scene) {
  // grille initiale
  updateTerrain(scene, 0, 0);
}

export function updateTerrain(scene, px, pz) {
  const cx = Math.floor(px/TILE_SIZE);
  const cz = Math.floor(pz/TILE_SIZE);

  const needed = new Set();

  for (let x=-TILES_RADIUS; x<=TILES_RADIUS; x++) {
    for (let z=-TILES_RADIUS; z<=TILES_RADIUS; z++) {
      const ix = cx + x;
      const iz = cz + z;
      const key = ix+','+iz;
      needed.add(key);
      if (!tiles.has(key)) {
        const mesh = createTile(ix, iz);
        mesh.position.set(ix*TILE_SIZE, 0, iz*TILE_SIZE);
        scene.add(mesh);
        tiles.set(key,mesh);
      }
    }
  }

  for (let key of tiles.keys()) {
    if (!needed.has(key)) {
      scene.remove(tiles.get(key));
      tiles.delete(key);
    }
  }
}

export function sampleGroundHeight(x,z){
  return pseudoNoise(x,z)*20 - 6;
}

// --- private functions ---

function pseudoNoise(x,y){
  return (Math.sin(x*0.01)*0.5 + Math.sin(y*0.0123)*0.25 + Math.sin((x+y)*0.005)*0.25);
}

function buildTileGeometry(ix, iz){
  const geom = new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE, TILE_SEGMENTS, TILE_SEGMENTS);
  geom.rotateX(-Math.PI/2);
  for(let i=0;i<geom.attributes.position.count;i++){
    const vx = geom.attributes.position.getX(i) + ix*TILE_SIZE;
    const vz = geom.attributes.position.getZ(i) + iz*TILE_SIZE;
    const h = pseudoNoise(vx, vz) * 20 - 6;
    geom.attributes.position.setY(i, h);
  }
  geom.computeVertexNormals();
  return geom;
}

function createTile(ix, iz){
  const geom = buildTileGeometry(ix, iz);
  const mat = new THREE.MeshStandardMaterial({color:0x557744, roughness:1});
  return new THREE.Mesh(geom, mat);
}
