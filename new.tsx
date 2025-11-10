(function () {
    const config = {
        scanSpeed: 50,        // 🔁 Scan every 50ms (faster)
        clickAttempts: 10,     // 🔁 Click each button 5 times
        clickDelay: 10,       // ⏱️ 30ms between each click
        flashColor: '0 0 8px 4px #00FF00',
        debugMode: false
    };

    const selectors = [
        'div[class*="claim"], button[class*="claim"]',
        'div[class*="bonus"], button[class*="bonus"]',
        'div[class*="rain"], button[class*="rain"]',
        'div[class*="collect"], button[class*="collect"]'
    ];

    const claimedButtons = new WeakSet();
    let attackInterval = null;
    let observer = null;

    async function smartClick(button) {
        if (!button || claimedButtons.has(button)) return;
        claimedButtons.add(button);

        button.style.boxShadow = config.flashColor;
        setTimeout(() => (button.style.boxShadow = ''), 200);

        for (let i = 0; i < config.clickAttempts; i++) {
            try {
                button.click();
                if (config.debugMode) {
                    console.log(`✅ Clicked: ${button.innerText} (try ${i + 1})`);
                }
            } catch (e) {
                if (config.debugMode) console.warn(`⚠️ Click failed on attempt ${i + 1}`, e);
            }
            await new Promise(r => setTimeout(r, config.clickDelay));
        }
    }

    async function scanAndClick() {
        for (let selector of selectors) {
            const buttons = document.querySelectorAll(selector);
            for (let button of buttons) {
                const text = button.innerText.toLowerCase();
                if (/(claim|collect|bonus|rain)/.test(text) && !claimedButtons.has(button)) {
                    await smartClick(button);
                }
            }
        }
    }

    function startAutoClicker() {
        if (attackInterval) return;
        attackInterval = setInterval(scanAndClick, config.scanSpeed);
        observer = new MutationObserver(scanAndClick);
        observer.observe(document.body, { childList: true, subtree: true });
        console.log("🚀 Fast Smart AutoClicker started!");
    }

    function stopAutoClicker() {
        clearInterval(attackInterval);
        attackInterval = null;
        if (observer) observer.disconnect();
        console.log("⛔ AutoClicker stopped.");
    }

    function addControlButton() {
        const btn = document.createElement('button');
        btn.innerText = 'Start FastClick';
        Object.assign(btn.style, {
            position: 'fixed',
            top: '50%',
            right: '20px',
            transform: 'translateY(-50%)',
            padding: '10px 15px',
            zIndex: '9999',
            fontSize: '14px',
            border: 'none',
            borderRadius: '8px',
            backgroundColor: '#007bff',
            color: 'white',
            cursor: 'pointer',
            boxShadow: '0 0 10px rgba(0,0,0,0.3)'
        });

        btn.onclick = function () {
            if (attackInterval) {
                stopAutoClicker();
                btn.innerText = 'Start FastClick';
                btn.style.backgroundColor = '#007bff';
            } else {
                startAutoClicker();
                btn.innerText = 'Stop FastClick';
                btn.style.backgroundColor = '#dc3545';
            }
        };

        document.body.appendChild(btn);
    }

    addControlButton();

    window.testBonus = function () {
        const testBtn = document.createElement('button');
        testBtn.className = 'test-claim-btn';
        testBtn.innerText = 'CLAIM FREE COINS';
        testBtn.style.marginTop = '10px';
        document.body.appendChild(testBtn);
        console.log('🧪 Test button created.');
    };

    window.autoClicker = { start: startAutoClicker, stop: stopAutoClicker };
})();
