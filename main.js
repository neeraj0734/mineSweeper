const r = require("raylib");
const b = require("./board");
const m = require("./mine");

const twoDMap = (GRID, mapper) => {
    const ROWS = GRID.length;
    const COLS = GRID[0].length;

    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            const C_INDX = { x: row, y: col };

            mapper(GRID, C_INDX);
        }
    }
};

const setup = () => {
    const WINDOW = { WIDTH: 600, HEIGHT: 600, TITLE: "MINE-SWEEPER", FPS: 60 };
    const ROWS = 10;
    const COLS = 10;
    const MINE_COUNT = 20;
    const CELL_SIZE = 50;
    const GAME = {
        STATES: { WIN: 1, LOSE: 2, PLAYING: 3 },
        current: 3,
    };

    const BOARD = b.createBoard(ROWS, COLS);

    BOARD.MINE_COUNT = MINE_COUNT;
    BOARD.TOTAL_CELLS = ROWS * COLS;
    BOARD.revealedCellCount = 0;
    BOARD.remainingCells = BOARD.TOTAL_CELLS - MINE_COUNT;

    m.layMines(BOARD);

    twoDMap(BOARD.GRID, m.countMines);

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(WINDOW.WIDTH, WINDOW.HEIGHT, WINDOW.TITLE);
    r.SetTargetFPS(WINDOW.FPS);

    const texture = r.LoadTexture("./mine.png");

    return { WINDOW, BOARD, CELL_SIZE, GAME, texture };
};

const restartGame = (BOARD, GAME) => {
    twoDMap(BOARD.GRID, b.resetBoard);
    m.layMines(BOARD);
    twoDMap(BOARD.GRID, m.countMines);

    GAME.current = GAME.STATES.PLAYING;
    BOARD.revealedCellCount = 0;
};

const displayGameOver = () => {
    r.DrawText("GAME OVER", 80, 150, 60, r.ORANGE);
    r.DrawText("Press R to Restart", 140, 230, 30, r.LIME);
};

const displayGameWon = () => {
    r.DrawText("YOU WON !!!", 120, 250, 60, r.ORANGE);
    r.DrawText("Press R to Restart", 140, 300, 30, r.LIME);
};

const update = (world) => {
    const { BOARD, CELL_SIZE, GAME } = world;
    const { MINE_COUNT, revealedCellCount, TOTAL_CELLS } = BOARD;

    if (TOTAL_CELLS === MINE_COUNT + revealedCellCount) {
        GAME.current = GAME.STATES.WIN;
    }

    if (r.IsKeyPressed(r.KEY_R) && GAME.current === GAME.STATES.LOSE)
        restartGame(BOARD, GAME);

    if (GAME.current === GAME.STATES.LOSE) {
        twoDMap(BOARD.GRID, m.revealMine);
        return;
    }

    if (r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) {
        const cellNumber = b.getCellNumber(CELL_SIZE);
        const { cell, currIndex } = b.handleCellClick(BOARD, cellNumber);

        if (!cell || !currIndex) return;

        if (cell.isMine) {
            GAME.current = GAME.STATES.LOSE;
            return;
        }

        b.revealCells(BOARD, currIndex);
        b.updateSafeCellsCount(BOARD);
    }
};

const draw = (world) => {
    const {
        BOARD: { GRID, remainingCells },
        CELL_SIZE,
        GAME,
    } = world;

    const target = world.texture;

    r.BeginDrawing();
    r.ClearBackground(r.WHITE);

    b.drawBoard(GRID, CELL_SIZE, target);

    r.DrawText(
        `Rem :\n ${remainingCells}`,
        GRID.length * CELL_SIZE + 20,
        50,
        28,
        r.BLACK,
    );

    if (GAME.current === GAME.STATES.LOSE) {
        displayGameOver();
    }

    if (GAME.current === GAME.STATES.WIN) {
        displayGameWon();
    }

    r.EndDrawing();
};

const teardown = (world) => {
    r.UnloadTexture(world.texture);
    r.CloseWindow();
};

const loop = (world) => {
    while (!r.WindowShouldClose()) {
        update(world);
        draw(world);
    }

    teardown(world);
};

const main = () => {
    const world = setup();
    loop(world);
};

main();
