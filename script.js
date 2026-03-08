const timeDisplay = document.getElementById('time-display');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const timeInput = document.getElementById('time-input');
const circle = document.querySelector('.progress-ring__circle');

let workTime = (parseInt(timeInput.value) || 25) * 60;
let timeLeft = workTime;
let timerId = null;
let isRunning = false;

// Calculate SVG circle properties based on 130 radius (from HTML)
const radius = circle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;

// Initialize circle
circle.style.strokeDasharray = `${circumference} ${circumference}`;
circle.style.strokeDashoffset = 0;

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    // Calculate and apply dashoffset
    // progress goes from 1 to 0 as time left goes from workTime to 0
    const progress = timeLeft / workTime;
    // offset goes from 0 to circumference
    const offset = circumference - (progress * circumference);
    circle.style.strokeDashoffset = offset;
}

function startTimer() {
    if (isRunning) return;

    isRunning = true;
    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerId);
            isRunning = false;
            playSound();
            setTimeout(() => {
                alert("Pomodoro complete! Take a break.");
                resetTimer();
            }, 100);
        }
    }, 1000);
}

function playSound() {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // Pitch A5
    oscillator.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.5); // Drop to A4

    gainNode.gain.setValueAtTime(1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.5);
}

function pauseTimer() {
    if (!isRunning) return;
    clearInterval(timerId);
    isRunning = false;
}

function resetTimer() {
    clearInterval(timerId);
    isRunning = false;
    workTime = (parseInt(timeInput.value) || 25) * 60;
    timeLeft = workTime;
    updateDisplay();
}

// Event Listeners
timeInput.addEventListener('change', () => {
    if (!isRunning) {
        workTime = (parseInt(timeInput.value) || 25) * 60;
        timeLeft = workTime;
        updateDisplay();
    }
});

startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

// Initialize purely for the first render
updateDisplay();
