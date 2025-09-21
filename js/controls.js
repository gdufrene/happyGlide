// import { state } from './physics.js';

let keys = {};

const inp = {
  pitch: 0, 
  roll: 0, 
  boost: false,
  pause: false,
  reset: false
};

function nop() {}

export function initControls() {
  document.addEventListener('keydown', e => {
      keys[e.code] = true;
      if (e.code == 'KeyR') inp.reset = !inp.reset;
      if (e.code == 'KeyP') inp.pause = !inp.pause;
    }
  );
  document.addEventListener('keyup', e => keys[e.code]=false);

  return inp;
}

export function handleControls() {
  inp.pitch = 0;
  inp.roll = 0;

  // Flèches directionnelles
  if (keys['ArrowUp']) inp.pitch = -1;
  if (keys['ArrowDown']) inp.pitch = 1;
  if (keys['ArrowLeft']) inp.roll = 1;
  if (keys['ArrowRight']) inp.roll = -1;

  // Boost
  inp.boost = keys['ShiftLeft'];

}
