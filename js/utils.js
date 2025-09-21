export function pseudoNoise(x,z) {
  return (Math.sin(x*12.9898+z*78.233)*43758.5453 % 1 + 1)%1;
}
