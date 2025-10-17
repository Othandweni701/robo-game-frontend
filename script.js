let playerName = "";
let expectingName = true;
let battery = 100;
let level = 1;
let score = 0;
let robotPos = { x: 2, y: 2 };
const gridSize = 5;

const consoleBox = document.getElementById("console");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const gameBoard = document.getElementById("game-board");
const batteryLevel = document.getElementById("battery-level");

function printToConsole(message) {
    consoleBox.innerHTML += `<div>> ${message}</div>`;
    consoleBox.scrollTop = consoleBox.scrollHeight;
}

function updateBatteryBar() {
    batteryLevel.style.width = `${battery}%`;
    batteryLevel.style.background = battery > 50 ? 'lime' : battery > 20 ? 'yellow' : 'red';
}

function createBoard() {
    gameBoard.innerHTML = "";
    for (let y = 0; y < gridSize; y++) {
        for (let x = 0; x < gridSize; x++) {
            const cell = document.createElement("div");
            cell.classList.add("cell");
            if (x === robotPos.x && y === robotPos.y) {
                cell.classList.add("robot");
            }
            gameBoard.appendChild(cell);
        }
    }
}

function saveGame() {
    const data = { playerName, battery, level, score, robotPos };
    localStorage.setItem("roboGameData", JSON.stringify(data));
}

function loadGame() {
    const data = JSON.parse(localStorage.getItem("roboGameData"));
    if (data) {
        playerName = data.playerName || "";
        battery = data.battery || 100;
        level = data.level || 1;
        score = data.score || 0;
        robotPos = data.robotPos || { x: 2, y: 2 };
        expectingName = !playerName;
        if (playerName) {
            printToConsole(`Welcome back, ${playerName}! Resuming your progress...`);
            printToConsole("Type 'help' to see your commands.");
            createBoard();
            updateBatteryBar();
        } else {
            printToConsole("Hello! I'm Robo. What's your name?");
        }
    } else {
        printToConsole("Hello! I'm Robo. What's your name?");
    }
}

function moveRobot(direction) {
    if (battery <= 0) {
        printToConsole("⚡ Battery empty! Use 'solve' or 'puzzle' to recharge.");
        return;
    }

    if (direction === "up" && robotPos.y > 0) robotPos.y--;
    if (direction === "down" && robotPos.y < gridSize - 1) robotPos.y++;
    if (direction === "left" && robotPos.x > 0) robotPos.x--;
    if (direction === "right" && robotPos.x < gridSize - 1) robotPos.x++;

    battery -= 10;
    updateBatteryBar();
    createBoard();
    printToConsole(`${playerName}, Robo moved ${direction}. Battery: ${battery}%`);
    saveGame();

    if (battery <= 0) {
        printToConsole("Robo has shut down! Try solving puzzles to recharge!");
    }
}

function nextLevel() {
    level++;
    printToConsole(`🎉 Level ${level} unlocked! Robo is getting smarter!`);
    score += 50;
    saveGame();
}

function solveMath() {
    let correct = 0;
    for (let i = 0; i < 5; i++) {
        let a = Math.floor(Math.random() * 10);
        let b = Math.floor(Math.random() * 10);
        const op = ["+", "-", "*", "/"][Math.floor(Math.random() * 4)];
        let question, answer;

        switch (op) {
            case "+":
                question = `${a} + ${b}`;
                answer = a + b;
                break;
            case "-":
                if (a < b) [a, b] = [b, a];
                question = `${a} - ${b}`;
                answer = a - b;
                break;
            case "*":
                question = `${a} * ${b}`;
                answer = a * b;
                break;
            case "/":
                const divisor = b === 0 ? 1 : b;
                question = `${a * divisor} / ${divisor}`;
                answer = a;
                break;
        }

        const userAns = prompt(`Solve: ${question}`);
        if (parseInt(userAns) === answer) correct++;
    }

    if (correct >= 3) {
        battery = Math.min(100, battery + 40);
        printToConsole(`✅ Correct answers: ${correct}. Battery recharged to ${battery}%.`);
        score += correct * 10;
        updateBatteryBar();
        if (score >= level * 100) nextLevel();
        saveGame();
    } else {
        printToConsole("❌ Not enough correct answers. Try again!");
    }
}

function puzzleChallenge() {
    const puzzles = [
        { question: "What has keys but can't open locks?", answer: "keyboard", hint: "You’re using it right now!" },
        { question: "What gets wetter the more it dries?", answer: "towel", hint: "You use it after a shower." },
        { question: "What has a face and two hands but no arms or legs?", answer: "clock", hint: "It tells time." },
        { question: "The more you take, the more you leave behind. What am I?", answer: "footsteps", hint: "Think walking." }
    ];

    const randomPuzzle = puzzles[Math.floor(Math.random() * puzzles.length)];
    const guess = prompt(`🧩 Puzzle: ${randomPuzzle.question}\n(Type 'hint' for a clue.)`).toLowerCase();

    if (guess === randomPuzzle.answer) {
        battery = Math.min(100, battery + 50);
        printToConsole("🎉 Correct! You solved the puzzle. Battery fully recharged!");
        score += 30;
        updateBatteryBar();
        if (score >= level * 100) nextLevel();
        saveGame();
    } else if (guess === "hint") {
        printToConsole(`💡 Hint: ${randomPuzzle.hint}`);
    } else {
        printToConsole("❌ Wrong answer. Try 'puzzle' again.");
    }
}

function handleCommand(cmd) {
    cmd = cmd.toLowerCase();

    switch (cmd) {
        case "move":
            printToConsole("Use the joystick or arrow keys to move Robo.");
            break;
        case "status":
            printToConsole(`Battery: ${battery}% | Level: ${level} | Score: ${score}`);
            break;
        case "solve":
            solveMath();
            break;
        case "puzzle":
            puzzleChallenge();
            break;
        case "help":
            printToConsole("Commands: move, status, solve, puzzle, help");
            break;
        case "reset":
            localStorage.removeItem("roboGameData");
            location.reload();
            break;
        default:
            printToConsole("Unknown command. Try 'help' for options.");
    }
}

sendBtn.addEventListener("click", () => {
    const input = userInput.value.trim();
    if (!input) return;

    printToConsole(input);
    userInput.value = "";

    if (expectingName) {
        playerName = input;
        expectingName = false;
        printToConsole(`Hello, ${playerName}! Robo is ready to follow your commands.`);
        printToConsole("Type 'help' to see what you can do.");
        createBoard();
        updateBatteryBar();
        saveGame();
    } else {
        handleCommand(input);
    }
});

window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "w"].includes(e.key)) moveRobot("up");
    if (["ArrowDown", "s"].includes(e.key)) moveRobot("down");
    if (["ArrowLeft", "a"].includes(e.key)) moveRobot("left");
    if (["ArrowRight", "d"].includes(e.key)) moveRobot("right");
});

createBoard();
updateBatteryBar();
loadGame();
