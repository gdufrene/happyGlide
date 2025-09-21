let hud, startTime;

export function startTimer() {
  startTime = performance.now();
}

export function updateHUD(state) {
  if (!hud) hud = document.getElementById("hud");
  const speed = (state.vel.length()*3.6).toFixed();
  const alt = state.pos.y.toFixed(1);
  const vs = state.vel.y.toFixed(1);
  const dist = (state.distance/1000).toFixed(2);
  const time = (state.time).toFixed(1);
  hud.textContent =
    `Vitesse: ${speed} km/h\n`+
    `Altitude: ${alt*10} m\n`+
    `Vario: ${vs} m/s\n`+
    `Distance: ${dist} km\n`+
    `Temps: ${time} s`;
}
