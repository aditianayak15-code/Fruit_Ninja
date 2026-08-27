const game = document.getElementById("game");

const canvas =
    document.getElementById("slashCanvas");

const ctx =
    canvas.getContext("2d");

const scoreElement =
    document.getElementById("score");

const timerElement =
    document.getElementById("timer");

const livesElement =
    document.getElementById("lives");

const comboElement =
    document.getElementById("combo");

const comboNumber =
    document.getElementById("comboNumber");

const startScreen =
    document.getElementById("startScreen");

const gameOverScreen =
    document.getElementById("gameOverScreen");

const finalScore =
    document.getElementById("finalScore");

const highScoreElement =
    document.getElementById("highScore");

const startButton =
    document.getElementById("startButton");

const restartButton =
    document.getElementById("restartButton");


/* GAME VARIABLES */

let score = 0;

let lives = 3;

let timeLeft = 60;

let combo = 0;

let gameRunning = false;

let fruits = [];

let slashPoints = [];

let spawnInterval;

let timerInterval;

let animationFrame;

let highScore =
    Number(
        localStorage.getItem(
            "fruitHighScore"
        )
    ) || 0;


/* FRUITS */

const fruitTypes = [

    "🍎",
    "🍊",
    "🍉",
    "🍓",
    "🍌",
    "🍍",
    "🥝",
    "🍇",
    "🥭",
    "🍑"

];


/* DISPLAY HIGH SCORE */

highScoreElement.innerText =
    "High Score: " + highScore;


/* CANVAS SIZE */

function resizeCanvas() {

    canvas.width =
        window.innerWidth;

    canvas.height =
        window.innerHeight;

}

window.addEventListener(
    "resize",
    resizeCanvas
);

resizeCanvas();


/* START BUTTON */

startButton.addEventListener(
    "click",
    startGame
);

restartButton.addEventListener(
    "click",
    startGame
);


/* START GAME */

function startGame() {

    score = 0;

    lives = 3;

    timeLeft = 60;

    combo = 0;

    scoreElement.innerText =
        score;

    livesElement.innerText =
        lives;

    timerElement.innerText =
        timeLeft;

    comboElement.style.display =
        "none";

    startScreen.style.display =
        "none";

    gameOverScreen.style.display =
        "none";

    removeAllObjects();

    gameRunning = true;

    spawnInterval =
        setInterval(
            spawnObject,
            700
        );

    timerInterval =
        setInterval(
            updateTimer,
            1000
        );

    animationFrame =
        requestAnimationFrame(
            gameLoop
        );
}


/* TIMER */

function updateTimer() {

    if (!gameRunning)
        return;

    timeLeft--;

    timerElement.innerText =
        timeLeft;

    if (timeLeft <= 0) {

        endGame();

    }
}


/* SPAWN OBJECT */

function spawnObject() {

    if (!gameRunning)
        return;

    const object =
        document.createElement("div");

    const isBomb =
        Math.random() < 0.13;

    object.className =
        isBomb
            ? "bomb"
            : "fruit";

    object.innerText =
        isBomb
            ? "💣"
            : fruitTypes[
                Math.floor(
                    Math.random() *
                    fruitTypes.length
                )
            ];

    const size =
        window.innerWidth < 600
            ? 60
            : 75;

    const x =
        Math.random() *
        (window.innerWidth - size);

    const y =
        window.innerHeight + size;

    object.style.left =
        x + "px";

    object.style.top =
        y + "px";

    game.appendChild(object);


    const speed =
        7 + Math.random() * 5;

    const horizontalSpeed =
        (Math.random() - 0.5) * 5;


    fruits.push({

        element: object,

        x: x,

        y: y,

        vx: horizontalSpeed,

        vy: -speed,

        gravity: 0.17,

        rotation:
            Math.random() * 360,

        rotationSpeed:
            (Math.random() - 0.5) * 10,

        isBomb: isBomb,

        sliced: false

    });

}


/* GAME LOOP */

function gameLoop() {

    if (!gameRunning)
        return;


    for (
        let i = fruits.length - 1;
        i >= 0;
        i--
    ) {

        const fruit =
            fruits[i];


        fruit.vy +=
            fruit.gravity;

        fruit.x +=
            fruit.vx;

        fruit.y +=
            fruit.vy;

        fruit.rotation +=
            fruit.rotationSpeed;


        fruit.element.style.left =
            fruit.x + "px";

        fruit.element.style.top =
            fruit.y + "px";


        fruit.element.style.transform =
            `rotate(${fruit.rotation}deg)`;


        /* OFF SCREEN */

        if (
            fruit.y >
            window.innerHeight + 100
        ) {

            if (
                !fruit.isBomb &&
                !fruit.sliced
            ) {

                loseLife();

            }

            fruit.element.remove();

            fruits.splice(i, 1);

        }

    }


    drawSlash();


    animationFrame =
        requestAnimationFrame(
            gameLoop
        );

}


/* LOSE LIFE */

function loseLife() {

    if (!gameRunning)
        return;

    lives--;

    livesElement.innerText =
        lives;

    combo = 0;

    comboElement.style.display =
        "none";


    if (lives <= 0) {

        endGame();

    }

}


/* POINTER DOWN */

game.addEventListener(
    "pointerdown",
    function(event) {

        if (!gameRunning)
            return;

        slashPoints = [];

        slashPoints.push({

            x: event.clientX,

            y: event.clientY,

            time: Date.now()

        });

    }
);


/* POINTER MOVE */

game.addEventListener(
    "pointermove",
    function(event) {

        if (!gameRunning)
            return;

        slashPoints.push({

            x: event.clientX,

            y: event.clientY,

            time: Date.now()

        });


        checkSlice(
            event.clientX,
            event.clientY
        );

    }
);


/* CHECK SLICE */

function checkSlice(
    mouseX,
    mouseY
) {

    for (
        let i = fruits.length - 1;
        i >= 0;
        i--
    ) {

        const fruit =
            fruits[i];

        if (fruit.sliced)
            continue;


        const size =
            window.innerWidth < 600
                ? 60
                : 75;


        const centerX =
            fruit.x + size / 2;

        const centerY =
            fruit.y + size / 2;


        const distance =
            Math.sqrt(

                Math.pow(
                    mouseX - centerX,
                    2
                )

                +

                Math.pow(
                    mouseY - centerY,
                    2
                )

            );


        if (
            distance <
            size * 0.65
        ) {

            sliceFruit(
                fruit,
                i
            );

        }

    }

}


/* SLICE FRUIT */

function sliceFruit(
    fruit,
    index
) {

    fruit.sliced = true;


    /* BOMB */

    if (fruit.isBomb) {

        bombExplosion(
            fruit.x + 35,
            fruit.y + 35
        );

        fruit.element.remove();

        fruits.splice(
            index,
            1
        );

        endGame();

        return;

    }


    /* COMBO */

    combo++;


    if (combo >= 2) {

        comboElement.style.display =
            "block";

        comboNumber.innerText =
            combo;

    }


    const points =
        combo >= 2
            ? 10 * combo
            : 10;


    score += points;

    scoreElement.innerText =
        score;


    showPopup(
        "+" + points,
        fruit.x,
        fruit.y
    );


    createParticles(
        fruit.x + 35,
        fruit.y + 35
    );


    createFruitHalves(fruit);


    fruit.element.remove();

    fruits.splice(
        index,
        1
    );

}


/* FRUIT HALVES */

function createFruitHalves(fruit) {

    const half1 =
        document.createElement("div");

    const half2 =
        document.createElement("div");


    half1.innerText =
        fruit.element.innerText;

    half2.innerText =
        fruit.element.innerText;


    half1.className =
        "fruit";

    half2.className =
        "fruit";


    half1.style.left =
        fruit.x + "px";

    half1.style.top =
        fruit.y + "px";

    half2.style.left =
        fruit.x + "px";

    half2.style.top =
        fruit.y + "px";


    half1.style.width =
        "38px";

    half1.style.height =
        "38px";

    half2.style.width =
        "38px";

    half2.style.height =
        "38px";


    half1.style.fontSize =
        "30px";

    half2.style.fontSize =
        "30px";


    game.appendChild(half1);

    game.appendChild(half2);


    let x1 = fruit.x;

    let y1 = fruit.y;

    let x2 = fruit.x;

    let y2 = fruit.y;


    let velocity1 = -5;

    let velocity2 = -5;


    let frame = 0;


    function animateHalves() {

        frame++;


        velocity1 += 0.25;

        velocity2 += 0.25;


        x1 -= 3;

        x2 += 3;


        y1 += velocity1;

        y2 += velocity2;


        half1.style.left =
            x1 + "px";

        half1.style.top =
            y1 + "px";


        half2.style.left =
            x2 + "px";

        half2.style.top =
            y2 + "px";


        half1.style.transform =
            `rotate(${frame * -10}deg)`;

        half2.style.transform =
            `rotate(${frame * 10}deg)`;


        if (frame < 30) {

            requestAnimationFrame(
                animateHalves
            );

        } else {

            half1.remove();

            half2.remove();

        }

    }


    animateHalves();

}


/* PARTICLES */

function createParticles(
    x,
    y
) {

    for (
        let i = 0;
        i < 12;
        i++
    ) {

        const particle =
            document.createElement("div");

        particle.className =
            "particle";


        particle.style.left =
            x + "px";

        particle.style.top =
            y + "px";


        const angle =
            Math.random() *
            Math.PI * 2;


        const distance =
            30 +
            Math.random() * 80;


        particle.style.setProperty(
            "--x",
            Math.cos(angle) *
            distance + "px"
        );


        particle.style.setProperty(
            "--y",
            Math.sin(angle) *
            distance + "px"
        );


        game.appendChild(
            particle
        );


        setTimeout(
            () => particle.remove(),
            700
        );

    }

}


/* BOMB EXPLOSION */

function bombExplosion(
    x,
    y
) {

    createParticles(x, y);


    for (
        let i = 0;
        i < 25;
        i++
    ) {

        const particle =
            document.createElement("div");


        particle.className =
            "particle";


        particle.style.width =
            "15px";

        particle.style.height =
            "15px";


        particle.style.background =
            "orange";


        particle.style.left =
            x + "px";

        particle.style.top =
            y + "px";


        const angle =
            Math.random() *
            Math.PI * 2;


        const distance =
            50 +
            Math.random() * 150;


        particle.style.setProperty(
            "--x",
            Math.cos(angle) *
            distance + "px"
        );


        particle.style.setProperty(
            "--y",
            Math.sin(angle) *
            distance + "px"
        );


        game.appendChild(
            particle
        );


        setTimeout(
            () => particle.remove(),
            700
        );

    }

}


/* SCORE POPUP */

function showPopup(
    text,
    x,
    y
) {

    const popup =
        document.createElement("div");


    popup.className =
        "popup";


    popup.innerText =
        text;


    popup.style.left =
        x + "px";

    popup.style.top =
        y + "px";


    game.appendChild(
        popup
    );


    setTimeout(
        () => popup.remove(),
        800
    );

}


/* SLASH TRAIL */

function drawSlash() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    const now =
        Date.now();


    slashPoints =
        slashPoints.filter(
            point =>
                now - point.time < 150
        );


    if (
        slashPoints.length < 2
    )
        return;


    ctx.beginPath();


    ctx.lineWidth = 5;

    ctx.lineCap =
        "round";

    ctx.lineJoin =
        "round";


    ctx.moveTo(
        slashPoints[0].x,
        slashPoints[0].y
    );


    for (
        let i = 1;
        i < slashPoints.length;
        i++
    ) {

        ctx.lineTo(
            slashPoints[i].x,
            slashPoints[i].y
        );

    }


    ctx.stroke();

}


/* END GAME */

function endGame() {

    if (!gameRunning)
        return;


    gameRunning = false;


    clearInterval(
        spawnInterval
    );

    clearInterval(
        timerInterval
    );


    cancelAnimationFrame(
        animationFrame
    );


    if (score > highScore) {

        highScore = score;

        localStorage.setItem(
            "fruitHighScore",
            highScore
        );

    }


    finalScore.innerText =
        "Your Score: " + score;


    highScoreElement.innerText =
        "High Score: " +
        highScore;


    gameOverScreen.style.display =
        "flex";

}


/* REMOVE OBJECTS */

function removeAllObjects() {

    fruits.forEach(
        fruit =>
            fruit.element.remove()
    );


    fruits = [];


    document
        .querySelectorAll(
            ".particle, .popup"
        )
        .forEach(
            element =>
                element.remove()
        );


    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );
let isSlicing = false;

game.addEventListener("pointerdown", (event) => {
    if (!gameRunning) return;

    isSlicing = true;

    slashPoints = [];

    slashPoints.push({
        x: event.clientX,
        y: event.clientY,
        time: Date.now()
    });

    game.setPointerCapture(event.pointerId);
});

game.addEventListener("pointermove", (event) => {
    if (!gameRunning || !isSlicing) return;

    slashPoints.push({
        x: event.clientX,
        y: event.clientY,
        time: Date.now()
    });

    checkSlice(
        event.clientX,
        event.clientY
    );
});

game.addEventListener("pointerup", (event) => {
    isSlicing = false;

    if (game.hasPointerCapture(event.pointerId)) {
        game.releasePointerCapture(event.pointerId);
    }
});

game.addEventListener("pointercancel", () => {
    isSlicing = false;
});
}