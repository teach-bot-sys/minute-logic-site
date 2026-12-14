(() => {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");

  function effectiveTheme() {
    const explicit = root.getAttribute("data-theme");
    if (explicit === "light" || explicit === "dark") return explicit;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function updateToggleLabel() {
    if (!toggleBtn) return;
    const current = effectiveTheme();
    toggleBtn.textContent = current === "dark" ? "Light mode" : "Dark mode";
    toggleBtn.setAttribute("aria-pressed", current === "dark" ? "true" : "false");
  }

  try {
    const saved = localStorage.getItem("ml-site-theme");
    if (saved === "light" || saved === "dark") {
      root.setAttribute("data-theme", saved);
    }
  } catch (_) {}
  updateToggleLabel();

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const next = effectiveTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("ml-site-theme", next); } catch (_) {}
      updateToggleLabel();
      applyBoardTheme(activeBoardTheme);
    });
  }

  // Board theme tokens matching BoardThemes.kt
  const BOARD_THEMES = {
    ink: null,
    newsprint: {
      light: { bg: "#F2EEE3", line: "#D8D0BE", line2: "#2A2620", given: "#1F1B16", entered: "#2B47C2", acc: "#E0480F" },
      dark:  { bg: "#1D1B17", line: "#3A362E", line2: "#D8D0BE", given: "#ECE5D5", entered: "#9DB0FF", acc: "#FF6B35" }
    },
    graph: {
      light: { bg: "#EEF4EC", line: "#BCD5C0", line2: "#2E5A45", given: "#15322A", entered: "#2C4BD6", acc: "#EC4D14" },
      dark:  { bg: "#111915", line: "#24392E", line2: "#8FC2A6", given: "#DCEBE2", entered: "#9AB4FF", acc: "#FF6B35" }
    },
    blueprint: {
      light: { bg: "#1D3B66", line: "#3D5E8D", line2: "#D7E4F5", given: "#F3F7FC", entered: "#A6DCFF", acc: "#FF7A45" },
      dark:  { bg: "#14294A", line: "#2E4B75", line2: "#C6D6EC", given: "#EDF2F9", entered: "#A6DCFF", acc: "#FF7A45" }
    },
    night: {
      light: { bg: "#141414", line: "#2E2D29", line2: "#8C8878", given: "#ECE5C8", entered: "#8EA2FF", acc: "#FF6B35" },
      dark:  { bg: "#060606", line: "#25241F", line2: "#7A7667", given: "#E6DFC2", entered: "#8EA2FF", acc: "#FF6B35" }
    }
  };

  let activeBoardTheme = "ink";
  const stageEl = document.getElementById("board-stage");
  const swatchBtns = document.querySelectorAll("[data-board-theme]");

  function hexToRgba(hex, alpha) {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function isDarkHex(hex) {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) < 128;
  }

  function applyBoardTheme(id) {
    activeBoardTheme = id;
    swatchBtns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.boardTheme === id ? "true" : "false"));
    if (!stageEl) return;
    const def = BOARD_THEMES[id];
    const props = ["--b-bg", "--b-line", "--b-line2", "--b-given", "--b-entered", "--b-acc", "--b-acc-t", "--b-acc-t2", "--b-soft"];
    if (!def) {
      props.forEach((p) => stageEl.style.removeProperty(p));
      return;
    }
    const t = def[effectiveTheme()];
    const darkPaper = isDarkHex(t.bg);
    stageEl.style.setProperty("--b-bg", t.bg);
    stageEl.style.setProperty("--b-line", t.line);
    stageEl.style.setProperty("--b-line2", t.line2);
    stageEl.style.setProperty("--b-given", t.given);
    stageEl.style.setProperty("--b-entered", t.entered);
    stageEl.style.setProperty("--b-acc", t.acc);
    stageEl.style.setProperty("--b-acc-t", hexToRgba(t.acc, darkPaper ? 0.16 : 0.10));
    stageEl.style.setProperty("--b-acc-t2", hexToRgba(t.acc, darkPaper ? 0.30 : 0.22));
    stageEl.style.setProperty("--b-soft", darkPaper ? hexToRgba(t.given, 0.72) : hexToRgba(t.given, 0.68));
  }

  swatchBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyBoardTheme(btn.dataset.boardTheme));
  });

  // Interactive 3-grid demo
  const PUZZLES = {
    sudoku: {
      kind: "sudoku",
      prompt: "Find where 4 goes in box 1.",
      idle: "Tap a cell in the top-left 2×3 box to place 4.",
      grid: [
        [0, 2, 0, 4, 0, 6],
        [0, 0, 6, 0, 2, 0],
        [2, 0, 0, 5, 0, 4],
        [5, 0, 4, 0, 3, 0],
        [0, 1, 0, 0, 4, 0],
        [6, 4, 0, 3, 0, 2]
      ],
      target: [1, 0],
      answerLabel: "4",
      unitCells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],
      proofCells: [[0,3],[5,1]],
      winMsg: "Row 1 already has a 4, and column 2 already has a 4. Only row 2, column 1 is left in box 1.",
      wrong(r, c) {
        if (r === 0 && (c === 0 || c === 2)) return { clash: [0, 3], msg: "Row 1 already has a 4." };
        if (r === 1 && c === 1) return { clash: [5, 1], msg: "Column 2 already has a 4." };
        return { clash: null, msg: "Look inside box 1 — the top-left 2×3 box." };
      }
    },
    binary: {
      kind: "binary",
      prompt: "Find the forced disc in row 2.",
      idle: "Tap an empty cell in row 2 to place a disc (●).",
      grid: [
        [0, 2, 0, 2, 0, 1],
        [1, 2, 2, 0, 0, 2],
        [0, 1, 0, 2, 0, 0],
        [2, 0, 0, 1, 0, 0],
        [0, 0, 1, 0, 2, 0],
        [0, 1, 0, 0, 0, 1]
      ],
      target: [1, 3],
      answerLabel: "1",
      unitCells: [[1,0],[1,1],[1,2],[1,3],[1,4],[1,5]],
      proofCells: [[1,1],[1,2]],
      winMsg: "Two rings (○○) sit side by side in row 2. A third would make three in a row, so row 2, column 4 must be a disc (●).",
      wrong(r, c) {
        if (r === 1 && c === 4) return { clash: [1, 5], msg: "Column 5 isn't next to the two rings. Check the cell right beside them." };
        return { clash: null, msg: "Focus on row 2, where two rings sit side by side." };
      }
    },
    nonogram: {
      kind: "nonogram",
      prompt: "Row 2 has a block of 3. Tap the cell it always covers.",
      idle: "Tap the guaranteed cell in row 2.",
      rowClues: ["1", "3", "5", "3", "1"],
      colClues: ["1", "3", "5", "3", "1"],
      grid: [
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [1, 1, 1, 1, 1],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0]
      ],
      target: [1, 2],
      unitCells: [[1,0],[1,1],[1,2],[1,3],[1,4]],
      proofCells: [[2,2]],
      winMsg: "Slide a block of 3 all the way left, then all the way right. In a 5-cell row, it always covers the middle cell.",
      wrong(r) {
        if (r === 1) return { clash: null, msg: "That cell is empty if the block of 3 slides to the other side." };
        return { clash: null, msg: "Look at row 2 (clue 3) and find the overlap." };
      }
    }
  };

  const gridEl = document.getElementById("demo-grid");
  const promptEl = document.getElementById("demo-prompt");
  const feedbackEl = document.getElementById("demo-feedback");
  const resetBtn = document.getElementById("demo-reset");
  const modeTabs = document.querySelectorAll("[data-demo-mode]");

  let currentMode = "sudoku";
  let solved = false;
  let clashCell = null;

  function sameCoord(a, b) {
    return a && b && a[0] === b[0] && a[1] === b[1];
  }

  function hasCoord(list, r, c) {
    return list && list.some((p) => p[0] === r && p[1] === c);
  }

  function makeCell(puzzle, r, c, val) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cell";
    btn.dataset.row = String(r);
    btn.dataset.col = String(c);

    const isSolvedTarget = solved && puzzle.target[0] === r && puzzle.target[1] === c;
    const isGiven = val !== 0;

    if (isGiven) btn.classList.add("given");
    else btn.classList.add("empty");

    if (hasCoord(puzzle.unitCells, r, c)) btn.classList.add("unit-tint");
    if (solved && hasCoord(puzzle.proofCells, r, c)) btn.classList.add("proof");
    if (isSolvedTarget) btn.classList.add("solved-cell");
    if (clashCell && clashCell[0] === r && clashCell[1] === c) btn.classList.add("clash");

    if (puzzle.kind === "sudoku") {
      const displayVal = isSolvedTarget ? puzzle.answerLabel : (val ? String(val) : "");
      btn.textContent = displayVal;
      btn.setAttribute("aria-label", `Row ${r + 1}, column ${c + 1}: ${displayVal || "empty"}`);
    } else if (puzzle.kind === "binary") {
      const symbolVal = isSolvedTarget ? 1 : val;
      if (symbolVal === 1) {
        const span = document.createElement("span");
        span.className = "bin-disc";
        btn.appendChild(span);
        btn.setAttribute("aria-label", `Row ${r + 1}, column ${c + 1}: disc`);
      } else if (symbolVal === 2) {
        const span = document.createElement("span");
        span.className = "bin-ring";
        btn.appendChild(span);
        btn.setAttribute("aria-label", `Row ${r + 1}, column ${c + 1}: ring`);
      } else {
        btn.setAttribute("aria-label", `Row ${r + 1}, column ${c + 1}: empty`);
      }
    } else {
      const filled = isSolvedTarget || val === 1;
      if (filled) {
        const span = document.createElement("span");
        span.className = "nono-fill";
        btn.appendChild(span);
      }
      btn.setAttribute("aria-label", `Row ${r + 1}, column ${c + 1}: ${filled ? "filled" : "empty"}`);
    }

    if (!isGiven && !solved) {
      btn.addEventListener("click", () => handleTap(puzzle, r, c, btn));
    } else if (isGiven) {
      btn.disabled = true;
    }

    return btn;
  }

  function renderBoard(shakeCoord) {
    if (!gridEl) return;
    const puzzle = PUZZLES[currentMode];
    gridEl.innerHTML = "";
    gridEl.className = "puzzle-grid";

    if (puzzle.kind === "nonogram") {
      gridEl.classList.add("nono-wrap");
      const corner = document.createElement("div");
      corner.className = "nono-corner";
      gridEl.appendChild(corner);
      puzzle.colClues.forEach((cl) => {
        const d = document.createElement("div");
        d.className = "nono-clue";
        d.textContent = cl;
        gridEl.appendChild(d);
      });
      puzzle.grid.forEach((row, r) => {
        const rc = document.createElement("div");
        rc.className = "nono-clue nono-clue-row";
        rc.textContent = puzzle.rowClues[r];
        gridEl.appendChild(rc);
        row.forEach((val, c) => {
          const cell = makeCell(puzzle, r, c, val);
          if (sameCoord(shakeCoord, [r, c])) cell.classList.add("shake");
          gridEl.appendChild(cell);
        });
      });
    } else {
      gridEl.classList.add("grid-6", puzzle.kind);
      puzzle.grid.forEach((row, r) => {
        row.forEach((val, c) => {
          const cell = makeCell(puzzle, r, c, val);
          if (sameCoord(shakeCoord, [r, c])) cell.classList.add("shake");
          gridEl.appendChild(cell);
        });
      });
    }

    if (promptEl) promptEl.textContent = puzzle.prompt;
  }

  function handleTap(puzzle, r, c) {
    if (r === puzzle.target[0] && c === puzzle.target[1]) {
      solved = true;
      clashCell = null;
      if (feedbackEl) {
        feedbackEl.textContent = puzzle.winMsg;
        feedbackEl.className = "demo-feedback is-hit";
      }
      renderBoard(null);
      return;
    }
    const res = puzzle.wrong(r, c);
    clashCell = res.clash;
    if (feedbackEl) {
      feedbackEl.textContent = res.msg;
      feedbackEl.className = "demo-feedback is-miss";
    }
    renderBoard([r, c]);
  }

  function selectMode(mode) {
    currentMode = mode;
    solved = false;
    clashCell = null;
    modeTabs.forEach((t) => t.setAttribute("aria-selected", t.dataset.demoMode === mode ? "true" : "false"));
    if (feedbackEl) {
      feedbackEl.textContent = PUZZLES[mode].idle;
      feedbackEl.className = "demo-feedback";
    }
    renderBoard(null);
  }

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => selectMode(tab.dataset.demoMode));
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => selectMode(currentMode));
  }

  selectMode("sudoku");
})();
