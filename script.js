(function () {
    // paint only - does NOT modify input.value or dispatch events
    function paintRange(inputEl, badgeEl) {
        if (!inputEl) return;
        const min = Number(inputEl.min) || 0;
        const max = Number(inputEl.max) || 100;
        const val = Number(inputEl.value);
        const pct = ((val - min) / (max - min)) * 100;
        inputEl.style.setProperty("--pct", pct + "%");
        inputEl.setAttribute("aria-valuenow", String(val));
        if (badgeEl) {
            badgeEl.textContent = String(val);
            // pop animation
            badgeEl.classList.add("pop");
            clearTimeout(badgeEl._popTimer);
            badgeEl._popTimer = setTimeout(
                () => badgeEl.classList.remove("pop"),
                140
            );
        }
    }

    // Attach pure-UI listeners for a single control set
    function wireUiOnly(inputId, badgeId, decBtnId, incBtnId) {
        const input = document.getElementById(inputId);
        const badge = document.getElementById(badgeId);
        const dec = decBtnId ? document.getElementById(decBtnId) : null;
        const inc = incBtnId ? document.getElementById(incBtnId) : null;
        if (!input) return;

        // initial paint
        paintRange(input, badge);

        // when user drags or uses keyboard
        input.addEventListener("input", () => paintRange(input, badge));
        input.addEventListener("change", () => paintRange(input, badge));

        // If a button from your game logic updates the value, we don't change the value —
        // we only repaint the UI after the button is clicked. Use a micro-tick to allow
        // other handlers to run first (so we read the final value).
        function repaintAfterTick() {
            // micro-tick ensures other click handlers run first
            setTimeout(() => paintRange(input, badge), 0);
        }

        if (dec) dec.addEventListener("click", repaintAfterTick);
        if (inc) inc.addEventListener("click", repaintAfterTick);

        // For long-press behaviour handled by your game logic, we still repaint periodically
        // while the button is held so UI stays in sync. This does NOT modify the value.
        function holdRepaint(button) {
            if (!button) return;
            let timer = null;
            const start = () => {
                // immediate repaint (value likely changed by other handler)
                repaintAfterTick();
                timer = setInterval(repaintAfterTick, 110);
            };
            const stop = () => {
                if (timer) {
                    clearInterval(timer);
                    timer = null;
                }
            };
            button.addEventListener("mousedown", start);
            button.addEventListener("touchstart", start, { passive: true });
            window.addEventListener("mouseup", stop);
            window.addEventListener("touchend", stop);
            button.addEventListener("mouseleave", stop);
        }
        holdRepaint(dec);
        holdRepaint(inc);

        // Observe attribute changes (for code that sets element.value or sets attributes)
        const obs = new MutationObserver(() => paintRange(input, badge));
        obs.observe(input, { attributes: true, attributeFilter: ["value"] });

        // Also guard against programmatic property changes (not attributes) by polling briefly.
        // This is lightweight: only used if MutationObserver doesn't catch something; adjust interval if desired.
        let lastVal = input.value;
        const pollInterval = setInterval(() => {
            if (!document.body.contains(input)) {
                clearInterval(pollInterval);
                return;
            }
            if (input.value !== lastVal) {
                lastVal = input.value;
                paintRange(input, badge);
            }
        }, 200);

        // Clean up when element removed (optional)
        const parentObs = new MutationObserver(() => {
            if (!document.body.contains(input)) {
                obs.disconnect();
                parentObs.disconnect();
                clearInterval(pollInterval);
            }
        });
        parentObs.observe(document.body, { childList: true, subtree: true });
    }

    // wire both controls (UI-only)
    wireUiOnly("roundSlider", "roundCount", "decRound", "incRound");
    wireUiOnly("timeSlider", "timeCount", "decTime", "incTime");
})();

// sliding control out
const closeBtn = document.getElementById("closeControls");
const settings = document.getElementById("settings");
const controlSectio = document.getElementById("controlSection");

settings.addEventListener("click", () => {
    controlSectio.classList.add("show");
});

closeBtn.addEventListener("click", () => {
    controlSectio.classList.remove("show");
});

function showDetailInfo(name, time) {
    name.classList.add("info");
    setTimeout(() => {
        name.classList.remove("info");
    }, time);
}

showDetailInfo(settings, 4000);
