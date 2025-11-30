// FTC Timer - Auto -> Driver -> Endgame
(function() {
    const AUTO_SECONDS = 30;
    const DRIVER_SECONDS = 120;
    const ENDGAME_SECONDS = 20;

    const phaseIndicator = document.getElementById('phase-indicator');
    const timeDisplay = document.getElementById('time-display');
    const progressBar = document.getElementById('progress-bar');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const continueBtn = document.getElementById('continue-btn');
    const resetBtn = document.getElementById('reset-btn');

    let currentPhase = 'auto';
    let remaining = AUTO_SECONDS;
    let totalForPhase = AUTO_SECONDS;
    let intervalId = null;
    let running = false;

    function setPhase(phase) {
        currentPhase = phase;
        document.body.classList.remove('phase-auto', 'phase-driver', 'phase-endgame');
        if (phase === 'auto') {
            document.body.classList.add('phase-auto');
            phaseIndicator.textContent = 'AUTO';
            remaining = AUTO_SECONDS;
            totalForPhase = AUTO_SECONDS;
        } else if (phase === 'driver') {
            document.body.classList.add('phase-driver');
            phaseIndicator.textContent = 'DRIVER';
            remaining = DRIVER_SECONDS;
            totalForPhase = DRIVER_SECONDS;
        } else if (phase === 'endgame') {
            document.body.classList.add('phase-endgame');
            phaseIndicator.textContent = 'ENDGAME';
            remaining = ENDGAME_SECONDS;
            totalForPhase = ENDGAME_SECONDS;
        }
        updateUI();
    }

    function formatTime(sec) {
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = Math.floor(sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }

    function updateUI() {
        timeDisplay.textContent = formatTime(remaining);
        const pct = Math.max(0, Math.min(100, 100 - (remaining / totalForPhase) * 100));
        progressBar.style.width = `${pct}%`;
        pauseBtn.disabled = !running;
        startBtn.disabled = running;
        continueBtn.disabled = running || (currentPhase !== 'auto' && currentPhase !== 'driver');
    }

    function tick() {
        if (remaining <= 0) {
            clearInterval(intervalId);
            intervalId = null;
            running = false;
            updateUI();
            // Auto-advance only from auto->driver; driver requires explicit continue to endgame per request
            if (currentPhase === 'auto') {
                continueBtn.disabled = false;
            } else if (currentPhase === 'driver') {
                continueBtn.disabled = false;
            }
            return;
        }
        remaining -= 1;
        updateUI();
    }

    function startTimer() {
        if (running) return;
        running = true;
        updateUI();
        intervalId = setInterval(tick, 1000);
    }

    function pauseTimer() {
        if (!running) return;
        running = false;
        clearInterval(intervalId);
        intervalId = null;
        updateUI();
    }

    function resetAll() {
        pauseTimer();
        setPhase('auto');
        continueBtn.disabled = true;
    }

    function continuePhase() {
        if (running) return;
        if (currentPhase === 'auto') {
            setPhase('driver');
        } else if (currentPhase === 'driver') {
            setPhase('endgame');
        }
        continueBtn.disabled = true;
    }

    // Wire buttons
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    continueBtn.addEventListener('click', continuePhase);
    resetBtn.addEventListener('click', resetAll);

    // Initialize
    // Support mobile nav toggle behavior like other pages
    document.addEventListener('DOMContentLoaded', function() {
        const navToggle = document.getElementById('nav-toggle');
        const navMenu = document.getElementById('nav-menu');
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', function() {
                navMenu.classList.toggle('active');
                navToggle.classList.toggle('active');
            });
        }
    });

    setPhase('auto');
})();


