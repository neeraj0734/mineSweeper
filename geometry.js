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

module.exports = {
    getNeighbors,
};
