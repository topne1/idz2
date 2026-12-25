"use strict";

const SIZE = 4;
const EMPTY = SIZE * SIZE;

const board = document.getElementById("board");
const movesText = document.getElementById("moves");
const resultDialog = document.getElementById("result");
const resultMoves = document.getElementById("result-moves");

let tiles = [];
let moves = 0;

function shuffle() {
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
}

function isSolvable() {
  const numbers = tiles.filter((tile) => tile !== EMPTY);
  let inversions = 0;

  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] > numbers[j]) {
        inversions++;
      }
    }
  }

  const emptyRow = Math.floor(tiles.indexOf(EMPTY) / SIZE) + 1;
  return (inversions + emptyRow) % 2 === 0;
}

function swapTwoTiles() {
  const first = tiles.findIndex((tile) => tile !== EMPTY);
  const second = tiles.findIndex((tile, index) => tile !== EMPTY && index > first);
  [tiles[first], tiles[second]] = [tiles[second], tiles[first]];
}

function isSolved() {
  return tiles.every((tile, index) => tile === index + 1);
}

function startGame() {
  tiles = Array.from({ length: EMPTY }, (item, index) => index + 1);

  while (isSolved()) {
    shuffle();
    if (!isSolvable()) {
      swapTwoTiles();
    }
  }

  moves = 0;
  resultDialog.close();
  render();
}

function moveTile(index) {
  const empty = tiles.indexOf(EMPTY);
  const rowDistance = Math.abs(Math.floor(index / SIZE) - Math.floor(empty / SIZE));
  const columnDistance = Math.abs((index % SIZE) - (empty % SIZE));

  if (rowDistance + columnDistance !== 1 || isSolved()) {
    return;
  }

  [tiles[index], tiles[empty]] = [tiles[empty], tiles[index]];
  moves++;
  render();

  if (isSolved()) {
    resultMoves.textContent = moves;
    resultDialog.showModal();
  }
}

function render() {
  const solved = isSolved();
  board.innerHTML = "";

  tiles.forEach((tile, index) => {
    const button = document.createElement("button");
    button.type = "button";

    if (tile === EMPTY && !solved) {
      button.className = "empty";
      button.disabled = true;
    } else {
      const row = Math.floor((tile - 1) / SIZE);
      const column = (tile - 1) % SIZE;
      const step = 100 / (SIZE - 1);

      button.className = "tile";
      button.style.backgroundPosition = `${column * step}% ${row * step}%`;
      button.innerHTML = `<span>${tile}</span>`;
      button.addEventListener("click", () => moveTile(index));
    }

    board.appendChild(button);
  });

  movesText.textContent = moves;
}

document.addEventListener("keydown", (event) => {
  const empty = tiles.indexOf(EMPTY);
  const row = Math.floor(empty / SIZE);
  const column = empty % SIZE;

  if (!event.key.startsWith("Arrow") || resultDialog.open) {
    return;
  }

  event.preventDefault();

  if (event.key === "ArrowUp" && row < SIZE - 1) {
    moveTile(empty + SIZE);
  } else if (event.key === "ArrowDown" && row > 0) {
    moveTile(empty - SIZE);
  } else if (event.key === "ArrowLeft" && column < SIZE - 1) {
    moveTile(empty + 1);
  } else if (event.key === "ArrowRight" && column > 0) {
    moveTile(empty - 1);
  }
});

document.querySelectorAll(".new-game").forEach((button) => {
  button.addEventListener("click", startGame);
});

startGame();
