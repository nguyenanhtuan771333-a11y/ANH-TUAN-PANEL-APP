// ========== TIẾNG BÍP ==========
function playBeep() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.frequency.value = 880;
        gainNode.gain.value = 0.2;
        oscillator.start();
        gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.2);
        oscillator.stop(audioCtx.currentTime + 0.2);
        if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch(e) { console.log("Web Audio not supported"); }
}

function attachBeepToAllClickables() {
    const clickableElements = document.querySelectorAll('button, .toggle-switch, .hitbox-chip, .tab-btn, .small-btn, .key-btn');
    clickableElements.forEach(el => {
        if (!el.hasAttribute('data-beep-attached')) {
            el.setAttribute('data-beep-attached', 'true');
            el.addEventListener('click', () => playBeep());
        }
    });
}

const observer = new MutationObserver(() => attachBeepToAllClickables());
observer.observe(document.body, { childList: true, subtree: true });

// ========== KEY VALIDATION ==========
function getCurrentDateInfo() {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const monthNames = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
    const monthCode = monthNames[now.getMonth()];
    return { day, month, fullDayCode: day+month, monthCode };
}

function validateKey(inputKey) {
    if(!inputKey) return { valid: false, type: null };
    const trimmed = inputKey.trim().toUpperCase();
    const { fullDayCode, monthCode } = getCurrentDateInfo();
    if(trimmed.startsWith('DAY-')) {
        const code = trimmed.substring(4);
        if(code === fullDayCode) return { valid: true, type: `DAY KEY · ${code}` };
    }
    else if(trimmed.startsWith('MONTH-')) {
        const monthPart = trimmed.substring(6);
        if(monthPart === monthCode) return { valid: true, type: `MONTH KEY · ${monthCode}` };
    }
    else if(trimmed === "DEMO666") return { valid: true, type: "DEMO ACCESS" };
    return { valid: false, type: null };
}

const keyOverlay = document.getElementById('keyOverlay');
const mainMenu = document.getElementById('mainMenu');
const licenseInput = document.getElementById('licenseKeyInput');
const validateBtn = document.getElementById('validateKeyBtn');
const errorMsgSpan = document.getElementById('keyErrorMsg');
const activeKeySpan = document.getElementById('activeKeyType');

function unlockMenu(keyTypeString) {
    activeKeySpan.innerText = `🔑 ${keyTypeString}`;
    keyOverlay.style.display = 'none';
    mainMenu.style.display = 'block';
    playBeep();
    initMenuInteractions();
    attachBeepToAllClickables();
    showToast('Access granted · RED PHANTOM ACTIVE');
}

validateBtn.addEventListener('click', () => {
    playBeep();
    const rawKey = licenseInput.value;
    if(!rawKey) {
        errorMsgSpan.innerText = "❌ Nhập key hợp lệ (DAY-xxxx hoặc MONTH-xxx)";
        return;
    }
    const validation = validateKey(rawKey);
    if(validation.valid) unlockMenu(validation.type);
    else {
        errorMsgSpan.innerText = "❌ Key sai! Dùng DAY-2304 (nếu hôm nay 23/04) hoặc MONTH-APR";
        playBeep();
    }
});
licenseInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') validateBtn.click(); });

// ========== MENU LOGIC ==========
let isMasterOn = true, isAimbotEnabled = true, fovActive = true, currentHitbox = 'Head';
let masterToggle, aimEnabledToggle, fovCircleToggle, fovPreview, hitboxChips, hitboxDisplaySpan;
let aimConfigSelect, aimMethodSelect, ignoreSelect, espToggle, skeletonToggle, infoToggle, boxStyleSelect, glowSelect;
let triggerToggle, autoShootToggle, noRecoilToggle, radarToggle, bhopToggle;
let opacitySelect, keybindSelect, notifToggle, saveBtn, loadBtn, resetBtn, toastMsg;

function setToggleState(el, state) { if(state) el.classList.add('active'); else el.classList.remove('active'); }

function updateMasterDependency() {
    const masterActive = isMasterOn && isAimbotEnabled;
    if(aimConfigSelect) aimConfigSelect.disabled = !isMasterOn;
    if(aimMethodSelect) aimMethodSelect.disabled = !isMasterOn;
    if(ignoreSelect) ignoreSelect.disabled = !isMasterOn;
    if(hitboxChips) hitboxChips.forEach(c => { c.style.opacity = isMasterOn ? '1' : '0.5'; c.style.pointerEvents = isMasterOn ? 'auto' : 'none'; });
}

function showToast(msg) { if(toastMsg) { toastMsg.innerText = `🔴 ${msg}`; setTimeout(() => { if(toastMsg.innerText.includes(msg)) toastMsg.innerText = '✅ Ready — red phantom active'; }, 2000); } }

function getConfig() {
    return {
        master: isMasterOn, aimEnabled: isAimbotEnabled, aimConfig: aimConfigSelect?.value,
        aimingMethod: aimMethodSelect?.value, fovCircle: fovActive, ignoreType: ignoreSelect?.value,
        hitbox: currentHitbox, esp: espToggle?.classList.contains('active'), skeleton: skeletonToggle?.classList.contains('active'),
        info: infoToggle?.classList.contains('active'), boxStyle: boxStyleSelect?.value, glow: glowSelect?.value,
        trigger: triggerToggle?.classList.contains('active'), autoShoot: autoShootToggle?.classList.contains('active'),
        noRecoil: noRecoilToggle?.classList.contains('active'), radar: radarToggle?.classList.contains('active'),
        bhop: bhopToggle?.classList.contains('active'), opacity: opacitySelect?.value, keybind: keybindSelect?.value,
        notifications: notifToggle?.classList.contains('active')
    };
}

function defaultConfig() {
    return { master: true, aimEnabled: true, aimConfig: 'Global', aimingMethod: 'Silent aimbot', fovCircle: true,
        ignoreType: 'Invisible, Knocked', hitbox: 'Head', esp: true, skeleton: false, info: true,
        boxStyle: '3D Bounding', glow: 'Red Glow', trigger: false, autoShoot: false, noRecoil: false,
        radar: true, bhop: false, opacity: '90%', keybind: 'Full', notifications: true };
}

function applyConfig(cfg) {
    isMasterOn = cfg.master; setToggleState(masterToggle, isMasterOn);
    isAimbotEnabled = cfg.aimEnabled; setToggleState(aimEnabledToggle, isAimbotEnabled);
    if(aimConfigSelect) aimConfigSelect.value = cfg.aimConfig;
    if(aimMethodSelect) aimMethodSelect.value = cfg.aimingMethod;
    fovActive = cfg.fovCircle; setToggleState(fovCircleToggle, fovActive);
    if(fovPreview) {
        if(fovActive) { fovPreview.style.border = '2px solid #ff4d4d'; fovPreview.style.boxShadow = '0 0 8px red'; fovPreview.style.background = 'rgba(255,0,0,0.15)'; }
        else { fovPreview.style.border = '1px solid #8a3a3a'; fovPreview.style.boxShadow = 'none'; fovPreview.style.background = '#1e0505'; }
    }
    if(ignoreSelect) ignoreSelect.value = cfg.ignoreType;
    currentHitbox = cfg.hitbox;
    if(hitboxChips) hitboxChips.forEach(chip => { if(chip.getAttribute('data-hit') === currentHitbox) chip.classList.add('active'); else chip.classList.remove('active'); });
    if(hitboxDisplaySpan) hitboxDisplaySpan.innerText = `Current: ${currentHitbox}`;
    setToggleState(espToggle, cfg.esp); setToggleState(skeletonToggle, cfg.skeleton); setToggleState(infoToggle, cfg.info);
    if(boxStyleSelect) boxStyleSelect.value = cfg.boxStyle; if(glowSelect) glowSelect.value = cfg.glow;
    setToggleState(triggerToggle, cfg.trigger); setToggleState(autoShootToggle, cfg.autoShoot); setToggleState(noRecoilToggle, cfg.noRecoil);
    setToggleState(radarToggle, cfg.radar); setToggleState(bhopToggle, cfg.bhop);
    if(opacitySelect) opacitySelect.value = cfg.opacity; if(keybindSelect) keybindSelect.value = cfg.keybind; setToggleState(notifToggle, cfg.notifications);
    updateMasterDependency();
    showToast('Config loaded');
}

function initMenuInteractions() {
    masterToggle = document.getElementById('masterToggle');
    aimEnabledToggle = document.getElementById('aimEnabledToggle');
    fovCircleToggle = document.getElementById('fovCircleToggle');
    fovPreview = document.getElementById('fovCirclePreview');
    hitboxChips = document.querySelectorAll('.hitbox-chip');
    hitboxDisplaySpan = document.getElementById('hitboxDisplay');
    aimConfigSelect = document.getElementById('aimConfigSelect');
    aimMethodSelect = document.getElementById('aimMethodSelect');
    ignoreSelect = document.getElementById('ignoreTypesSelect');
    espToggle = document.getElementById('espToggle');
    skeletonToggle = document.getElementById('skeletonToggle');
    infoToggle = document.getElementById('infoToggle');
    boxStyleSelect = document.getElementById('boxStyleSelect');
    glowSelect = document.getElementById('glowSelect');
    triggerToggle = document.getElementById('triggerToggle');
    autoShootToggle = document.getElementById('autoShootToggle');
    noRecoilToggle = document.getElementById('noRecoilToggle');
    radarToggle = document.getElementById('radarToggle');
    bhopToggle = document.getElementById('bhopToggle');
    opacitySelect = document.getElementById('opacitySelect');
    keybindSelect = document.getElementById('keybindSelect');
    notifToggle = document.getElementById('notifToggle');
    saveBtn = document.getElementById('saveConfigBtn');
    loadBtn = document.getElementById('loadConfigBtn');
    resetBtn = document.getElementById('resetConfigBtn');
    toastMsg = document.getElementById('toastMessage');

    masterToggle.addEventListener('click', () => { isMasterOn = !isMasterOn; setToggleState(masterToggle, isMasterOn); updateMasterDependency(); showToast(`Master ${isMasterOn ? 'ON' : 'OFF'}`); });
    aimEnabledToggle.addEventListener('click', () => { if(!isMasterOn) { showToast('Master is OFF'); return; } isAimbotEnabled = !isAimbotEnabled; setToggleState(aimEnabledToggle, isAimbotEnabled); updateMasterDependency(); showToast(`Aimbot ${isAimbotEnabled ? 'Enabled' : 'Disabled'}`); });
    fovCircleToggle.addEventListener('click', () => { fovActive = !fovActive; setToggleState(fovCircleToggle, fovActive); if(fovPreview) { if(fovActive) { fovPreview.style.border = '2px solid #ff4d4d'; fovPreview.style.boxShadow = '0 0 8px red'; fovPreview.style.background = 'rgba(255,0,0,0.15)'; } else { fovPreview.style.border = '1px solid #8a3a3a'; fovPreview.style.boxShadow = 'none'; fovPreview.style.background = '#1e0505'; } } showToast(`FOV circle ${fovActive ? 'visible' : 'hidden'}`); });
    hitboxChips.forEach(chip => { chip.addEventListener('click', () => { if(!isMasterOn) { showToast('Master off'); return; } hitboxChips.forEach(c => c.classList.remove('active')); chip.classList.add('active'); currentHitbox = chip.getAttribute('data-hit'); hitboxDisplaySpan.innerText = `Current: ${currentHitbox}`; showToast(`Hitbox: ${currentHitbox}`); }); });
    
    const togglePair = (el, name) => { if(el) el.addEventListener('click', () => { const state = !el.classList.contains('active'); setToggleState(el, state); showToast(`${name} ${state ? 'ON' : 'OFF'}`); }); };
    togglePair(espToggle, 'Enemy ESP'); togglePair(skeletonToggle, 'Skeleton'); togglePair(infoToggle, 'Distance+Health');
    togglePair(triggerToggle, 'Triggerbot'); togglePair(autoShootToggle, 'Auto Shoot'); togglePair(noRecoilToggle, 'No Recoil');
    togglePair(radarToggle, 'Radar'); togglePair(bhopToggle, 'BunnyHop'); togglePair(notifToggle, 'Notifications');
    
    saveBtn.addEventListener('click', () => { const cfg = getConfig(); localStorage.setItem('red_aim_config', JSON.stringify(cfg)); showToast('Config saved'); });
    loadBtn.addEventListener('click', () => { const raw = localStorage.getItem('red_aim_config'); if(raw) applyConfig(JSON.parse(raw)); else showToast('No saved data'); });
    resetBtn.addEventListener('click', () => { applyConfig(defaultConfig()); showToast('Reset to defaults'); });
    
    document.querySelectorAll('.tab-btn').forEach(btn => { btn.addEventListener('click', () => { document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active-panel')); document.getElementById(`panel-${btn.getAttribute('data-tab')}`).classList.add('active-panel'); }); });
    
    updateMasterDependency();
    setToggleState(masterToggle, true); setToggleState(aimEnabledToggle, true); setToggleState(fovCircleToggle, true);
    if(fovPreview) { fovPreview.style.border = '2px solid #ff4d4d'; fovPreview.style.boxShadow = '0 0 8px red'; }
    attachBeepToAllClickables();
}