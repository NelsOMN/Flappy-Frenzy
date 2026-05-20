//board
let board;
let boardWidth = 360;
let boardHeight = 640;
let context;

//bird
let birdWidth = 34;
let birdHeight = 24;
let birdX = boardWidth/8;
let birdY = boardHeight/2;
let birdImg;

let bird = {
    x : birdX,
    y : birdY,
    width : birdWidth,
    height : birdHeight
}

//pipes
let pipeArray = [];
let pipeWidth = 64;
let pipeHeight = 512;
let pipeX = boardWidth;
let pipeY = 0;

let topPipeImg;
let bottomPipeImg;

//physics
let velocityX = -2;
let velocityY = 0;
let gravity = 0.4;

let gameOver = false;
let gameStarted = false; // 👈 NEW
let score = 0;

window.onload = function() {
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d");

    birdImg = new Image();
    birdImg.src = "./flappybird.png";
    birdImg.onload = function() {
        context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);
    }

    topPipeImg = new Image();
    topPipeImg.src = "./toppipe.png";

    bottomPipeImg = new Image();
    bottomPipeImg.src = "./bottompipe.png";

    drawStartScreen(); // 👈 Show start screen first
    document.addEventListener("keydown", moveBird);
}

// 👇 NEW: Draw Start Screen
function drawStartScreen() {
    context.clearRect(0, 0, board.width, board.height);

    // Draw bird on start screen
    context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);

    // Title Text
    context.font = "bold 40px '04b_19'";
    context.fillStyle = "black";
    context.fillText("FLAPPY", 90 + 3, 200 + 3);
    context.fillStyle = "white";
    context.fillText("FLAPPY", 90, 200);

    context.font = "bold 40px '04b_19'";
    context.fillStyle = "black";
    context.fillText("FRENZY", 115 + 3, 250 + 3);
    context.fillStyle = "white";
    context.fillText("FRENZY", 115, 250);

    // Start Button Box
    context.fillStyle = "green";
    context.fillRect(110, 300, 140, 50); // green button

    context.strokeStyle = "black";
    context.lineWidth = 3;
    context.strokeRect(110, 300, 140, 50); // button border

    // Start Button Text
    context.font = "bold 25px '04b_19'";
    context.fillStyle = "black";
    context.fillText("START", 123 + 3, 335 + 3);
    context.fillStyle = "white";
    context.fillText("START", 123, 335);

    // Click listener for button
    board.addEventListener("click", handleStartClick);
}

// 👇 NEW: Handle Start Button Click
function handleStartClick(e) {
    let rect = board.getBoundingClientRect();
    let clickX = e.clientX - rect.left;
    let clickY = e.clientY - rect.top;

    // Check if click is inside button (x: 110-250, y: 300-350)
    if (clickX >= 110 && clickX <= 250 && clickY >= 300 && clickY <= 350) {
        gameStarted = true;
        board.removeEventListener("click", handleStartClick); // remove after click
        setInterval(placePipes, 1500);
        requestAnimationFrame(update);
    }
}

function update() {
    requestAnimationFrame(update);
    if (gameOver) {
        return;
    }
    context.clearRect(0, 0, board.width, board.height);

    //bird
    velocityY += gravity;
    bird.y = Math.max(bird.y + velocityY, 0);
    context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);

    if (bird.y > board.height) {
        gameOver = true;
    }

    //pipes
    for (let i = 0; i < pipeArray.length; i++) {
        let pipe = pipeArray[i];
        pipe.x += velocityX;
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

        if (!pipe.passed && bird.x > pipe.x + pipe.width) {
            score += 0.5;
            pipe.passed = true;
        }

        if (detectCollision(bird, pipe)) {
            gameOver = true;
        }
    }

    //clear pipes
    while (pipeArray.length > 0 && pipeArray[0].x < -pipeWidth) {
        pipeArray.shift();
    }

    // Score Text ✅ CLEANED UP (no duplicates)
    context.font = "bold 60px '04b_19'";
    context.fillStyle = "black";
    context.fillText(score, 170 + 3, 75 + 3);  // shadow
    context.fillStyle = "white";
    context.fillText(score, 170, 75);           // main text

    // Game Over Text
    if (gameOver) {
        context.font = "bold 30px '04b_19'";
        context.fillStyle = "black";
        context.fillText("GAME OVER", 90 + 3, 300 + 3);
        context.fillStyle = "white";
        context.fillText("GAME OVER", 90, 300);
    }
}

function placePipes() {
    if (gameOver) { 
        return;
    }

    let randomPipeY = pipeY - pipeHeight/4 - Math.random()*(pipeHeight/2);
    let openingSpace = board.height/4;

    let topPipe = {
        img : topPipeImg,
        x : pipeX,
        y : randomPipeY,
        width : pipeWidth,
        height : pipeHeight,
        passed : false
    }
    pipeArray.push(topPipe);

    let bottomPipe = {
        img : bottomPipeImg,
        x : pipeX,
        y : randomPipeY + pipeHeight + openingSpace,
        width : pipeWidth,
        height : pipeHeight,
        passed : false
    }
    pipeArray.push(bottomPipe);
}

function moveBird(e) {
    if (e.code == "Space" || e.code == "ArrowUp" || e.code == "KeyX") {
        if (!gameStarted) return; // 👈 Can't jump before game starts

        velocityY = -6;

        if (gameOver) {
            bird.y = birdY;
            pipeArray = [];
            score = 0;
            gameOver = false;
        }
    }
}

function detectCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}