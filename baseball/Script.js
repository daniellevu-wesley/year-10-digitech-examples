// ============================================================
// BASEBALL HITTING GAME
// ============================================================

// ------------------------------------------------------------
// CANVAS
// ------------------------------------------------------------

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const restartButton = document.getElementById("restartButton");

const W = canvas.width;
const H = canvas.height;


// ------------------------------------------------------------
// BACKGROUND
// ------------------------------------------------------------

const stadium = new Image();
stadium.src = "Stadium.png";

let backgroundLoaded = false;

stadium.onload = () => {
    backgroundLoaded = true;
};


// ------------------------------------------------------------
// GAME STATE
// ------------------------------------------------------------

let runs = 0;
let outs = 0;

let balls = 0;
let strikes = 0;

let totalPitches = 0;

let runners = {
    first: false,
    second: false,
    third: false
};

let gameOver = false;


// ------------------------------------------------------------
// PITCH STATE
// ------------------------------------------------------------

let pitchState = "waiting";

// waiting
// winding
// pitching
// result
// gameover

let pitchTimer = 0;

let pitchDuration = 1100;

let pitchStartX = 500;
let pitchStartY = 278;

let pitchX = 500;
let pitchY = 278;

let pitchEndX = 500;
let pitchEndY = 405;

let pitchStartTime = 0;

let pitchSpeed = 1100;

let pitchType = "Fastball";

let pitchWillBeStrike = true;


// ------------------------------------------------------------
// BALL
// ------------------------------------------------------------

let ballVisible = false;
let ballSize = 6;

let ballTrail = [];

let hitBall = false;

let hitResult = "";

let resultTimer = 0;

let resultDuration = 1900;


// ------------------------------------------------------------
// HIT FLIGHT
// ------------------------------------------------------------

let flightActive = false;

let flightTimer = 0;
let flightDuration = 1800;

let flightStartX = 500;
let flightStartY = 405;

let flightEndX = 500;
let flightEndY = 200;

let flightHeight = 0;

let hitType = "";


// ------------------------------------------------------------
// BAT
// ------------------------------------------------------------

let batX = 500;
let batY = 395;

let batWidth = 150;
let batHeight = 15;

let batAngle = -0.05;

let swinging = false;
let swingTimer = 0;
let swingDuration = 180;

let mouseX = batX;
let mouseY = batY;


// ------------------------------------------------------------
// STRIKE ZONE
// ------------------------------------------------------------

// This is intentionally wider/taller than the first version.

const strikeZone = {
    left: 385,
    right: 615,
    top: 330,
    bottom: 465
};


// ------------------------------------------------------------
// PITCH TYPES
// ------------------------------------------------------------

const pitchTypes = [
    {
        name: "Fastball",
        speed: 700
    },
    {
        name: "Slider",
        speed: 1100
    },
    {
        name: "Curveball",
        speed: 1250
    },
    {
        name: "Changeup",
        speed: 1150
    }
];


// ------------------------------------------------------------
// INPUT
// ------------------------------------------------------------

const keys = {};

document.addEventListener("keydown", (e) => {

    keys[e.key.toLowerCase()] = true;

    if (
        e.code === "Space" ||
        e.key === " " ||
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight"
    ) {
        e.preventDefault();
    }

    if (e.code === "Space") {
        swing();
    }
});


document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});


canvas.addEventListener("mousemove", (e) => {

    const rect = canvas.getBoundingClientRect();

    const scaleX = W / rect.width;
    const scaleY = H / rect.height;

    mouseX = (e.clientX - rect.left) * scaleX;
    mouseY = (e.clientY - rect.top) * scaleY;

    // Mouse controls bat.
    batX = clamp(
        mouseX,
        strikeZone.left - 70,
        strikeZone.right + 70
    );

    batY = clamp(
        mouseY,
        strikeZone.top - 30,
        strikeZone.bottom + 30
    );
});


canvas.addEventListener("click", () => {
    swing();
});


// ------------------------------------------------------------
// RESTART
// ------------------------------------------------------------

restartButton.addEventListener("click", () => {
    restartGame();
});


// ------------------------------------------------------------
// UTILITY
// ------------------------------------------------------------

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}


function random(min, max) {
    return Math.random() * (max - min) + min;
}


// ------------------------------------------------------------
// START GAME
// ------------------------------------------------------------

function restartGame() {

    runs = 0;
    outs = 0;

    balls = 0;
    strikes = 0;

    totalPitches = 0;

    runners = {
        first: false,
        second: false,
        third: false
    };

    gameOver = false;

    hitResult = "";

    flightActive = false;
    ballVisible = false;

    restartButton.style.display = "none";

    startPitch();

}


// ------------------------------------------------------------
// START PITCH
// ------------------------------------------------------------

function startPitch() {

    if (gameOver) return;

    pitchState = "winding";

    pitchTimer = 0;

    ballVisible = false;

    hitBall = false;

    flightActive = false;

    swinging = false;

    hitResult = "";

    // Random pitch
    const selectedPitch =
        pitchTypes[Math.floor(Math.random() * pitchTypes.length)];

    pitchType = selectedPitch.name;
    pitchSpeed = selectedPitch.speed;

    // Decide if this pitch is inside the strike zone.
    pitchWillBeStrike = Math.random() < 0.64;

    let targetX;
    let targetY;

    if (pitchWillBeStrike) {

        // Strike locations
        targetX = random(
            strikeZone.left + 15,
            strikeZone.right - 15
        );

        targetY = random(
            strikeZone.top + 15,
            strikeZone.bottom - 15
        );

    } else {

        // Ball locations.
        // Sometimes just outside.
        const side = Math.floor(Math.random() * 4);

        if (side === 0) {
            targetX = random(330, strikeZone.left - 10);
            targetY = random(
                strikeZone.top,
                strikeZone.bottom
            );
        }

        else if (side === 1) {
            targetX = random(
                strikeZone.right + 10,
                670
            );

            targetY = random(
                strikeZone.top,
                strikeZone.bottom
            );
        }

        else if (side === 2) {
            targetX = random(
                strikeZone.left,
                strikeZone.right
            );

            targetY = random(
                strikeZone.top - 45,
                strikeZone.top - 5
            );
        }

        else {
            targetX = random(
                strikeZone.left,
                strikeZone.right
            );

            targetY = random(
                strikeZone.bottom + 5,
                strikeZone.bottom + 45
            );
        }
    }

    pitchEndX = targetX;
    pitchEndY = targetY;

    pitchStartX = 500;
    pitchStartY = 275;

    pitchX = pitchStartX;
    pitchY = pitchStartY;

    pitchStartTime = performance.now();
}


// ------------------------------------------------------------
// SWING
// ------------------------------------------------------------

function swing() {

    if (gameOver) return;

    if (pitchState !== "pitching") return;

    if (swinging) return;

    swinging = true;

    swingTimer = 0;

    // Check contact immediately.
    checkSwingContact();
}


// ------------------------------------------------------------
// CHECK SWING CONTACT
// ------------------------------------------------------------

function checkSwingContact() {

    const dx = Math.abs(batX - pitchX);
    const dy = Math.abs(batY - pitchY);

    // Skill area.
    // The closer the bat is to the ball, the better.
    const distance = Math.sqrt(
        dx * dx + dy * dy
    );

    // Larger contact area makes the game playable.
    const contactRadius = 58;

    if (distance <= contactRadius) {

        // Contact!
        makeContact(distance);

    } else {

        // Swing and miss.
        swingAndMiss();
    }
}


// ------------------------------------------------------------
// CONTACT
// ------------------------------------------------------------

function makeContact(distance) {

    pitchState = "result";

    ballVisible = true;

    hitBall = true;

    swinging = true;

    // --------------------------------------------------------
    // VERTICAL BAT CONTACT
    // --------------------------------------------------------

    // Bat is ABOVE the ball = ground ball
    // Bat is BELOW the ball = fly ball

    const verticalDifference = batY - pitchY;

    let contactQuality =
        1 - Math.min(distance / 65, 1);

    // Luck component.
    const luck = random(-0.25, 0.25);

    let finalQuality =
        contactQuality * 0.65 +
        0.35 +
        luck;

    finalQuality = clamp(finalQuality, 0, 1);


    // --------------------------------------------------------
    // GROUND / FLY / LINE DRIVE
    // --------------------------------------------------------

    let ballType;

    if (verticalDifference < -18) {

        ballType = "ground";

    } else if (verticalDifference > 20) {

        ballType = "fly";

    } else {

        ballType = "line";
    }


    // --------------------------------------------------------
    // RESULT CHANCES
    // --------------------------------------------------------

    let outcomeRoll = Math.random();

    let result;


    // Very poor contact
    if (finalQuality < 0.25) {

        if (ballType === "ground") {
            result = "ground out";
        } else {
            result = "fly out";
        }

    }

    // Weak contact
    else if (finalQuality < 0.42) {

        if (ballType === "ground") {

            if (Math.random() < 0.55) {
                result = "ground out";
            } else {
                result = "single";
            }

        } else {

            if (Math.random() < 0.60) {
                result = "fly out";
            } else {
                result = "single";
            }
        }
    }

    // Decent contact
    else if (finalQuality < 0.65) {

        if (outcomeRoll < 0.58) {
            result = "single";
        }

        else if (outcomeRoll < 0.76) {
            result = "double";
        }

        else if (outcomeRoll < 0.82) {
            result = "triple";
        }

        else if (outcomeRoll < 0.90) {
            result = "ground out";
        }

        else {
            result = "fly out";
        }

    }

    // Very good contact
    else if (finalQuality < 0.84) {

        if (outcomeRoll < 0.50) {
            result = "single";
        }

        else if (outcomeRoll < 0.77) {
            result = "double";
        }

        else if (outcomeRoll < 0.88) {
            result = "triple";
        }

        else if (outcomeRoll < 0.95) {
            result = "home run";
        }

        else {
            result = "line out";
        }

    }

    // Excellent contact
    else {

        if (outcomeRoll < 0.35) {
            result = "single";
        }

        else if (outcomeRoll < 0.65) {
            result = "double";
        }

        else if (outcomeRoll < 0.79) {
            result = "triple";
        }

        else if (outcomeRoll < 0.94) {
            result = "home run";
        }

        else {
            result = "line out";
        }
    }


    // --------------------------------------------------------
    // MAKE HOMERUNS RARE
    // --------------------------------------------------------

    // Bad positioning makes HR impossible.
    if (
        result === "home run" &&
        finalQuality < 0.68
    ) {
        result = "double";
    }


    // --------------------------------------------------------
    // APPLY RESULT
    // --------------------------------------------------------

    hitResult = result;

    if (
        result === "single" ||
        result === "double" ||
        result === "triple" ||
        result === "home run"
    ) {

        handleHit(result);

    } else {

        // OUT
        outs++;

        showResult(
            result.toUpperCase()
        );

        if (outs >= 3) {
            endGame();
        } else {
            resetCountAfterPlay();
        }
    }


    // --------------------------------------------------------
    // BALL FLIGHT
    // --------------------------------------------------------

    flightActive = true;

    flightTimer = 0;

    flightStartX = pitchX;
    flightStartY = pitchY;

    if (ballType === "ground") {

        flightEndX =
            random(250, 750);

        flightEndY =
            random(230, 310);

        flightHeight = 15;

    }

    else if (ballType === "fly") {

        flightEndX =
            random(250, 750);

        flightEndY =
            random(120, 230);

        flightHeight = 80;

    }

    else {

        flightEndX =
            random(300, 700);

        flightEndY =
            random(180, 280);

        flightHeight = 40;
    }
}


// ------------------------------------------------------------
// HANDLE HIT
// ------------------------------------------------------------

function handleHit(result) {

    let basesToAdvance = 1;

    if (result === "double") {
        basesToAdvance = 2;
    }

    if (result === "triple") {
        basesToAdvance = 3;
    }

    if (result === "home run") {
        basesToAdvance = 4;
    }


    // HOME RUN
    if (result === "home run") {

        let scoring = 1;

        if (runners.first) scoring++;
        if (runners.second) scoring++;
        if (runners.third) scoring++;

        runs += scoring;

        runners.first = false;
        runners.second = false;
        runners.third = false;

        showResult(
            `HOME RUN! ${scoring} RUN${scoring === 1 ? "" : "S"} SCORE!`
        );

        resetCountAfterPlay();

        return;
    }


    // --------------------------------------------------------
    // MOVE RUNNERS
    // --------------------------------------------------------

    let oldFirst = runners.first;
    let oldSecond = runners.second;
    let oldThird = runners.third;

    runners.first = false;
    runners.second = false;
    runners.third = false;


    // --------------------------------------------------------
    // SINGLE
    // --------------------------------------------------------

    if (basesToAdvance === 1) {

        if (oldThird) {
            runs++;
        }

        if (oldSecond) {
            runners.third = true;
        }

        if (oldFirst) {
            runners.second = true;
        }

        runners.first = true;
    }


    // --------------------------------------------------------
    // DOUBLE
    // --------------------------------------------------------

    if (basesToAdvance === 2) {

        if (oldThird) {
            runs++;
        }

        if (oldSecond) {
            runs++;
        }

        if (oldFirst) {
            runners.third = true;
        }

        runners.second = true;
    }


    // --------------------------------------------------------
    // TRIPLE
    // --------------------------------------------------------

    if (basesToAdvance === 3) {

        if (oldThird) {
            runs++;
        }

        if (oldSecond) {
            runs++;
        }

        if (oldFirst) {
            runs++;
        }

        runners.third = true;
    }


    // --------------------------------------------------------
    // SHOW RESULT
    // --------------------------------------------------------

    showResult(
        result.toUpperCase()
    );

    resetCountAfterPlay();
}


// ------------------------------------------------------------
// SWING AND MISS
// ------------------------------------------------------------

function swingAndMiss() {

    strikes++;

    showResult("SWING AND MISS!");

    if (strikes >= 3) {

        outs++;

        showResult("STRIKE 3 — OUT!");

        if (outs >= 3) {
            endGame();
        } else {
            resetCountAfterPlay();
        }

    } else {

        pitchState = "result";

        setTimeout(() => {

            if (!gameOver) {
                startPitch();
            }

        }, 850);
    }
}


// ------------------------------------------------------------
// TAKE PITCH
// ------------------------------------------------------------

function takePitch() {

    if (pitchWillBeStrike) {

        strikes++;

        showResult("CALLED STRIKE!");

        if (strikes >= 3) {

            outs++;

            showResult("STRIKE 3 — OUT!");

            if (outs >= 3) {
                endGame();
            } else {
                resetCountAfterPlay();
            }

        } else {

            pitchState = "result";

            setTimeout(() => {

                if (!gameOver) {
                    startPitch();
                }

            }, 850);
        }

    } else {

        balls++;

        showResult("BALL!");

        if (balls >= 4) {

            handleWalk();

        } else {

            pitchState = "result";

            setTimeout(() => {

                if (!gameOver) {
                    startPitch();
                }

            }, 850);
        }
    }
}


// ------------------------------------------------------------
// WALK
// ------------------------------------------------------------

function handleWalk() {

    showResult("WALK!");

    // Force runners where necessary.

    if (runners.first) {

        if (runners.second) {

            if (runners.third) {

                // Bases loaded.
                runs++;

            } else {

                runners.third = true;
            }

        } else {

            runners.second = true;
        }

    }

    runners.first = true;

    resetCountAfterPlay();
}


// ------------------------------------------------------------
// RESET COUNT
// ------------------------------------------------------------

function resetCountAfterPlay() {

    balls = 0;
    strikes = 0;

    pitchState = "result";

    setTimeout(() => {

        if (!gameOver) {
            startPitch();
        }

    }, 1150);
}


// ------------------------------------------------------------
// RESULT TEXT
// ------------------------------------------------------------

function showResult(text) {

    hitResult = text;

    resultTimer = 0;
}


// ------------------------------------------------------------
// END GAME
// ------------------------------------------------------------

function endGame() {

    gameOver = true;

    pitchState = "gameover";

    ballVisible = false;

    flightActive = false;

    hitResult = `GAME OVER — FINAL SCORE: ${runs}`;

    restartButton.style.display = "block";
}


// ------------------------------------------------------------
// UPDATE
// ------------------------------------------------------------

let lastTime = performance.now();

function update(now) {

    const dt = now - lastTime;

    lastTime = now;

    updateBat(dt);

    updatePitch(now);

    updateSwing(dt);

    updateFlight(dt);

    requestAnimationFrame(update);
}


// ------------------------------------------------------------
// BAT MOVEMENT
// ------------------------------------------------------------

function updateBat(dt) {

    const speed = 0.45 * dt;

    if (
        keys["arrowleft"] ||
        keys["a"]
    ) {
        batX -= speed;
    }

    if (
        keys["arrowright"] ||
        keys["d"]
    ) {
        batX += speed;
    }

    if (
        keys["arrowup"] ||
        keys["w"]
    ) {
        batY -= speed;
    }

    if (
        keys["arrowdown"] ||
        keys["s"]
    ) {
        batY += speed;
    }


    batX = clamp(
        batX,
        strikeZone.left - 70,
        strikeZone.right + 70
    );

    batY = clamp(
        batY,
        strikeZone.top - 40,
        strikeZone.bottom + 40
    );
}


// ------------------------------------------------------------
// PITCH UPDATE
// ------------------------------------------------------------

function updatePitch(now) {

    if (gameOver) return;


    // --------------------------------------------------------
    // WINDUP
    // --------------------------------------------------------

    if (pitchState === "winding") {

        pitchTimer += 16;

        // About 1.2 seconds of windup.
        if (pitchTimer >= 1200) {

            pitchState = "pitching";

            pitchStartTime = now;

            ballVisible = true;

            pitchX = pitchStartX;
            pitchY = pitchStartY;
        }

        return;
    }


    // --------------------------------------------------------
    // PITCHING
    // --------------------------------------------------------

    if (pitchState === "pitching") {

        const elapsed =
            now - pitchStartTime;

        let progress =
            elapsed / pitchSpeed;

        progress = clamp(progress, 0, 1);


        // Make pitch accelerate toward plate.
        const curvedProgress =
            progress * progress;


        pitchX =
            pitchStartX +
            (pitchEndX - pitchStartX) *
            curvedProgress;


        pitchY =
            pitchStartY +
            (pitchEndY - pitchStartY) *
            curvedProgress;


        // Ball gets bigger as it approaches.
        ballSize =
            5 +
            progress * 8;


        if (progress >= 1) {

            // Pitch reached plate.
            ballVisible = false;

            pitchState = "result";

            takePitch();

        }
    }
}


// ------------------------------------------------------------
// SWING UPDATE
// ------------------------------------------------------------

function updateSwing(dt) {

    if (!swinging) return;

    swingTimer += dt;

    if (swingTimer >= swingDuration) {

        swinging = false;
        swingTimer = 0;
    }
}


// ------------------------------------------------------------
// BALL FLIGHT UPDATE
// ------------------------------------------------------------

function updateFlight(dt) {

    if (!flightActive) return;

    flightTimer += dt;

    let p =
        flightTimer / flightDuration;

    p = clamp(p, 0, 1);


    // Parabolic flight.
    let x =
        flightStartX +
        (flightEndX - flightStartX) * p;

    let y =
        flightStartY +
        (flightEndY - flightStartY) * p;


    let arc =
        Math.sin(p * Math.PI) *
        flightHeight;


    flightBallX = x;

    flightBallY = y - arc;


    if (p >= 1) {

        flightActive = false;
    }
}


let flightBallX = 500;
let flightBallY = 400;


// ------------------------------------------------------------
// DRAW
// ------------------------------------------------------------

function draw() {

    // --------------------------------------------------------
    // BACKGROUND
    // --------------------------------------------------------

    if (backgroundLoaded) {

        ctx.drawImage(
            stadium,
            0,
            0,
            W,
            H
        );

    } else {

        ctx.fillStyle = "#277a32";
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = "#333";
        ctx.fillRect(0, 0, W, 180);
    }


    // Dark overlay slightly improves readability.
    ctx.fillStyle = "rgba(0,0,0,0.08)";
    ctx.fillRect(0, 0, W, H);


    // --------------------------------------------------------
    // PITCHER
    // --------------------------------------------------------

    drawPitcher();


    // --------------------------------------------------------
    // STRIKE ZONE
    // --------------------------------------------------------

    drawStrikeZone();


    // --------------------------------------------------------
    // BAT
    // --------------------------------------------------------

    drawBat();


    // --------------------------------------------------------
    // PITCH BALL
    // --------------------------------------------------------

    if (ballVisible) {
        drawPitchBall();
    }


    // --------------------------------------------------------
    // FLIGHT BALL
    // --------------------------------------------------------

    if (flightActive) {
        drawFlightBall();
    }


    // --------------------------------------------------------
    // SCOREBUG
    // --------------------------------------------------------

    drawScorebug();


    // --------------------------------------------------------
    // RESULT / STATUS
    // --------------------------------------------------------

    drawStatus();


    // --------------------------------------------------------
    // GAME OVER
    // --------------------------------------------------------

    if (gameOver) {
        drawGameOver();
    }
}


// ------------------------------------------------------------
// DRAW PITCHER
// ------------------------------------------------------------

function drawPitcher() {

    const x = 500;
    const y = 275;

    let windupMovement = 0;

    if (pitchState === "winding") {

        windupMovement =
            Math.sin(
                (performance.now() / 130)
            ) * 5;
    }


    // Body
    ctx.save();

    ctx.translate(
        x,
        y + windupMovement
    );


    // Head
    ctx.fillStyle = "#f0b58c";

    ctx.beginPath();

    ctx.arc(
        0,
        -28,
        16,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Cap
    ctx.fillStyle = "#1454b8";

    ctx.beginPath();

    ctx.arc(
        0,
        -33,
        16,
        Math.PI,
        Math.PI * 2
    );

    ctx.fill();


    // Body
    ctx.fillStyle = "white";

    ctx.fillRect(
        -14,
        -10,
        28,
        58
    );


    // Pants
    ctx.fillStyle = "#eeeeee";

    ctx.fillRect(
        -18,
        48,
        15,
        28
    );

    ctx.fillRect(
        3,
        48,
        15,
        28
    );


    // Throwing arm
    ctx.strokeStyle = "#f0b58c";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";

    ctx.beginPath();

    if (pitchState === "winding") {

        ctx.moveTo(12, 5);
        ctx.lineTo(30, -15);

    } else {

        ctx.moveTo(12, 5);
        ctx.lineTo(35, 18);
    }

    ctx.stroke();


    // Other arm
    ctx.beginPath();

    ctx.moveTo(-12, 5);
    ctx.lineTo(-28, 20);

    ctx.stroke();


    ctx.restore();
}


// ------------------------------------------------------------
// DRAW STRIKE ZONE
// ------------------------------------------------------------

function drawStrikeZone() {

    const width =
        strikeZone.right - strikeZone.left;

    const height =
        strikeZone.bottom - strikeZone.top;


    // Transparent inside.
    ctx.fillStyle = "rgba(30,160,255,0.08)";

    ctx.fillRect(
        strikeZone.left,
        strikeZone.top,
        width,
        height
    );


    // Main border.
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 4;

    ctx.strokeRect(
        strikeZone.left,
        strikeZone.top,
        width,
        height
    );


    // Grid.
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1;

    for (let i = 1; i < 3; i++) {

        let x =
            strikeZone.left +
            width * i / 3;

        ctx.beginPath();
        ctx.moveTo(x, strikeZone.top);
        ctx.lineTo(x, strikeZone.bottom);
        ctx.stroke();


        let y =
            strikeZone.top +
            height * i / 3;

        ctx.beginPath();
        ctx.moveTo(
            strikeZone.left,
            y
        );

        ctx.lineTo(
            strikeZone.right,
            y
        );

        ctx.stroke();
    }


    // Small aiming circle around bat.
    ctx.strokeStyle = "rgba(0,220,255,0.65)";
    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.arc(
        batX,
        batY,
        35,
        0,
        Math.PI * 2
    );

    ctx.stroke();
}


// ------------------------------------------------------------
// DRAW BAT
// ------------------------------------------------------------

function drawBat() {

    ctx.save();

    ctx.translate(
        batX,
        batY
    );


    let angle =
        batAngle;


    // Swing animation.
    if (swinging) {

        const p =
            clamp(
                swingTimer / swingDuration,
                0,
                1
            );

        angle =
            -1.0 +
            p * 2.0;
    }


    ctx.rotate(angle);


    // Handle
    ctx.fillStyle = "#21170f";

    ctx.fillRect(
        -75,
        -5,
        40,
        10
    );


    // Barrel
    ctx.fillStyle = "#b9783d";

    ctx.fillRect(
        -38,
        -10,
        78,
        20
    );


    // Sweet spot
    ctx.fillStyle = "#ff3d3d";

    ctx.fillRect(
        8,
        -11,
        23,
        22
    );


    // End of bat
    ctx.fillStyle = "#d89955";

    ctx.beginPath();

    ctx.arc(
        40,
        0,
        10,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.restore();
}


// ------------------------------------------------------------
// DRAW PITCH BALL
// ------------------------------------------------------------

function drawPitchBall() {

    // Trail
    for (let i = 0; i < 5; i++) {

        let tx =
            pitchX -
            (5 - i) * 5;

        let ty =
            pitchY -
            (5 - i) * 2;

        ctx.fillStyle =
            `rgba(255,255,255,${0.08 + i * 0.04})`;

        ctx.beginPath();

        ctx.arc(
            tx,
            ty,
            Math.max(2, ballSize - i),
            0,
            Math.PI * 2
        );

        ctx.fill();
    }


    // Ball
    ctx.fillStyle = "white";

    ctx.beginPath();

    ctx.arc(
        pitchX,
        pitchY,
        ballSize,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Seams
    ctx.strokeStyle = "#d22";
    ctx.lineWidth = 1.5;

    ctx.beginPath();

    ctx.arc(
        pitchX,
        pitchY,
        ballSize * 0.65,
        -0.8,
        0.8
    );

    ctx.stroke();

    ctx.beginPath();

    ctx.arc(
        pitchX,
        pitchY,
        ballSize * 0.65,
        2.3,
        3.9
    );

    ctx.stroke();
}


// ------------------------------------------------------------
// DRAW FLIGHT BALL
// ------------------------------------------------------------

function drawFlightBall() {

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.25)";

    ctx.beginPath();

    ctx.ellipse(
        flightBallX,
        flightBallY + 8,
        10,
        4,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Ball
    ctx.fillStyle = "white";

    ctx.beginPath();

    ctx.arc(
        flightBallX,
        flightBallY,
        7,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Red seams
    ctx.strokeStyle = "#d22";
    ctx.lineWidth = 1.5;

    ctx.beginPath();

    ctx.arc(
        flightBallX,
        flightBallY,
        5,
        0,
        Math.PI
    );

    ctx.stroke();
}


// ------------------------------------------------------------
// SCOREBUG
// ------------------------------------------------------------

function drawScorebug() {

    const x = 770;
    const y = 18;

    const width = 210;
    const height = 145;


    // Background
    ctx.fillStyle = "rgba(0,0,0,0.78)";

    ctx.fillRect(
        x,
        y,
        width,
        height
    );


    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 2;

    ctx.strokeRect(
        x,
        y,
        width,
        height
    );


    // Runs
    ctx.fillStyle = "white";
    ctx.font = "bold 22px Arial";

    ctx.fillText(
        `RUNS: ${runs}`,
        x + 15,
        y + 30
    );


    // Outs
    ctx.fillText(
        `OUTS: ${outs}`,
        x + 15,
        y + 58
    );


    // Count
    ctx.fillText(
        `COUNT: ${balls}-${strikes}`,
        x + 15,
        y + 86
    );


    // Pitches
    ctx.font = "bold 16px Arial";

    ctx.fillText(
        `PITCHES: ${totalPitches}`,
        x + 15,
        y + 112
    );


    // Bases
    drawMiniBase(
        x + 160,
        y + 50,
        runners.second
    );

    drawMiniBase(
        x + 130,
        y + 80,
        runners.third
    );

    drawMiniBase(
        x + 190,
        y + 80,
        runners.first
    );
}


// ------------------------------------------------------------
// MINI BASE
// ------------------------------------------------------------

function drawMiniBase(x, y, occupied) {

    ctx.save();

    ctx.translate(x, y);

    ctx.rotate(Math.PI / 4);

    ctx.fillStyle =
        occupied ? "#ffd83d" : "white";

    ctx.fillRect(
        -9,
        -9,
        18,
        18
    );

    ctx.strokeStyle = "#222";
    ctx.lineWidth = 2;

    ctx.strokeRect(
        -9,
        -9,
        18,
        18
    );

    ctx.restore();
}


// ------------------------------------------------------------
// STATUS TEXT
// ------------------------------------------------------------

function drawStatus() {

    let text = "";


    if (pitchState === "winding") {

        text = "PITCHER WINDING UP...";

    } else if (pitchState === "pitching") {

        text =
            `${pitchType.toUpperCase()} — WATCH THE BALL!`;

    } else if (hitResult !== "") {

        text = hitResult;

    } else {

        text = "MOVE BAT • CLICK / SPACE TO SWING";
    }


    // Main text background.
    const boxWidth = 650;
    const boxHeight = 58;

    const x =
        W / 2 - boxWidth / 2;

    const y = 185;


    ctx.fillStyle = "rgba(0,0,0,0.72)";

    ctx.fillRect(
        x,
        y,
        boxWidth,
        boxHeight
    );


    ctx.textAlign = "center";

    ctx.font = "bold 27px Arial";

    ctx.fillStyle = "white";

    ctx.fillText(
        text,
        W / 2,
        y + 38
    );


    ctx.textAlign = "left";
}


// ------------------------------------------------------------
// GAME OVER
// ------------------------------------------------------------

function drawGameOver() {

    ctx.fillStyle = "rgba(0,0,0,0.55)";

    ctx.fillRect(
        0,
        0,
        W,
        H
    );


    ctx.textAlign = "center";


    ctx.fillStyle = "white";

    ctx.font = "bold 52px Arial";

    ctx.fillText(
        "GAME OVER",
        W / 2,
        H / 2 - 25
    );


    ctx.font = "bold 30px Arial";

    ctx.fillText(
        `FINAL SCORE: ${runs}`,
        W / 2,
        H / 2 + 25
    );


    ctx.font = "20px Arial";

    ctx.fillText(
        "Click PLAY AGAIN to try again",
        W / 2,
        H / 2 + 65
    );


    ctx.textAlign = "left";
}


// ------------------------------------------------------------
// MAIN LOOP
// ------------------------------------------------------------

function gameLoop() {

    draw();

    requestAnimationFrame(gameLoop);
}


// ------------------------------------------------------------
// START
// ------------------------------------------------------------

restartGame();

requestAnimationFrame(update);
requestAnimationFrame(gameLoop);