const r = require("raylib");
const { drawMinesCount, drawMine } = require("./mine");
const { getNeighbors } = require("./geometry");

const createBoard = (ROWS, COLS) => {
    const grid = Array.from({ length: COLS }, () =>
        Array.from({ length: ROWS }, () => {
            return { value: 0, isRevealed: false, isMine: false };
        }),
    );

    return { grid };
};

const resetBoard = (grid, currIndex) => {
    const cell = grid[currIndex.x][currIndex.y];
    cell.isRevealed = false;
    cell.isMine = false;
};

const drawBoard = (grid, CELL_SIZE, texture) => {
    const GAP = 4;

    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[0].length; col++) {
            const cell = grid[row][col];
            const SIZE = CELL_SIZE - GAP;
            const x = row * CELL_SIZE + GAP;
            const y = col * CELL_SIZE + GAP;
            const rect = { x, y, width: SIZE, height: SIZE };

            if (cell.isRevealed) {
                r.DrawRectangleRounded(rect, 0.15, 20, r.LIGHTGRAY);
                if (cell.value > 0 && !cell.isMine) drawMinesCount(cell, x, y);

                if (cell.isMine) drawMine(x, y, texture);
            } else {
                r.DrawRectangleRounded(rect, 0.15, 20, r.DARKGRAY);
            }
        }
    }
};

const revealCells = (board, currIndex) => {
    const { grid } = board;

    const cell = grid[currIndex.x][currIndex.y];
    const ROWS = grid.length;
    const COLS = grid[0].length;

    if (cell.isRevealed) return;

    cell.isRevealed = true;
    board.revealedCellCount += 1;

    if (cell.value !== 0) return;

    const neighbors = getNeighbors(currIndex, ROWS, COLS);

    for (const neighbor of neighbors) {
        revealCells(board, neighbor);
    }
};

const isValidClick = (cellNumber, ROWS, COLS) => {
    const { x, y } = cellNumber;

    const leftBoundCheck = x >= 0 && y >= 0;
    const rightBoundCheck = x <= ROWS && y <= COLS;

    return leftBoundCheck && rightBoundCheck;
};

const getCellNumber = (CELL_SIZE) => {
    const mousePos = r.GetMousePosition();
    const x = Math.floor(mousePos.x / CELL_SIZE);
    const y = Math.floor(mousePos.y / CELL_SIZE);
    const cellNumber = { x, y };

    return cellNumber;
};

const updateSafeCellsCount = (board) => {
    const { MINE_COUNT, revealedCellCount, TOTAL_CELLS } = board;
    board.remainingCells = TOTAL_CELLS - MINE_COUNT - revealedCellCount;
};

module.exports = {
    createBoard,
    resetBoard,
    drawBoard,
    revealCells,
    getCellNumber,
    updateSafeCellsCount,
    isValidClick,
};
