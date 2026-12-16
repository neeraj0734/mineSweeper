const r = require("raylib");
const b = require("./board");
const m = require("./mine");

const twoDMap = (grid, mapper) => {
    const ROWS = grid.length;
    const COLS = grid[0].length;

    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            const C_INDX = { x: row, y: col };

            mapper(grid, C_INDX);
        }
    }
};

const setup = () => {
    const window = { WIDTH: 600, HEIGHT: 600, TITLE: "MINE-SWEEPER", FPS: 60 };
    const ROWS = 10;
    const COLS = 10;
    const MINE_COUNT = 20;
    const CELL_SIZE = 50;
    const game = {
        STATES: { WIN: 1, LOSE: 2, PLAYING: 3 },
        state: 3,
    };

    const board = b.createBoard(ROWS, COLS);

    board.MINE_COUNT = MINE_COUNT;
    board.TOTAL_CELLS = ROWS * COLS;
    board.revealedCellCount = 0;
    board.remainingCells = board.TOTAL_CELLS - MINE_COUNT;

    m.layMines(board);

    twoDMap(board.grid, m.countMines);

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(window.WIDTH, window.HEIGHT, window.TITLE);
    r.SetTargetFPS(window.FPS);

    const texture = r.LoadTexture("./mine.png");

    return { window, board, CELL_SIZE, game, texture };
};

const restartGame = (board, game) => {
    twoDMap(board.grid, b.resetBoard);
    m.layMines(board);
    twoDMap(board.grid, m.countMines);

    game.state = game.STATES.PLAYING;
    board.revealedCellCount = 0;
    b.updateSafeCellsCount(board);
};

const handleMouseClick = (board, CELL_SIZE, game) => {
    const { grid } = board;
    const ROWS = grid.length;
    const COLS = grid[0].length;
    const { LOSE } = game.STATES;

    const cellNumber = b.getCellNumber(CELL_SIZE);

    if (!b.isValidClick(cellNumber, ROWS, COLS)) return;

    const cell = grid[cellNumber.x][cellNumber.y];

    if (!cell) return;

    if (cell.isMine) {
        game.state = LOSE;
        return;
    }

    b.revealCells(board, cellNumber);
    b.updateSafeCellsCount(board);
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
    const { board, CELL_SIZE, game } = world;
    const { MINE_COUNT, revealedCellCount, TOTAL_CELLS } = board;
    const { WIN, LOSE } = game.STATES;

    if (TOTAL_CELLS === MINE_COUNT + revealedCellCount) {
        game.state = WIN;
    }

    if (r.IsKeyPressed(r.KEY_R) && game.state === LOSE)
        restartGame(board, game);

    if (game.state === LOSE) {
        twoDMap(board.grid, m.revealMine);
        return;
    }

    if (r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) {
        handleMouseClick(board, CELL_SIZE, game);
    }
};

const draw = (world) => {
    const {
        board: { grid, remainingCells },
        CELL_SIZE,
        game,
    } = world;

    const target = world.texture;

    r.BeginDrawing();
    r.ClearBackground(r.WHITE);

    b.drawBoard(grid, CELL_SIZE, target);

    r.DrawText(
        `Rem :\n ${remainingCells}`,
        grid.length * CELL_SIZE + 20,
        50,
        28,
        r.BLACK,
    );

    if (game.state === game.STATES.LOSE) {
        displayGameOver();
    }

    if (game.state === game.STATES.WIN) {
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
