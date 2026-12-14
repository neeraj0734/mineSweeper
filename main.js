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
    const left = { x: current.x - 1 < 0 ? 0 : current.x - 1, y: current.y };
    const right = {
        x: current.x + 1 > ROWS - 1 ? ROWS - 1 : current.x + 1,
        y: current.y,
    };

    const top = { x: current.x, y: current.y - 1 < 0 ? 0 : current.y - 1 };
    const bottom = {
        x: current.x,
        y: current.y + 1 > COLS - 1 ? COLS - 1 : current.y + 1,
    };

    const topLeft = {
        x: current.x - 1 < 0 ? 0 : current.x - 1,
        y: current.y - 1 < 0 ? 0 : current.y - 1,
    };

    const topRight = {
        x: current.x + 1 > ROWS - 1 ? ROWS - 1 : current.x + 1,
        y: current.y - 1 < 0 ? 0 : current.y - 1,
    };

    const bottomLeft = {
        x: current.x - 1 < 0 ? 0 : current.x - 1,
        y: current.y + 1 > COLS - 1 ? COLS - 1 : current.y + 1,
    };

    const bottomRight = {
        x: current.x + 1 > ROWS - 1 ? ROWS - 1 : current.x + 1,
        y: current.y + 1 > COLS - 1 ? COLS - 1 : current.y + 1,
    };

    return {
        left,
        right,
        top,
        bottom,
        topLeft,
        topRight,
        bottomLeft,
        bottomRight,
    };
};

const setup = () => {
    const WINDOW = { WIDTH: 500, HEIGHT: 500, TITLE: "MINE-SWEEPER", FPS: 60 };
    const ROWS = 4;
    const COLS = 4;
    const MINE_COUNT = 5;
    const CELL_WIDTH = WINDOW.WIDTH / COLS;
    const CELL_HEIGHT = WINDOW.HEIGHT / ROWS;

    let BOARD = createBoard(ROWS, COLS);
    BOARD = layMines(BOARD, MINE_COUNT);

    console.log(BOARD);

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(WINDOW.WIDTH, WINDOW.HEIGHT, WINDOW.TITLE);
    r.SetTargetFPS(WINDOW.FPS);

    return { WINDOW };
};

const update = () => {};

const draw = (world) => {
    r.BeginDrawing();
    r.ClearBackground(r.WHITE);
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
