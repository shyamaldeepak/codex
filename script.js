const ROWS = 20;
const COLS = 20;
const CELL_SIZE = 25;

const canvas = document.getElementById('gridCanvas');
const ctx = canvas.getContext('2d');

let grid = Array(ROWS).fill().map(() => Array(COLS).fill(0)); // 0: empty, 1: wall, 2: start, 3: goal, 4: path
let start = null;
let goal = null;
let mode = 'wall'; // 'start', 'goal', 'wall'

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
            let color = 'white';
            if (grid[i][j] === 1) color = 'black'; // wall
            else if (grid[i][j] === 2) color = 'green'; // start
            else if (grid[i][j] === 3) color = 'red'; // goal
            else if (grid[i][j] === 4) color = 'blue'; // path
            ctx.fillStyle = color;
            ctx.fillRect(j * CELL_SIZE, i * CELL_SIZE, CELL_SIZE, CELL_SIZE);
            ctx.strokeStyle = '#ccc';
            ctx.strokeRect(j * CELL_SIZE, i * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        }
    }
}

canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const col = Math.floor(x / CELL_SIZE);
    const row = Math.floor(y / CELL_SIZE);
    if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
        if (mode === 'start') {
            if (start) grid[start[0]][start[1]] = 0;
            start = [row, col];
            grid[row][col] = 2;
        } else if (mode === 'goal') {
            if (goal) grid[goal[0]][goal[1]] = 0;
            goal = [row, col];
            grid[row][col] = 3;
        } else if (mode === 'wall') {
            grid[row][col] = grid[row][col] === 1 ? 0 : 1;
        }
        draw();
    }
});

document.getElementById('startBtn').addEventListener('click', () => mode = 'start');
document.getElementById('goalBtn').addEventListener('click', () => mode = 'goal');
document.getElementById('wallBtn').addEventListener('click', () => mode = 'wall');
document.getElementById('clearBtn').addEventListener('click', () => {
    grid = Array(ROWS).fill().map(() => Array(COLS).fill(0));
    start = null;
    goal = null;
    draw();
});
document.getElementById('runBtn').addEventListener('click', () => {
    if (!start || !goal) {
        alert('Please set start and goal points.');
        return;
    }
    runAStar();
});

function heuristic(a, b) {
    return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); // Manhattan distance
}

function runAStar() {
    let openList = [];
    let closedList = new Set();
    let cameFrom = {};
    let gScore = Array(ROWS).fill().map(() => Array(COLS).fill(Infinity));
    let fScore = Array(ROWS).fill().map(() => Array(COLS).fill(Infinity));

    gScore[start[0]][start[1]] = 0;
    fScore[start[0]][start[1]] = heuristic(start, goal);
    openList.push(start);

    while (openList.length > 0) {
        // Find the node with the lowest f score
        let current = openList.reduce((min, p) => fScore[p[0]][p[1]] < fScore[min[0]][min[1]] ? p : min);

        if (current[0] === goal[0] && current[1] === goal[1]) {
            // Reconstruct path
            let path = [];
            let temp = current;
            while (temp) {
                path.push(temp);
                temp = cameFrom[temp];
            }
            path.reverse();
            for (let p of path) {
                if (!(p[0] === start[0] && p[1] === start[1]) && !(p[0] === goal[0] && p[1] === goal[1])) {
                    grid[p[0]][p[1]] = 4;
                }
            }
            draw();
            return;
        }

        openList = openList.filter(p => !(p[0] === current[0] && p[1] === current[1]));
        closedList.add(`${current[0]},${current[1]}`);

        let neighbors = getNeighbors(current);
        for (let neighbor of neighbors) {
            if (closedList.has(`${neighbor[0]},${neighbor[1]}`)) continue;
            let tentativeG = gScore[current[0]][current[1]] + 1; // Cost is 1 for each step
            if (tentativeG < gScore[neighbor[0]][neighbor[1]]) {
                cameFrom[neighbor] = current;
                gScore[neighbor[0]][neighbor[1]] = tentativeG;
                fScore[neighbor[0]][neighbor[1]] = tentativeG + heuristic(neighbor, goal);
                if (!openList.some(p => p[0] === neighbor[0] && p[1] === neighbor[1])) {
                    openList.push(neighbor);
                }
            }
        }
    }
    alert('No path found!');
}

function getNeighbors([r, c]) {
    let neighbors = [];
    if (r > 0 && grid[r - 1][c] !== 1) neighbors.push([r - 1, c]);
    if (r < ROWS - 1 && grid[r + 1][c] !== 1) neighbors.push([r + 1, c]);
    if (c > 0 && grid[r][c - 1] !== 1) neighbors.push([r, c - 1]);
    if (c < COLS - 1 && grid[r][c + 1] !== 1) neighbors.push([r, c + 1]);
    return neighbors;
}

// Initial draw
draw();