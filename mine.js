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

const countMines = (GRID, currIndex) => {
    const ROWS = GRID.length;
    const COLS = GRID[0].length;
    const CELL = GRID[currIndex.x][currIndex.y];

    if (!CELL.isMine) {
        const neighbors = getNeighbors(currIndex, ROWS, COLS);
        let mineCount = 0;

        for (const n of neighbors) {
            if (GRID[n.x][n.y].isMine) {
                mineCount++;
            }
        }

        CELL.value = mineCount;
    }
};

const layMines = (BOARD) => {
    const { GRID, MINE_COUNT } = BOARD;

    const ROWS = GRID.length;
    const COLS = GRID[0].length;
    let totalMines = MINE_COUNT;

    while (totalMines > 0) {
        const loc = getMineLocation(ROWS, COLS);
        if (GRID[loc.x][loc.y].isMine) {
            totalMines++;
        } else {
            GRID[loc.x][loc.y].isMine = true;
        }

        totalMines--;
    }
};

const revealMine = (GRID, currIndex) => {
    const cell = GRID[currIndex.x][currIndex.y];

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
