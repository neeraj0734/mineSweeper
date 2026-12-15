const r = require("raylib");

const createBoard = (ROWS, COLS) => {
    const grid = Array.from({ length: COLS }, () =>
        Array.from({ length: ROWS }, () => {
            return { value: 0, isRevealed: false, isMine: false };
        }),
    );

    return { GRID: grid };
};

const getMineLocation = (rows, cols) => {
    const x = r.GetRandomValue(0, rows - 1);
    const y = r.GetRandomValue(0, cols - 1);

    return { x, y };
};

function minesCounter(GRID, C_INDEX) {
    const ROWS = GRID.length;
    const COLS = GRID[0].length;
    const CELL = GRID[C_INDEX.x][C_INDEX.y];

    if (!CELL.isMine) {
        const neighbors = getNeighbors(C_INDEX, ROWS, COLS);
        let minecount = 0;

        for (const n of neighbors) {
            if (GRID[n.x][n.y].isMine) {
                minecount++;
            }
        }

        CELL.value = minecount;
    }
}

const mapper = (GRID, func) => {
    const ROWS = GRID.length;
    const COLS = GRID[0].length;

    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            const C_INDX = { x: row, y: col };

            func(GRID, C_INDX);
        }
    }
};

const resetBoard = (GRID, C_INDEX) => {
    const CELL = GRID[C_INDEX.x][C_INDEX.y];
    CELL.isRevealed = false;
    CELL.isMine = false;
};

const layMines = (BOARD) => {
    const { GRID, MINE_COUNT } = BOARD;

    const ROWS = GRID.length;
    const COLS = GRID[0].length;
    let iteration = MINE_COUNT;

    for (let i = 0; i < iteration; i++) {
        const loc = getMineLocation(ROWS, COLS);

        if (GRID[loc.x][loc.y].isMine) {
            iteration++;
        } else {
            GRID[loc.x][loc.y].isMine = true;
        }
    }
};

const getNeighbors = (current, ROWS, COLS) => {
    const left = { x: current.x - 1, y: current.y };
    const right = { x: current.x + 1, y: current.y };
    const top = { x: current.x, y: current.y - 1 };
    const bottom = { x: current.x, y: current.y + 1 };
    const topLeft = { x: current.x - 1, y: current.y - 1 };
    const topRight = { x: current.x + 1, y: current.y - 1 };
    const bottomLeft = { x: current.x - 1, y: current.y + 1 };
    const bottomRight = { x: current.x + 1, y: current.y + 1 };

    const neighbors = [
        left,
        right,
        top,
        bottom,
        topLeft,
        topRight,
        bottomLeft,
        bottomRight,
    ].filter((ele) => {
        if (ele.x < 0 || ele.y < 0 || ele.x > ROWS - 1 || ele.y > COLS - 1) {
            return;
        }
        return ele;
    });

    return neighbors;
};

const setup = () => {
    const WINDOW = { WIDTH: 600, HEIGHT: 600, TITLE: "MINE-SWEEPER", FPS: 60 };
    const ROWS = 10;
    const COLS = 10;
    const MINE_COUNT = 1;
    const CELL_SIZE = 50;
    const GAME_STATE = { isOver: false, isWon: false };

    const BOARD = createBoard(ROWS, COLS);

    BOARD.MINE_COUNT = MINE_COUNT;
    BOARD.REVEAL_CELL_COUNT = 0;
    BOARD.TOTAL_CELLS = ROWS * COLS;

    layMines(BOARD);

    mapper(BOARD.GRID, minesCounter);

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(WINDOW.WIDTH, WINDOW.HEIGHT, WINDOW.TITLE);
    r.SetTargetFPS(WINDOW.FPS);

    return { WINDOW, BOARD, CELL_SIZE, GAME_STATE };
};

const drawBoard = (GRID, CELL_SIZE) => {
    const GAP = 4;

    for (let row = 0; row < GRID.length; row++) {
        for (let col = 0; col < GRID[0].length; col++) {
            const CELL = GRID[row][col];
            const SIZE = CELL_SIZE - GAP;
            const x = row * CELL_SIZE + GAP;
            const y = col * CELL_SIZE + GAP;
            const rect = { x, y, width: SIZE, height: SIZE };

            if (CELL.isRevealed) {
                r.DrawRectangleRounded(rect, 0.15, 20, r.LIGHTGRAY);
                if (CELL.value > 0) {
                    r.DrawText(`${CELL.value}`, x + 12, y + 12, 30, r.BLUE);
                }
                if (CELL.isMine) {
                    r.DrawRectangleRounded(rect, 0.15, 20, r.RED);
                }
            } else {
                r.DrawRectangleRounded(rect, 0.15, 20, r.DARKGRAY);
            }
        }
    }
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

const revealMine = (GRID, C_INDEX) => {
    const CELL = GRID[C_INDEX.x][C_INDEX.y];

    if (CELL.isMine) {
        CELL.isRevealed = true;
    }
};

const revealCells = (BOARD, C_INDEX) => {
    const { GRID } = BOARD;

    const CELL = GRID[C_INDEX.x][C_INDEX.y];
    const ROWS = GRID.length;
    const COLS = GRID[0].length;

    if (CELL.isRevealed) return;

    CELL.isRevealed = true;
    BOARD.REVEAL_CELL_COUNT += 1;

    if (CELL.value !== 0) return;

    const neighbors = getNeighbors(C_INDEX, ROWS, COLS);

    for (const neighbor of neighbors) {
        revealCells(BOARD, neighbor);
    }

    return;
};

const handleCellClick = (BOARD, CELL_SIZE) => {
    const { GRID } = BOARD;

    const ROWS = GRID.length;
    const COLS = GRID[0].length;

    if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) return {};

    const cellNumber = getCellNumber(CELL_SIZE, ROWS, COLS);

    if (!isValidClick(cellNumber, ROWS, COLS)) return {};

    const CELL = GRID[cellNumber.x - 1][cellNumber.y - 1];
    const C_INDEX = { x: cellNumber.x - 1, y: cellNumber.y - 1 };

    return { CELL, C_INDEX };
};

const update = (world) => {
    const { BOARD, CELL_SIZE, GAME_STATE } = world;
    const { MINE_COUNT, REVEAL_CELL_COUNT, TOTAL_CELLS } = BOARD;

    if (TOTAL_CELLS === MINE_COUNT + REVEAL_CELL_COUNT) {
        GAME_STATE.isWon = true;
    }

    if (r.IsKeyPressed(r.KEY_R)) {
        mapper(BOARD.GRID, resetBoard);
        layMines(BOARD);
        mapper(BOARD.GRID, minesCounter);

        GAME_STATE.isWon = false;
        GAME_STATE.isOver = false;
        BOARD.REVEAL_CELL_COUNT = 0;
    }

    if (GAME_STATE.isOver) {
        return;
    }

    const { CELL, C_INDEX } = handleCellClick(BOARD, CELL_SIZE);

    if (CELL === undefined || C_INDEX === undefined) return;

    if (CELL.isMine) {
        GAME_STATE.isOver = true;
        return;
    }

    revealCells(BOARD, C_INDEX);
};

const draw = (world) => {
    const {
        BOARD: { GRID },
        CELL_SIZE,
        GAME_STATE,
    } = world;

    r.BeginDrawing();
    r.ClearBackground(r.WHITE);

    drawBoard(GRID, CELL_SIZE);

    if (GAME_STATE.isOver && !GAME_STATE.isWon) {
        r.DrawText("GAME OVER", 80, 150, 60, r.ORANGE);
        r.DrawText("Press R to Restart", 140, 230, 30, r.LIME);
        mapper(GRID, revealMine);
    }

    if (GAME_STATE.isWon) {
        r.DrawText("YOU WON !!!", 120, 250, 60, r.ORANGE);
        r.DrawText("Press R to Restart", 140, 300, 30, r.LIME);
    }

    r.EndDrawing();
};

const loop = (world) => {
    while (!r.WindowShouldClose()) {
        update(world);
        draw(world);
    }
};

const main = () => {
    const world = setup();
    loop(world);
};

main();
