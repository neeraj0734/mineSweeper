const r = require("raylib");

const createBoard = (ROWS, COLS) => {
    return Array.from({ length: COLS }, () =>
        Array.from({ length: ROWS }, () => {
            return { value: 0, isRevealed: false, isMine: false };
        }),
    );
};

const setup = () => {
    const WINDOW = { WIDTH: 500, HEIGHT: 500, TITLE: "MINE-SWEEPER", FPS: 60 };
    const ROWS = 4;
    const COLS = 4;
    const CELL_WIDTH = WINDOW.WIDTH / COLS;
    const CELL_HEIGHT = WINDOW.HEIGHT / ROWS;
  

    let BOARD = createBoard(ROWS, COLS);
    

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
