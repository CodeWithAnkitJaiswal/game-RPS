const roundSlider = document.getElementById("roundSlider");
const timeSlider = document.getElementById("timeSlider");
const roundVal = document.getElementById("roundCount");
const timeVal = document.getElementById("timeCount");
const incRound = document.getElementById("incRound");
const incTime = document.getElementById("incTime");
const decRound = document.getElementById("decRound");
const decTime = document.getElementById("decTime");
const controlSection = document.getElementById("controlSection");
const startGameBtn = document.getElementById("startGame");
const endGameBtn = document.getElementById("endGame");
const playCountdown = document.getElementById("playCountdown");
const startCountBox = document.getElementById("startCountBox");
const rockBtn = document.getElementById("rock");
const paperBtn = document.getElementById("paper");
const scissorsBtn = document.getElementById("scissors");
const gameSection = document.getElementById("main");
const roundModal = document.getElementById("roundModal");
const roundDisplay = document.getElementById("roundNo");
const roundBox = document.getElementById("round");
const timerDisplay = document.getElementById("timer");
const playerScoreDisplay = document.getElementById("yourScore");
const oppScoreDisplay = document.getElementById("opponentScore");
const roundWin = document.getElementById("roundWin");
const playerChoiceDisplay = document.getElementById("playerChoiceDisplay");
const oppChoiceDisplay = document.getElementById("oppChoiceDisplay");
const resultContainer = document.getElementById("result");

let roundCount = parseInt(roundSlider.value);
let timeCount = parseInt(timeSlider.value);
let playing = false;
let playerSelection = "";
let RoundsLeft = roundCount;
let currentGameId = 0;

let playerScore = 0,
    computerScore = 0;
let roundWinner = "";

function showDetailInfo(name, time) {
    name.classList.add("info");
    setTimeout(() => {
        name.classList.remove("info");
    }, time);
}

// adding playing class in control div & exit button
function updatePlayingClass() {
    if (playing) {
        controlSection.classList.add("playing");
        gameSection.classList.add("playing");
        startGameBtn.classList.add("playing");
        endGameBtn.classList.add("playing");
        showDetailInfo(endGameBtn, 4000);
    } else {
        controlSection.classList.remove("playing");
        gameSection.classList.remove("playing");
        startGameBtn.classList.remove("playing");
        endGameBtn.classList.remove("playing");
        endGameBtn.classList.remove("info");
    }
}

// round slide
function updateRoundCountDisplay() {
    roundVal.textContent = roundCount;
    roundSlider.value = roundCount;
}

roundSlider.addEventListener("input", () => {
    roundCount = parseInt(roundSlider.value);
    updateRoundCountDisplay();
});

decRound.addEventListener("click", () => {
    if (roundCount > parseInt(roundSlider.min)) {
        roundCount--;
        updateRoundCountDisplay();
    }
});

incRound.addEventListener("click", () => {
    if (roundCount < parseInt(roundSlider.max)) {
        roundCount++;
        updateRoundCountDisplay();
    }
});

// timer slider

function updateTimeCountDisplay() {
    timeVal.textContent = timeCount;
    timeSlider.value = timeCount;
}

timeSlider.addEventListener("input", () => {
    timeCount = parseInt(timeSlider.value);
    updateTimeCountDisplay();
});

decTime.addEventListener("click", () => {
    if (timeCount > parseInt(timeSlider.min)) {
        timeCount -= 5;
        updateTimeCountDisplay();
    }
});

incTime.addEventListener("click", () => {
    if (timeCount < parseInt(timeSlider.max)) {
        timeCount += 5;
        updateTimeCountDisplay();
    }
});

// starting game
function gameStart() {
    if (playing) return;
    currentGameId++;
    const thisGameId = currentGameId;
    playing = true;
    updatePlayingClass();
    resetScores();
    startGameBtn.disabled = true;
    startCountDown(thisGameId);
}

function gameEnd() {
    playing = false;
    startGameBtn.disabled = false;
    updatePlayingClass();
    clearInterval(interval);
    resultContainer.innerHTML = ""; // clear any pending round messages
    resetScores();
    currentGameId++; // invalidate old async loops
    resultContainer.classList.remove("finalResult", "show");
    startCountBox.classList.remove("started");
    roundModal.classList.remove("show");
}

function resetScores() {
    playerScore = 0;
    computerScore = 0;
    playerScoreDisplay.textContent = 0;
    oppScoreDisplay.textContent = 0;
}

startGameBtn.addEventListener("click", gameStart);
endGameBtn.addEventListener("click", gameEnd);

// this will select the round winner
function getRoundWinner(compCh, playerCh) {
    const win = {
        rock: "scissors",
        paper: "rock",
        scissors: "paper",
    };
    return win[playerCh] === compCh ? "Player" : "Opponent";
}

// to get the opponent(comp) choice
function getCompChoice() {
    const choices = ["rock", "paper", "scissors"];
    const randomIndex = Math.floor(Math.random() * choices.length);
    return choices[randomIndex];
}

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getPlayerChoice(timeLimit) {
    return new Promise((resolve) => {
        const buttons = document.querySelectorAll(".option");
        console.log(buttons);
        let timerId;

        function endChoice(choice) {
            clearTimeout(timerId);
            buttons.forEach((btn) => btn.removeEventListener("click", onClick));
            document.removeEventListener("keydown", keyClick);
            resolve(choice);
        }

        const keyActions = {
            r: () => endChoice("rock"),
            p: () => endChoice("paper"),
            s: () => endChoice("scissors"),
        };
        document.addEventListener("keydown", keyClick);

        function keyClick(e) {
            const key = e.key.toLowerCase();

            // ignore Enter/Space so these don't bubble to global handler
            if (key === "enter" || key === " " || key === "spacebar") return;

            const action = keyActions[key];
            if (action) {
                e.preventDefault();
                e.stopPropagation();
                action();
            }
        }

        function onClick(e) {
            const choice = e.currentTarget.dataset.choice;
            console.log(choice);
            endChoice(choice); // player clicked
        }

        // start timer for selected duration
        timerId = setTimeout(() => {
            endChoice("timeout"); // user didn't click in time
        }, timeLimit * 1000); // slider gives seconds → convert to ms

        buttons.forEach((btn) => btn.addEventListener("click", onClick));
    });
}

let interval;
function displayTimer() {
    let timeLeft = timeCount;
    // console.log(`timeCount - ${timeCount}`);
    timerDisplay.textContent = timeLeft;

    interval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft;
        console.log(`timeLeft - ${timeLeft}`);
        if (timeLeft <= 0 || !playing) {
            clearInterval(interval);
        }
    }, 1000);
}
// get ok button click after every round
function getConfirmation(element, { once = true, timeout = 0 } = {}) {
    return new Promise((resolve, reject) => {
        if (!element) return resolve(null);

        function handler(e) {
            cleanup();
            resolve(e);
            resultContainer.classList.remove("win", "lose", "show", "draw");
        }

        function cleanup() {
            element.removeEventListener("click", handler);
            if (timer) clearTimeout(timer);
        }

        element.addEventListener("click", handler, { passive: true });
        let timer = null;

        if (timeout > 0) {
            timer = setTimeout(() => {
                cleanup();
                resolve(null);
                resultContainer.classList.remove("win", "lose", "show", "draw");
            }, timeout);
        }
    });
}

async function playRounds(gameId) {
    console.log("inside playRounds");

    for (let currentRound = 1; currentRound <= roundCount; currentRound++) {
        console.log(`round - ${currentRound}`);

        if (!playing && gameId !== currentGameId) break;

        roundModal.classList.add("show");
        showDetailInfo(roundBox, 3000);
        // setTimeout(() => {
        //     roundModal.classList.remove("show");
        // }, 2000);
        roundDisplay.textContent = currentRound;

        displayTimer();

        const playerChoice = await getPlayerChoice(timeCount);

        if (!playing || gameId !== currentGameId) return;

        clearInterval(interval);
        const computerChoice = getCompChoice();

        roundModal.classList.remove("show");
        roundBox.classList.remove("info");

        if (playerChoice === "timeout") {
            roundWinner = "Opponent";
            resultContainer.classList.add("lose", "show");
            resultContainer.innerHTML = `
                        <p>TimeOut!!!</p>
                        <p>Opponent got point</p>
                        <button id="confirmationBtn">Ok</button>
                    `;
            computerScore++;
        } else if (playerChoice === computerChoice) {
            roundWinner = "draw";
            resultContainer.classList.add("draw", "show");
            resultContainer.innerHTML = `
                        <p>Draw!!!</p>
                        <p>Nobody got point</p>
                        <button id="confirmationBtn">Ok</button>
                    `;
        } else {
            roundWinner = getRoundWinner(computerChoice, playerChoice);

            if (roundWinner === "Player") {
                resultContainer.classList.add("win", "show");
                resultContainer.innerHTML = `
                        <p>Your choice - <span id="playerChoiceDisplay">${playerChoice}</span></p>
                        <p>Opponent choice - <span id="oppChoiceDisplay">${computerChoice}</span></p>
                        <p><span id="roundWin">${roundWinner}</span> wins!</p>
                        <button id="confirmationBtn">Ok</button>
                    `;
                playerScore++;
            }
            if (roundWinner === "Opponent") {
                resultContainer.classList.add("lose", "show");
                resultContainer.innerHTML = `
                        <p>Your choice - <span id="playerChoiceDisplay">${playerChoice}</span></p>
                        <p>Opponent choice - <span id="oppChoiceDisplay">${computerChoice}</span></p>
                        <p><span id="roundWin">${roundWinner}</span> wins!</p>
                        <button id="confirmationBtn">Ok</button>
                    `;
                computerScore++;
            }
        }
        const confirmationBtn = document.getElementById("confirmationBtn");
        await getConfirmation(confirmationBtn, { timeout: 5000 });
        if (!playing) break;

        playerScoreDisplay.textContent = playerScore;
        oppScoreDisplay.textContent = computerScore;
    }

    resultContainer.innerHTML = "";
    if (gameId === currentGameId) showWinner(playerScore, computerScore);
}

function showWinner(ps, os) {
    if (ps > os) {
        resultContainer.innerHTML = `
            <p>Congratulations, You Won!!!</p>
            <button id="playAgain">Home</button>
        `;
    } else if (os > ps) {
        resultContainer.innerHTML = `
            <p>Opps, You Lost!!!</p>
            <button id="playAgain">Home</button>
        `;
    } else {
        resultContainer.innerHTML = `
            <p>Close, It's Draw!!!</p>
            <button id="playAgain">Home</button>
        `;
    }
    const playAgainBtn = document.getElementById("playAgain");
    resultContainer.classList.add("finalResult", "show");
    playAgainBtn.addEventListener("click", () => {
        gameEnd();
    });
}

async function startCountDown(gameId) {
    const sequence = [3, 2, 1, "start!"];
    startCountBox.classList.add("started");

    for (let value of sequence) {
        if (!playing || gameId !== currentGameId) return;
        playCountdown.textContent = value;
        await delay(1000);
    }

    startCountBox.classList.remove("started");

    if (playing && gameId === currentGameId) {
        console.log("match started");
        playRounds(gameId);
    }
}

// single global Enter behavior (Start / Ok / Play Again)
document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;

    // ignore when typing in inputs or textareas
    const active = document.activeElement;
    if (
        active &&
        (active.tagName === "INPUT" ||
            active.tagName === "TEXTAREA" ||
            active.isContentEditable)
    )
        return;

    // if an "Ok" confirmation is visible, activate it
    const okBtn = document.getElementById("confirmationBtn");
    if (okBtn && okBtn.offsetParent !== null) {
        okBtn.click();
        e.preventDefault();
        return;
    }

    // if final playAgain visible, activate it
    const playAgainBtn = document.getElementById("playAgain");
    if (playAgainBtn && playAgainBtn.offsetParent !== null) {
        playAgainBtn.click();
        e.preventDefault();
        return;
    }

    // if not playing, let Enter start the game (but do not if playing)
    if (!playing) {
        const startBtn = document.getElementById("startGame");
        if (startBtn && startBtn.offsetParent !== null) {
            startBtn.click();
            e.preventDefault();
        }
    }
});

updateTimeCountDisplay();
updateRoundCountDisplay();
