const MinesweeperTextures = [
    { row: 0, col: 0, ID: "Unclicked" },
    { row: 0, col: 1, ID: "Flag" },
    { row: 0, col: 2, ID: "Bomb" },
    { row: 0, col: 3, ID: "Empty" },
    { row: 1, col: 0, ID: "1" },
    { row: 1, col: 1, ID: "2" },
    { row: 1, col: 2, ID: "3" },
    { row: 1, col: 3, ID: "4" },
    { row: 2, col: 0, ID: "5" },
    { row: 2, col: 1, ID: "6" },
    { row: 2, col: 2, ID: "7" },
    { row: 2, col: 3, ID: "8" },
];

//--- Game Configuration ---
const gridRows = 10; // Number of rows in the minefield
const gridCols = 20; // Number of columns in the minefield
const FieldSizeMultiplier = .5; // Adjust this value to scale the field size for better fitting on screen
const tileSize = 128*FieldSizeMultiplier; // Pixel size of each tile ---> 128px * FieldSizeMultiplier defined above
const mines = gridRows * gridCols * 0.3; // Procentile of the map which is mines exampel a value of 0.15 ---> 15% of the board
//---------------------------

let timerInterval;
let elapsed = 0;
let running = false;
let firstclick = true;

const gameBoard = document.getElementById("gameBoard");
gameBoard.style.display = "grid";
gameBoard.style.gridTemplateRows = `repeat(${gridRows}, ${tileSize}px)`;
gameBoard.style.gridTemplateColumns = `repeat(${gridCols}, ${tileSize}px)`;
StartGame(); // Initialize the game board

//---Start game function---
function StartGame() {
    for (let row = 0; row < gridRows; row++) {
        for (let col = 0; col < gridCols; col++) {
            const tile = document.createElement("div");
            tile.style.width = `${tileSize}px`;
            tile.style.height = `${tileSize}px`;
            tile.style.backgroundImage = "url('MinesweeperTextureMap.jpg')"; // texture map
            tile.style.backgroundSize = `${FieldSizeMultiplier*512}px ${FieldSizeMultiplier*384}px`; // Size of the entire texture map 512x384 scaled
            tile.style.backgroundPosition = "0px 0px"; // First texture (row:0, col:0)
            tile.className = "tile";
            tile.dataset.row = row; // Store row
            tile.dataset.col = col; // Store col

            // Add click event to tile
            tile.addEventListener("click", function(e) {
                const clickedRow = parseInt(this.dataset.row, 10);
                const clickedCol = parseInt(this.dataset.col, 10);
                handleTileClick(clickedRow, clickedCol, this);
            });

            // Add right-click event to tile
            tile.addEventListener("contextmenu", function(e) {
                handleTileRightClick(this);
            });

            gameBoard.appendChild(tile);
        }
    }
}

//---Reset event listener---
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === 'r') {
        resetStopwatch();
    }
});

//---Clicking function---
function handleTileClick(clickedrow, clickedcol, tileElement) {
    if (firstclick === true) {
        firstclick = false;
        startStopwatch();
        GenerateMines(clickedrow, clickedcol, mines);
        updateTileTexture(tileElement, MinesweeperTextures[3]); 
        tileElement.dataset.revealed === "true"
    }
    revealTile(tileElement);
    for (let i = 0; i < neighbor; i++) {
        revealTile(neighbor[i]);
    }
}

//---Flagging function---
function handleTileRightClick(tileElement) {
    if (tileElement.dataset.revealed === "true") return; // Already revealed
    if (tileElement.dataset.flagged === "true") {
        tileElement.dataset.flagged = "false";
        updateTileTexture(tileElement, MinesweeperTextures[0]); // Unclicked texture
    } else {
        tileElement.dataset.flagged = "true";
        updateTileTexture(tileElement, MinesweeperTextures[1]); // Flag texture
    }
}

//---Revealing function---
function revealTile(tile) {
    if (tile.dataset.revealed === "true"||tile.dataset.flagged === "true") return; // Ingnor already revealed or flagged tiles
    tile.dataset.revealed = "true";
    if (tile.dataset.mine === "true") { // Clicked on a mine -- Game Over
        updateTileTexture(tile, MinesweeperTextures[2]); // Bomb texture
        explosion(tile);
        stopStopwatch();
        gameBoard.style.pointerEvents = 'none'; // Disable further clicks
        document.createTextNode
        return;
    }
    const r = parseInt(tile.dataset.row, 10);
    const c = parseInt(tile.dataset.col, 10);
    const neighbors = checkneighborsof(r, c);
    let adjecentMines = 0;
    for (let i = 0; i < neighbors.length; i++) {
        const neighborIdx = neighbors[i];
        const neighborTile = gameBoard.children[neighborIdx];
        if (neighborTile.dataset.mine === "true") {
            adjecentMines++;
        }
    }
    if (adjecentMines > 0) {
        updateTileTexture(tile, MinesweeperTextures[3 + adjecentMines]); // Number texture
    } else {
        updateTileTexture(tile, MinesweeperTextures[3]); // Empty texture
        // Recursively reveal neighbors
        for (let i = 0; i < neighbors.length; i++) {
            const neighborIdx = neighbors[i];
            const neighborTile = gameBoard.children[neighborIdx];
            revealTile(neighborTile);
        }
    }
    if (checkWinCondition()) {
        stopStopwatch();
        alert("Congratulations! You've cleared the minefield!");
    }
}

//---Win condition check---
function checkWinCondition() {
    for (let i = 0; i < gameBoard.children.length; i++) {
        const tile = gameBoard.children[i];
        if (tile.dataset.mine !== "true" && tile.dataset.revealed !== "true") {
            return false; // Found a non-mine tile that is not revealed
        }
    }
    return true; // All non-mine tiles are revealed
}

//---Texture updater---
function updateTileTexture(tileElement, texture) {
    const x = texture.col * tileSize;
    const y = texture.row * tileSize;
    tileElement.style.backgroundPosition = `-${x}px -${y}px`; 
}

//---Explosion animation---
function explosion(tile) {
    tile.style.backgroundImage = "url(explosion.gif)"
    tile.style.backgroundSize = `${FieldSizeMultiplier*128}px ${FieldSizeMultiplier*128}px`
    document.body.classList.add('shake');
    // Animate explosion
    setTimeout(() => {
        document.body.classList.remove('shake');
        tile.style.backgroundImage = "url('MinesweeperTextureMap.jpg')";
        tile.style.backgroundSize = `${FieldSizeMultiplier*512}px ${FieldSizeMultiplier*384}px`;
        updateTileTexture(tile, MinesweeperTextures[2]);// Change frame every 100ms
    }, 1500);; {
}
}

//---Neighbor checker---
function checkneighborsof(row, col) {
    neighbors = [];
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
                const nr = row + dr;
                const nc = col + dc;
            if (nr >= 0 && nr < gridRows && nc >= 0 && nc < gridCols) {
                const nIdx = nr * gridCols + nc;
                neighbors.push(nIdx);
            }
        }
    }
    return neighbors;
}

//---Mine generation---
function GenerateMines(row, col, totalMines) {
    placedMines = 0;
    const neighbors = checkneighborsof(row, col);

    while (placedMines < totalMines) {
            const r = Math.floor(Math.random() * gridRows);
            const c = Math.floor(Math.random() * gridCols);
            const idx = r * gridCols + c;

            // Always skip the first clicked tile
            if (r === row && c === col) continue;

            // Also skip neighbors of the first clicked tile
            if (neighbors.includes(idx)) continue;

            if (gameBoard.children[idx].dataset.mine === "true") continue;

            gameBoard.children[idx].dataset.mine = "true";
            placedMines++;
    }
}

//--- Stopwatch functions ---
function updateDisplay() {
  const min = Math.floor(elapsed / 60000).toString().padStart(2, '0');
  const sec = Math.floor((elapsed % 60000) / 1000).toString().padStart(2, '0');
  const ms = Math.floor((elapsed % 1000) / 10).toString().padStart(2, '0');
  document.getElementById('minutes').textContent = min;
  document.getElementById('seconds').textContent = sec;
  document.getElementById('milliseconds').textContent = ms;
}

// Start the stopwatch
function startStopwatch() {
  if (running) return;
  running = true;
  let startTime = Date.now() - elapsed;
  timerInterval = setInterval(() => {
    elapsed = Date.now() - startTime;
    updateDisplay();
  }, 10);
}

// Stop the stopwatch
function stopStopwatch() {
  running = false;
  clearInterval(timerInterval);
}

// Reset the stopwatch
function resetStopwatch() {
  stopStopwatch();
  elapsed = 0;
  updateDisplay();
  firstclick = true;
  gameBoard.innerHTML = '';
  StartGame();
  gameBoard.style.pointerEvents = 'auto'; //re-enable clicks
}