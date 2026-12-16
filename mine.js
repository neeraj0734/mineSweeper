const { getNeighbors } = require("./geometry");
const r = require("raylib");

const drawMine = (x, y, texture) => {
    r.DrawTextureEx(texture, { x: x + 3, y: y + 3 }, 0, 0.1, r.WHITE);
};

const drawMinesCount = (CELL, x, y) => {
    r.DrawText(`${CELL.value}`, x + 12, y + 12, 30, r.BLUE);
};

const getMineLocation = (rows, cols) => {
    const x = r.GetRandomValue(0, rows - 1);
    const y = r.GetRandomValue(0, cols - 1);

    return { x, y };
};

const countMines = (grid, currIndex) => {
    const ROWS = grid.length;
    const COLS = grid[0].length;
    const CELL = grid[currIndex.x][currIndex.y];

    if (!CELL.isMine) {
        CELL.value = getNeighbors(currIndex, ROWS, COLS).filter(
            (n) => grid[n.x][n.y].isMine,
        ).length;
    }
};

const layMines = (board) => {
    const { grid, MINE_COUNT } = board;

    const ROWS = grid.length;
    const COLS = grid[0].length;
    let totalMines = MINE_COUNT;

    while (totalMines > 0) {
        const loc = getMineLocation(ROWS, COLS);
        if (!grid[loc.x][loc.y].isMine) {
            grid[loc.x][loc.y].isMine = true;
            totalMines--;
        }
    }
};

const revealMine = (grid, currIndex) => {
    const cell = grid[currIndex.x][currIndex.y];

    if (cell.isMine) {
        cell.isRevealed = true;
    }
};

module.exports = {
    countMines,
    getMineLocation,
    layMines,
    drawMine,
    drawMinesCount,
    revealMine,
};
