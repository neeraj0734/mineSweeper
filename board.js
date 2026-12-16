const r = require("raylib");
const { drawMinesCount, drawMine } = require("./mine");
const { getNeighbors } = require("./geometry");

const createBoard = (ROWS, COLS) => {
    const grid = Array.from({ length: COLS }, () =>
        Array.from({ length: ROWS }, () => {
            return { value: 0, isRevealed: false, isMine: false };
        }),
    );

    return { GRID: grid };
};

const resetBoard = (GRID, currIndex) => {
    const cell = GRID[currIndex.x][currIndex.y];
    cell.isRevealed = false;
    cell.isMine = false;
};

const drawBoard = (GRID, CELL_SIZE, texture) => {
    const GAP = 4;

    for (let row = 0; row < GRID.length; row++) {
        for (let col = 0; col < GRID[0].length; col++) {
            const cell = GRID[row][col];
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

const revealCells = (BOARD, currIndex) => {
    const { GRID } = BOARD;

    const cell = GRID[currIndex.x][currIndex.y];
    const ROWS = GRID.length;
    const COLS = GRID[0].length;

    if (cell.isRevealed) return;

    cell.isRevealed = true;
    BOARD.revealedCellCount += 1;

    if (cell.value !== 0) return;

    const neighbors = getNeighbors(currIndex, ROWS, COLS);

    for (const neighbor of neighbors) {
        revealCells(BOARD, neighbor);
    }

    return;
};

const isValidClick = (cellNumber, ROWS, COLS) => {
    const { x, y } = cellNumber;

    const leftBoundCheck = x > 0 && y > 0;
    const rightBoundCheck = x <= ROWS && y <= COLS;

    return leftBoundCheck && rightBoundCheck;
};

const getCellNumber = (CELL_SIZE) => {
    const mousePos = r.GetMousePosition();
    const x = Math.ceil(mousePos.x / CELL_SIZE);
    const y = Math.ceil(mousePos.y / CELL_SIZE);
    const cellNumber = { x, y };

    return cellNumber;
};

const handleCellClick = (BOARD, cellNumber) => {
    const { GRID } = BOARD;

    const ROWS = GRID.length;
    const COLS = GRID[0].length;

    if (!isValidClick(cellNumber, ROWS, COLS)) return {};

    const cell = GRID[cellNumber.x - 1][cellNumber.y - 1];
    const currIndex = { x: cellNumber.x - 1, y: cellNumber.y - 1 };

    return { cell, currIndex };
};

const updateSafeCellsCount = (BOARD) => {
    const { MINE_COUNT, revealedCellCount, TOTAL_CELLS } = BOARD;
    BOARD.remainingCells = TOTAL_CELLS - MINE_COUNT - revealedCellCount;
};

module.exports = {
    createBoard,
    resetBoard,
    drawBoard,
    revealCells,
    handleCellClick,
    getCellNumber,
    updateSafeCellsCount,
};
