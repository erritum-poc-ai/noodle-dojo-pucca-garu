(() => {
  const $ = id => document.getElementById(id);
  const state = { mode: "cpu", running: false, health: [100, 100], score: [0, 0], round: 1, snacks: 0, lastHit: [0, 0], jumping: [false, false], position: [0, 0], sound: false };
  const keyDown = new Set();
  const update = () => {
    $("health1").style.width = `${state.health[0]}%`;
    $("health2").style.width = `${state.health[1]}%`;
    $("score1").textContent = state.score[0]; $("score2").textContent = state.score[1];
    $("round").textContent = String(state.round).padStart(2, "0");
    $("snacks").textContent = state.snacks;
    $("status").textContent = state.running ? "FIGHT!" : (state.score.some(x => x >= 3) ? "MATCH OVER" : "READY?");
  };
  const announce = text => { $("status").textContent = text; };
  const hit = (attacker, power = 18) => {
    if (!state.running || Date.now() - state.lastHit[attacker] < 650) return;
    const target = 1 - attacker;
    state.lastHit[attacker] = Date.now();
    if (state.jumping[target]) { state.snacks++; update(); announce("DODGED!"); return; }
    state.health[target] = Math.max(0, state.health[target] - power);
    const box = $(`sprite${target + 1}`);
    box.classList.remove("hit"); void box.offsetWidth; box.classList.add("hit");
    if (state.health[target] <= 0) {
      state.score[attacker]++;
      state.running = false;
      update();
      announce(state.score[attacker] >= 3 ? `${attacker === 0 ? "PUCCA" : "GARU"} WINS THE MATCH!` : `${attacker === 0 ? "PUCCA" : "GARU"} WINS ROUND ${state.round}!`);
      $("startBtn").disabled = state.score[attacker] >= 3;
      $("startBtn").innerHTML = state.score[attacker] >= 3 ? "PLAY AGAIN ↻" : "NEXT ROUND →";
      return;
    }
    update();
  };
  const move = (idx, dir) => {
    const box = $(`sprite${idx + 1}`);
    box.classList.toggle("attacking", dir === "attack");
    if (dir === "left" || dir === "right") {
      state.position[idx] = Math.max(-70, Math.min(70, state.position[idx] + (dir === "left" ? -20 : 20)));
      box.style.translate = `${state.position[idx]}px 0`;
    }
    if (dir === "jump") {
      if (state.jumping[idx]) return;
      state.jumping[idx] = true; box.classList.add("jump");
      setTimeout(() => { state.jumping[idx] = false; box.classList.remove("jump"); }, 550);
    }
    if (dir === "attack") {
      hit(idx);
      setTimeout(() => box.classList.remove("attacking"), 220);
    }
  };
  const syncMouseControls = () => document.querySelectorAll('[data-player="1"]').forEach(button => { button.disabled = state.mode === "cpu"; });
  $("cpuMode").onclick = () => { state.mode = "cpu"; $("cpuMode").classList.add("selected"); $("twoMode").classList.remove("selected"); syncMouseControls(); };
  $("twoMode").onclick = () => { state.mode = "two"; $("twoMode").classList.add("selected"); $("cpuMode").classList.remove("selected"); syncMouseControls(); };
  document.querySelectorAll(".mouse-actions button").forEach(button => {
    button.addEventListener("click", () => move(Number(button.dataset.player), button.dataset.action));
  });
  [0, 1].forEach(idx => {
    const fighter = $(`sprite${idx + 1}`);
    fighter.addEventListener("click", () => { if (idx === 0 || state.mode === "two") move(idx, "attack"); });
    fighter.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (idx === 0 || state.mode === "two") move(idx, "attack");
      }
    });
  });
  $("startBtn").onclick = () => {
    if (state.score.some(x => x >= 3)) { state.score = [0, 0]; state.round = 1; state.snacks = 0; }
    else if (state.health.some(x => x < 100)) state.round++;
    state.health = [100, 100]; state.running = true; state.lastHit = [0, 0];
    $("startBtn").disabled = false; $("startBtn").innerHTML = "ROUND IN PROGRESS…";
    update(); announce("FIGHT!");
  };
  $("soundBtn").onclick = () => {
    state.sound = !state.sound; $("soundBtn").textContent = `Sound: ${state.sound ? "on" : "off"}`;
    $("soundBtn").setAttribute("aria-pressed", String(state.sound));
  };
  document.addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "/"].includes(k)) e.preventDefault();
    if (keyDown.has(k)) return; keyDown.add(k);
    if (k === "f") move(0, "attack");
    if (k === "w") move(0, "jump");
    if (k === "a") move(0, "left");
    if (k === "d") move(0, "right");
    if (k === "/") move(1, "attack");
    if (k === "arrowup") move(1, "jump");
    if (k === "arrowleft") move(1, "left");
    if (k === "arrowright") move(1, "right");
  });
  document.addEventListener("keyup", e => keyDown.delete(e.key.toLowerCase()));
  setInterval(() => {
    if (!state.running || state.mode !== "cpu") return;
    if (Math.random() < .28) move(1, Math.random() < .18 ? "jump" : "attack");
  }, 620);
  syncMouseControls();
  update();
})();
