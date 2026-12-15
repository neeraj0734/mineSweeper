const r = require("raylib");

const createBoard = (ROWS, COLS) => {
    return Array.from({ length: COLS }, () =>
        Array.from({ length: ROWS }, () => {
            return { value: 0, isRevealed: false, isMine: false };
        }),
    );
};

const getMineLocation = (rows, cols) => {
    const x = Math.floor(Math.random() * rows);
    const y = Math.floor(Math.random() * cols);

    return { x, y };
};

function minesCounter(BOARD, C_INDEX) {
    const ROWS = BOARD.length;
    const COLS = BOARD[0].length;
    const CELL = BOARD[C_INDEX.x][C_INDEX.y];

    if (!CELL.isMine) {
        const neighbors = getNeighbors(C_INDEX, ROWS, COLS);
        let minecount = 0;

        for (const n of neighbors) {
            if (BOARD[n.x][n.y].isMine) {
                minecount++;
            }
        }

        CELL.value = minecount;
    }
}

const mapper = (BOARD, CELL_SIZE, func) => {
    const ROWS = BOARD.length;
    const COLS = BOARD[0].length;
    const GAP = 4;

    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            const C_INDX = { x: row, y: col };
            const CELL = BOARD[row][col];
            const SIZE = CELL_SIZE - GAP;
            const x = row * CELL_SIZE + GAP;
            const y = col * CELL_SIZE + GAP;

            func(BOARD, C_INDX);
        }
    }
};

const layMines = (BOARD, MINE_COUNT) => {
    const rows = BOARD.length;
    const cols = BOARD[0].length;
    let iteration = MINE_COUNT;

    for (let i = 0; i < iteration; i++) {
        const loc = getMineLocation(rows, cols);

        if (BOARD[loc.x][loc.y].isMine) {
            iteration++;
        } else {
            BOARD[loc.x][loc.y].isMine = true;
        }
    }

    return BOARD;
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

// const countNearbyMines = (BOARD) => {
//     const ROWS = BOARD.length;
//     const COLS = BOARD[0].length;

//     for (let row = 0; row < ROWS; row++) {
//         for (let col = 0; col < COLS; col++) {
//             // const CELL = BOARD[row][col];
//             const C_INDX = { x: row, y: col };

//             minesCounter(C_INDX, BOARD);
//         }
//     }
// };

const setup = () => {
    const WINDOW = { WIDTH: 500, HEIGHT: 500, TITLE: "MINE-SWEEPER", FPS: 60 };
    const ROWS = 9;
    const COLS = 9;
    const MINE_COUNT = 10;
    const CELL_SIZE = 50;
    const GAME_STATE = { isOver: false, isWon: false };

    const BOARD = createBoard(ROWS, COLS);
    layMines(BOARD, MINE_COUNT);

    // countNearbyMines(BOARD);
    mapper(BOARD, CELL_SIZE, minesCounter);

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(WINDOW.WIDTH, WINDOW.HEIGHT, WINDOW.TITLE);
    r.SetTargetFPS(WINDOW.FPS);

    return { WINDOW, BOARD, CELL_SIZE, GAME_STATE };
};

const drawBoard = (BOARD, CELL_SIZE) => {
    const GAP = 4;

    for (let row = 0; row < BOARD.length; row++) {
        for (let col = 0; col < BOARD[0].length; col++) {
            const CELL = BOARD[row][col];
            const SIZE = CELL_SIZE - GAP;
            const x = row * CELL_SIZE + GAP;
            const y = col * CELL_SIZE + GAP;

            if (CELL.isRevealed) {
                r.DrawRectangle(x, y, SIZE, SIZE, r.LIGHTGRAY);
                if (CELL.value > 0) {
                    r.DrawText(`${CELL.value}`, x + 12, y + 12, 30, r.BLUE);
                }
            } else {
                r.DrawRectangle(x, y, SIZE, SIZE, r.DARKGRAY);
            }
        }
    }
};

const getCellNumber = (CELL_SIZE, ROWS, COLS) => {
    const mousePos = r.GetMousePosition();
    const x = Math.ceil(mousePos.x / CELL_SIZE);
    const y = Math.ceil(mousePos.y / CELL_SIZE);

    if (x < 0 || y < 0 || x > ROWS || y > COLS) return null;

    return { x, y };
};

const revealMines = (BOARD, CELL_SIZE) => {
    const GAP = 4;

    for (let row = 0; row < BOARD.length; row++) {
        for (let col = 0; col < BOARD[0].length; col++) {
            const CELL = BOARD[row][col];
            const x = row * CELL_SIZE + GAP;
            const y = col * CELL_SIZE + GAP;
            const SIZE = CELL_SIZE - GAP;

            if (CELL.isMine) {
                r.DrawRectangle(x, y, SIZE, SIZE, r.RED);
            }
        }
    }
};

const revealCells = (CI, BOARD) => {
    const CELL = BOARD[CI.x][CI.y];
    const ROWS = BOARD.length;
    const COLS = BOARD[0].length;

    if (CELL.isRevealed) return;

    CELL.isRevealed = true;

    if (CELL.value !== 0) return;

    const neighbors = getNeighbors(CI, ROWS, COLS);

    for (const neighbor of neighbors) {
        revealCells(neighbor, BOARD);
    }

    return;
};

const update = (world) => {
    const { BOARD, CELL_SIZE, GAME_STATE } = world;
    const ROWS = BOARD.length;
    const COLS = BOARD[0].length;

    if (GAME_STATE.isOver) {
        return;
    }

    if (!r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) return;

    const cellNumber = getCellNumber(CELL_SIZE, ROWS, COLS);

    if (cellNumber === null) return;

    const CELL = BOARD[cellNumber.x - 1][cellNumber.y - 1];
    const C_INDEX = { x: cellNumber.x - 1, y: cellNumber.y - 1 };

    if (CELL.isMine) {
        GAME_STATE.isOver = true;
        return;
    }

    revealCells(C_INDEX, BOARD);
};

const draw = (world) => {
    const { BOARD, CELL_SIZE, GAME_STATE } = world;

    r.BeginDrawing();
    r.ClearBackground(r.WHITE);

    drawBoard(BOARD, CELL_SIZE);

    if (GAME_STATE.isOver) {
        revealMines(BOARD, CELL_SIZE);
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
