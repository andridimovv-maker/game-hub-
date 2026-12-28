const pages = [...document.querySelectorAll(".page")];
const navButtons = [...document.querySelectorAll(".nav-btn")];

function showPage(id) {
  pages.forEach((page) => page.classList.toggle("active", page.id === id));
  navButtons.forEach((button) => {
    const active = button.dataset.page === id;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

navButtons.forEach((button) =>
  button.addEventListener("click", () => showPage(button.dataset.page)),
);
document.querySelectorAll("[data-go]").forEach((button) =>
  button.addEventListener("click", () => showPage(button.dataset.go)),
);

const stage = document.getElementById("game-stage");
const content = document.getElementById("game-content");
const title = document.getElementById("game-title");
let cleanupGame = null;

function openGame(name) {
  if (name === "signal") showPage("games");
  const gameHash = name === "signal" ? "#signal-watch" : "";
  if (window.location.hash !== gameHash) {
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${gameHash}`);
  }
  stage.classList.remove("hidden");
  stage.scrollIntoView({ behavior: "smooth", block: "start" });
  if (cleanupGame) cleanupGame();
  content.replaceChildren();

  if (name === "snake") startSnake();
  if (name === "reaction") startReaction();
  if (name === "memory") startMemory();
  if (name === "signal") startSignalWatch();
}

document.querySelectorAll("[data-game]").forEach((button) =>
  button.addEventListener("click", () => openGame(button.dataset.game)),
);
document.getElementById("close-game").addEventListener("click", () => {
  if (cleanupGame) cleanupGame();
  cleanupGame = null;
  if (window.location.hash) {
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  }
  stage.classList.add("hidden");
  content.replaceChildren();
});

window.addEventListener("hashchange", () => {
  if (window.location.hash === "#signal-watch") {
    showPage("games");
    if (title.textContent !== "Signal Watch" || stage.classList.contains("hidden")) {
      openGame("signal");
    }
  } else if (title.textContent === "Signal Watch" && !stage.classList.contains("hidden")) {
    if (cleanupGame) cleanupGame();
    cleanupGame = null;
    stage.classList.add("hidden");
    content.replaceChildren();
  }
});

function startSnake() {
  title.textContent = "Neon Snake";
  content.innerHTML = `
    <p class="game-controls">Use the arrow keys or WASD to move. Eat the dots and avoid crashing.</p>
    <canvas id="snake-canvas" width="480" height="360" aria-label="Neon Snake game board"></canvas>
    <p class="game-controls" id="snake-score" aria-live="polite"></p>`;

  const canvas = document.getElementById("snake-canvas");
  const context = canvas.getContext("2d");
  const scoreElement = document.getElementById("snake-score");
  const size = 20;
  const columns = canvas.width / size;
  const rows = canvas.height / size;
  const directions = {
    arrowup: [0, -1], w: [0, -1],
    arrowdown: [0, 1], s: [0, 1],
    arrowleft: [-1, 0], a: [-1, 0],
    arrowright: [1, 0], d: [1, 0],
  };
  let snake;
  let direction;
  let food;
  let score;
  let timer;
  let alive = false;

  function placeFood() {
    const available = [];
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < columns; x += 1) {
        if (!snake.some((segment) => segment.x === x && segment.y === y)) {
          available.push({ x, y });
        }
      }
    }
    food = available[Math.floor(Math.random() * available.length)];
  }

  function draw() {
    context.fillStyle = "#090e1c";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#54f4e7";
    context.shadowBlur = 12;
    context.shadowColor = "#54f4e7";
    snake.forEach((segment) =>
      context.fillRect(segment.x * size + 2, segment.y * size + 2, size - 4, size - 4),
    );
    context.shadowBlur = 0;
    context.fillStyle = "#ff70c8";
    context.beginPath();
    context.arc(food.x * size + size / 2, food.y * size + size / 2, 7, 0, Math.PI * 2);
    context.fill();
    scoreElement.replaceChildren();
    scoreElement.append(`Score: ${score} · `);
    if (!alive) scoreElement.append("Game over · ");
    const restart = document.createElement("button");
    restart.className = "secondary";
    restart.textContent = alive ? "Restart" : "Play again";
    restart.addEventListener("click", reset);
    scoreElement.append(restart);
  }

  function reset() {
    snake = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }];
    direction = { x: 1, y: 0 };
    score = 0;
    alive = true;
    clearInterval(timer);
    placeFood();
    draw();
    timer = setInterval(tick, 115);
  }

  function tick() {
    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y,
    };
    const eatsFood = head.x === food.x && head.y === food.y;
    const body = eatsFood ? snake : snake.slice(0, -1);
    const hitBody = body.some((segment) => segment.x === head.x && segment.y === head.y);
    if (
      head.x < 0 || head.y < 0 || head.x >= columns || head.y >= rows ||
      hitBody
    ) {
      alive = false;
      clearInterval(timer);
      draw();
      return;
    }

    snake.unshift(head);
    if (eatsFood) {
      score += 1;
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function handleKey(event) {
    const next = directions[event.key.toLowerCase()];
    if (!next || !alive) return;
    event.preventDefault();
    const [x, y] = next;
    if (x !== -direction.x || y !== -direction.y) direction = { x, y };
  }

  window.addEventListener("keydown", handleKey);
  reset();
  cleanupGame = () => {
    clearInterval(timer);
    window.removeEventListener("keydown", handleKey);
  };
}

function startReaction() {
  title.textContent = "Reaction Rush";
  content.innerHTML = `
    <p class="game-controls">Press start. Wait until the panel turns green, then click it as quickly as you can.</p>
    <button id="reaction-box" class="reaction-box" type="button">Press start to begin</button>
    <p class="game-controls">
      <button class="secondary" id="reaction-start" type="button">Start round</button>
      <span id="reaction-result" aria-live="polite"></span>
    </p>`;

  const box = document.getElementById("reaction-box");
  const start = document.getElementById("reaction-start");
  const result = document.getElementById("reaction-result");
  let timeout;
  let goAt = 0;
  let state = "idle";

  start.addEventListener("click", () => {
    clearTimeout(timeout);
    state = "wait";
    box.className = "reaction-box waiting";
    box.textContent = "Wait for green…";
    result.textContent = "";
    timeout = setTimeout(() => {
      state = "go";
      goAt = performance.now();
      box.className = "reaction-box go";
      box.textContent = "CLICK NOW!";
    }, 1200 + Math.random() * 2600);
  });

  box.addEventListener("click", () => {
    if (state === "go") {
      const milliseconds = Math.round(performance.now() - goAt);
      box.className = "reaction-box";
      box.textContent = `${milliseconds} ms — nice reflexes!`;
      result.textContent = `Your reaction time: ${milliseconds} ms`;
      state = "done";
    } else if (state === "wait") {
      clearTimeout(timeout);
      state = "done";
      box.className = "reaction-box";
      box.textContent = "Too early! Try again.";
    }
  });

  cleanupGame = () => clearTimeout(timeout);
}

function startMemory() {
  title.textContent = "Memory Match";
  content.innerHTML = `
    <p class="game-controls">Find all 8 matching pairs. Flip two cards to reveal their symbols.</p>
    <div class="memory-board" id="memory-board" aria-label="Memory Match cards"></div>
    <p class="game-controls" id="memory-status" aria-live="polite"></p>
    <p class="game-controls"><button class="secondary" id="memory-reset" type="button">New game</button></p>`;

  const board = document.getElementById("memory-board");
  const status = document.getElementById("memory-status");
  const symbols = ["🚀", "🎧", "🎮", "⭐", "🍕", "🛸", "💎", "🐸"];
  let first = null;
  let locked = false;
  let moves = 0;
  let matched = 0;
  let deck = [];
  let hideTimer;

  function updateStatus() {
    status.textContent = `Moves: ${moves} · Pairs: ${matched}/8${matched === 8 ? " — You won!" : ""}`;
  }

  function flip(card) {
    if (locked || card.classList.contains("open") || card.classList.contains("matched")) return;
    card.classList.add("open");
    card.textContent = card.dataset.value;
    card.setAttribute("aria-label", `Card ${Number(card.dataset.index) + 1}: ${card.dataset.value}`);
    if (!first) {
      first = card;
      return;
    }

    moves += 1;
    if (first.dataset.value === card.dataset.value) {
      first.classList.add("matched");
      card.classList.add("matched");
      first = null;
      matched += 1;
      updateStatus();
      return;
    }

    locked = true;
    const previous = first;
    first = null;
    updateStatus();
    hideTimer = setTimeout(() => {
      [previous, card].forEach((item) => {
        item.classList.remove("open");
        item.textContent = "?";
        item.setAttribute("aria-label", `Hidden card ${Number(item.dataset.index) + 1}`);
      });
      locked = false;
    }, 750);
  }

  function reset() {
    clearTimeout(hideTimer);
    first = null;
    locked = false;
    moves = 0;
    matched = 0;
    deck = [...symbols, ...symbols];
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    board.replaceChildren();
    deck.forEach((symbol, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "memory-tile";
      card.textContent = "?";
      card.dataset.value = symbol;
      card.dataset.index = String(index);
      card.setAttribute("aria-label", `Hidden card ${index + 1}`);
      card.addEventListener("click", () => flip(card));
      board.append(card);
    });
    updateStatus();
  }

  document.getElementById("memory-reset").addEventListener("click", reset);
  reset();
  cleanupGame = () => clearTimeout(hideTimer);
}

function startSignalWatch() {
  title.textContent = "Signal Watch";
  content.innerHTML = `
    <section class="signal-intro" id="signal-intro">
      <p class="game-controls">You are alone at a remote relay station. Track the roaming signal on your cameras, shut the correct hatch when it gets close, and last until 6 AM.</p>
      <h3>Choose your shift</h3>
      <div class="signal-difficulties">
        <button class="signal-difficulty" data-level="calm" type="button"><strong>Calm</strong><span>More time and a bigger power reserve.</span></button>
        <button class="signal-difficulty" data-level="standard" type="button"><strong>Standard</strong><span>A balanced night shift.</span></button>
        <button class="signal-difficulty" data-level="alert" type="button"><strong>High Alert</strong><span>Faster signal, shorter shift, less power.</span></button>
      </div>
      <p class="small-note">Watch the relay cameras. Close a hatch only when a signal reaches it—closed hatches use extra power.</p>
    </section>
    <section class="signal-board hidden" id="signal-board">
      <div class="signal-hud">
        <div><small>LOCAL TIME</small><strong id="signal-time">12 AM</strong></div>
        <div><small>BACKUP POWER</small><strong id="signal-power">100%</strong></div>
        <div><small>SHIFT</small><strong id="signal-level">Calm</strong></div>
      </div>
      <div class="signal-layout">
        <section class="signal-panel">
          <div class="signal-camera-tabs" role="group" aria-label="Relay cameras">
            <button type="button" data-camera="north-relay">North relay</button>
            <button type="button" data-camera="hall">Service hall</button>
            <button type="button" data-camera="south-relay">South relay</button>
          </div>
          <button type="button" class="secondary signal-monitor" id="signal-monitor-toggle">Turn monitor off</button>
          <div class="signal-feed">
            <span class="tag">LIVE FEED</span>
            <h3 id="signal-camera-name">North relay</h3>
            <div class="signal-static" id="signal-visual" aria-live="polite">FEED CLEAR</div>
            <p id="signal-message" aria-live="polite">No movement detected.</p>
          </div>
        </section>
        <section class="signal-panel signal-defense">
          <h3>Station hatches</h3>
          <p>Use a hatch only when the feed shows a trace at that entrance.</p>
          <button type="button" class="signal-hatch" data-hatch="north">North hatch: OPEN</button>
          <button type="button" class="signal-hatch" data-hatch="south">South hatch: OPEN</button>
          <p class="signal-instructions">The backup battery drains faster while cameras are active or a hatch is closed.</p>
        </section>
      </div>
      <p id="signal-result" class="signal-result" aria-live="polite">Stay alert. Make it to 6 AM.</p>
      <button type="button" class="secondary hidden" id="signal-again">Choose a shift and play again</button>
    </section>`;

  const intro = document.getElementById("signal-intro");
  const board = document.getElementById("signal-board");
  const timeDisplay = document.getElementById("signal-time");
  const powerDisplay = document.getElementById("signal-power");
  const levelDisplay = document.getElementById("signal-level");
  const cameraName = document.getElementById("signal-camera-name");
  const visual = document.getElementById("signal-visual");
  const message = document.getElementById("signal-message");
  const result = document.getElementById("signal-result");
  const againButton = document.getElementById("signal-again");
  const monitorToggle = document.getElementById("signal-monitor-toggle");
  const levels = {
    calm: { label: "Calm", duration: 75000, moveEvery: 5200, drain: 0.72 },
    standard: { label: "Standard", duration: 60000, moveEvery: 3900, drain: 1 },
    alert: { label: "High Alert", duration: 50000, moveEvery: 2800, drain: 1.32 },
  };
  const cameraLabels = {
    "north-relay": "North relay",
    hall: "Service hall",
    "south-relay": "South relay",
  };
  let interval;
  let difficulty;
  let running = false;
  let startedAt = 0;
  let lastTick = 0;
  let nextMoveAt = 0;
  let energy = 100;
  let activeCamera = "north-relay";
  let monitorOn = true;
  let northClosed = false;
  let southClosed = false;
  let route = [];
  let position = 0;
  let lastMessage = "No movement detected.";

  function showFeed() {
    cameraName.textContent = cameraLabels[activeCamera];
    if (!monitorOn) {
      visual.textContent = "MONITOR OFF";
      visual.classList.remove("signal-detected");
      message.textContent = "Cameras are offline. Switch the monitor on to check the relay.";
      return;
    }
    const location = route[position];
    const seenOnCamera = location === activeCamera ||
      (activeCamera === "hall" && (location === "north-hatch" || location === "south-hatch"));

    if (seenOnCamera) {
      visual.textContent = location.endsWith("hatch") ? "TRACE AT ENTRANCE" : "SIGNAL TRACE";
      visual.classList.add("signal-detected");
      message.textContent = location.endsWith("hatch")
        ? `A trace is at the ${location.startsWith("north") ? "north" : "south"} hatch.`
        : "A moving trace is visible on this camera.";
    } else {
      visual.textContent = "FEED CLEAR";
      visual.classList.remove("signal-detected");
      message.textContent = lastMessage;
    }
  }

  function updateHud(now) {
    const elapsed = now - startedAt;
    const hour = Math.min(6, Math.floor(elapsed / difficulty.duration * 6));
    timeDisplay.textContent = `${hour === 0 ? 12 : hour} AM`;
    powerDisplay.textContent = `${Math.max(0, Math.ceil(energy))}%`;
    document.querySelectorAll(".signal-hatch").forEach((button) => {
      const closed = button.dataset.hatch === "north" ? northClosed : southClosed;
      button.textContent = `${button.dataset.hatch === "north" ? "North" : "South"} hatch: ${closed ? "CLOSED" : "OPEN"}`;
      button.classList.toggle("is-closed", closed);
      button.disabled = !running;
    });
    document.querySelectorAll("[data-camera]").forEach((button) => {
      button.classList.toggle("selected", button.dataset.camera === activeCamera);
      button.disabled = !running || !monitorOn;
    });
    monitorToggle.textContent = monitorOn ? "Turn monitor off" : "Turn monitor on";
    monitorToggle.disabled = !running;
    showFeed();
  }

  function endShift(won, text) {
    running = false;
    clearInterval(interval);
    result.textContent = text;
    result.classList.toggle("won", won);
    againButton.classList.remove("hidden");
    updateHud(performance.now());
  }

  function moveSignal() {
    const nextPosition = position + 1;
    const nextLocation = route[nextPosition];
    if (nextLocation === "north-hatch" || nextLocation === "south-hatch") {
      const blocked = nextLocation === "north-hatch" ? northClosed : southClosed;
      if (blocked) {
        position = 0;
        lastMessage = `The ${nextLocation.startsWith("north") ? "north" : "south"} hatch held. The trace moved back to the relay.`;
        showFeed();
        return;
      }
    }
    position = nextPosition;
    if (route[position] === "control-room") {
      endShift(false, "The signal reached the control room. Try another shift.");
      return;
    }
    showFeed();
  }

  function tick() {
    if (!running) return;
    const now = performance.now();
    const elapsedSeconds = (now - lastTick) / 1000;
    lastTick = now;
    const cameraCost = monitorOn ? 0.32 : 0;
    const hatchCost = Number(northClosed) * 0.85 + Number(southClosed) * 0.85;
    energy -= (0.32 + cameraCost + hatchCost) * difficulty.drain * elapsedSeconds;

    if (energy <= 0) {
      energy = 0;
      updateHud(now);
      endShift(false, "Backup power ran out before dawn. Try a more careful shift.");
      return;
    }
    if (now - startedAt >= difficulty.duration) {
      updateHud(now);
      endShift(true, "6 AM — shift complete. The relay is still online!");
      return;
    }
    if (now >= nextMoveAt) {
      moveSignal();
      nextMoveAt = now + difficulty.moveEvery;
    }
    updateHud(now);
  }

  function startRound(level) {
    difficulty = levels[level];
    if (!difficulty) return;
    clearInterval(interval);
    intro.classList.add("hidden");
    board.classList.remove("hidden");
    againButton.classList.add("hidden");
    levelDisplay.textContent = difficulty.label;
    result.textContent = "Stay alert. Make it to 6 AM.";
    result.classList.remove("won");
    energy = 100;
    activeCamera = "north-relay";
    monitorOn = true;
    northClosed = false;
    southClosed = false;
    position = 0;
    lastMessage = "No movement detected.";
    route = Math.random() < 0.5
      ? ["north-relay", "hall", "north-hatch", "control-room"]
      : ["south-relay", "hall", "south-hatch", "control-room"];
    startedAt = performance.now();
    lastTick = startedAt;
    nextMoveAt = startedAt + difficulty.moveEvery;
    running = true;
    updateHud(startedAt);
    interval = setInterval(tick, 200);
  }

  document.querySelectorAll(".signal-difficulty").forEach((button) => {
    button.addEventListener("click", () => startRound(button.dataset.level));
  });
  document.querySelectorAll("[data-camera]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!running) return;
      activeCamera = button.dataset.camera;
      showFeed();
    });
    monitorToggle.addEventListener("click", () => {
      if (!running) return;
      monitorOn = !monitorOn;
      updateHud(performance.now());
    });
  });
  document.querySelectorAll(".signal-hatch").forEach((button) => {
    button.addEventListener("click", () => {
      if (!running) return;
      if (button.dataset.hatch === "north") northClosed = !northClosed;
      else southClosed = !southClosed;
      updateHud(performance.now());
    });
  });
  againButton.addEventListener("click", () => {
    clearInterval(interval);
    running = false;
    board.classList.add("hidden");
    intro.classList.remove("hidden");
  });
  cleanupGame = () => {
    running = false;
    clearInterval(interval);
  };
}

const topic = document.getElementById("topic");
const question = document.getElementById("question");
const answer = document.getElementById("answer");
const answerForm = document.getElementById("answer-form");
const submitAnswer = answerForm.querySelector('button[type="submit"]');
const feedback = document.getElementById("feedback");
let correct = 0;
let attempts = 0;
let streak = 0;
let expected = "";
let questionNumber = 0;

function gcd(a, b) {
  return b ? gcd(b, a % b) : Math.abs(a);
}

function fraction(numerator, denominator) {
  const divisor = gcd(numerator, denominator);
  numerator /= divisor;
  denominator /= divisor;
  return denominator === 1 ? String(numerator) : `${numerator}/${denominator}`;
}

function makeQuestion() {
  let selectedTopic = topic.value;
  if (selectedTopic === "mixed") {
    const topics = ["fractions", "decimals", "integers", "algebra", "percent"];
    selectedTopic = topics[Math.floor(Math.random() * topics.length)];
  }

  let a;
  let b;
  let n;
  let answerText;
  let display;
  if (selectedTopic === "fractions") {
    a = 1 + Math.floor(Math.random() * 5);
    b = 2 + Math.floor(Math.random() * 6);
    n = 1 + Math.floor(Math.random() * 5);
    const denominator = 2 + Math.floor(Math.random() * 6);
    answerText = fraction(a * denominator + n * b, b * denominator);
    display = `${a}/${b} + ${n}/${denominator} = ?`;
  } else if (selectedTopic === "decimals") {
    a = +(Math.random() * 9 + 1).toFixed(1);
    b = +(Math.random() * 5 + 0.1).toFixed(1);
    if (Math.random() < 0.5) {
      answerText = (a + b).toFixed(1);
      display = `${a} + ${b} = ?`;
    } else {
      if (b > a) [a, b] = [b, a];
      answerText = (a - b).toFixed(1);
      display = `${a} − ${b} = ?`;
    }
  } else if (selectedTopic === "integers") {
    a = Math.floor(Math.random() * 21) - 10;
    b = Math.floor(Math.random() * 21) - 10;
    const operator = Math.random() < 0.5 ? "+" : "−";
    answerText = String(operator === "+" ? a + b : a - b);
    display = `${a} ${operator} (${b}) = ?`;
  } else if (selectedTopic === "algebra") {
    b = 1 + Math.floor(Math.random() * 9);
    n = 1 + Math.floor(Math.random() * 8);
    answerText = String(b + n);
    display = `Simplify: ${b}x + ${n}x = ? (enter the coefficient)`;
  } else {
    a = 10 + Math.floor(Math.random() * 91);
    b = [10, 20, 25, 50][Math.floor(Math.random() * 4)];
    answerText = String(a * b / 100);
    display = `What is ${b}% of ${a}?`;
  }

  expected = answerText;
  question.textContent = display;
  answer.value = "";
  answer.disabled = false;
  submitAnswer.disabled = false;
  feedback.className = "feedback";
  feedback.textContent = "Enter your answer to check your work.";
  questionNumber += 1;
  document.getElementById("question-number").textContent = `QUESTION ${questionNumber}`;
  answer.focus();
}

function parseAnswer(value) {
  const input = value.trim().replace(/\s/g, "");
  if (input.includes("/")) {
    const parts = input.split("/");
    if (parts.length !== 2) return Number.NaN;
    const numerator = Number(parts[0]);
    const denominator = Number(parts[1]);
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
      return Number.NaN;
    }
    return numerator / denominator;
  }
  return Number(input);
}

answerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (submitAnswer.disabled) return;

  attempts += 1;
  const given = parseAnswer(answer.value);
  const wanted = parseAnswer(expected);
  if (Number.isFinite(given) && Math.abs(given - wanted) < 0.00001) {
    correct += 1;
    streak += 1;
    feedback.className = "feedback good";
    feedback.textContent = "Correct! Nice work. ✨";
  } else {
    streak = 0;
    feedback.className = "feedback bad";
    feedback.textContent = `Not quite. The answer is ${expected}. Keep practicing!`;
  }
  document.getElementById("correct-count").textContent = correct;
  document.getElementById("attempt-count").textContent = attempts;
  document.getElementById("streak-count").textContent = streak;
  answer.disabled = true;
  submitAnswer.disabled = true;
});

document.getElementById("new-question").addEventListener("click", makeQuestion);
document.getElementById("next-question").addEventListener("click", makeQuestion);
topic.addEventListener("change", makeQuestion);
makeQuestion();

if (window.location.hash === "#signal-watch") {
  showPage("games");
  openGame("signal");
}
