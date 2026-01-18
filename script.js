const grid = document.getElementById("grid");
const nextBlocksDiv = document.getElementById("nextBlocks");
const scoreSpan = document.getElementById("score");
const resetBtn = document.getElementById("reset");
const gameOverDiv = document.getElementById("gameOver");

const size = 8;
let score = 0;
let cells = [];
let selectedBlock = null;

// إنشاء الشبكة
for (let i = 0; i < size * size; i++) {
  const cell = document.createElement("div");
  cell.classList.add("cell");
  cell.addEventListener("click", () => placeBlock(i));
  grid.appendChild(cell);
  cells.push(cell);
}

// أشكال القطع (زي الأصل)
const shapes = [
  [0],
  [0,1],
  [0,size],
  [0,1,size,size+1],
  [0,1,2],
  [0,size,size*2],
  [0,1,2,size+1]
];

const colors = ["#e74c3c","#2ecc71","#3498db","#f1c40f","#9b59b6"];
let blocks = [];

// إنشاء 3 قطع
function createBlocks() {
  nextBlocksDiv.innerHTML = "";
  blocks = [];
  selectedBlock = null;

  for (let i = 0; i < 3; i++) {
    const shape = shapes[Math.floor(Math.random()*shapes.length)];
    const color = colors[Math.floor(Math.random()*colors.length)];
    blocks.push({shape,color});

    const blockDiv = document.createElement("div");
    blockDiv.classList.add("block");

    shape.forEach(()=> {
      const c = document.createElement("div");
      c.classList.add("cell");
      c.style.background = color;
      blockDiv.appendChild(c);
    });

    blockDiv.onclick = () => {
      document.querySelectorAll(".block").forEach(b=>b.classList.remove("selected"));
      blockDiv.classList.add("selected");
      selectedBlock = {shape,color,index:i};
    };

    nextBlocksDiv.appendChild(blockDiv);
  }

  if (!canAnyBlockFit()) showGameOver();
}

// وضع القطعة
function placeBlock(start) {
  if (!selectedBlock) return;

  if (!canPlace(start, selectedBlock.shape)) return;

  selectedBlock.shape.forEach(offset=>{
    const idx = start + offset;
    cells[idx].classList.add("filled");
    cells[idx].style.background = selectedBlock.color;
  });

  clearLines();
  createBlocks();
}

// تحقق من إمكانية الوضع
function canPlace(start, shape) {
  return shape.every(offset=>{
    const idx = start + offset;
    return idx < size*size && !cells[idx].classList.contains("filled");
  });
}

// مسح الصفوف والأعمدة
function clearLines() {
  let cleared = 0;

  for (let r=0;r<size;r++) {
    if ([...Array(size)].every((_,c)=>cells[r*size+c].classList.contains("filled"))) {
      for (let c=0;c<size;c++) resetCell(r*size+c);
      cleared++;
    }
  }

  for (let c=0;c<size;c++) {
    if ([...Array(size)].every((_,r)=>cells[r*size+c].classList.contains("filled"))) {
      for (let r=0;r<size;r++) resetCell(r*size+c);
      cleared++;
    }
  }

  if (cleared>0) {
    score += cleared * 10;
    scoreSpan.textContent = score;
  }
}

function resetCell(i){
  cells[i].classList.remove("filled");
  cells[i].style.background = "#f8f8f8";
}

// Game Over
function canAnyBlockFit(){
  return blocks.some(block=>{
    return cells.some((_,i)=>canPlace(i, block.shape));
  });
}

function showGameOver(){
  gameOverDiv.style.display = "block";
}

// إعادة اللعب
resetBtn.onclick = ()=>{
  cells.forEach(resetCell);
  score = 0;
  scoreSpan.textContent = score;
  gameOverDiv.style.display = "none";
  createBlocks();
};

createBlocks();