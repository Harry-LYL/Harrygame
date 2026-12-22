// 《失色纪·修钟人》美术素材与手绘图标管理模块
// 负责预加载角色/生物/地标/插画资源，并提供全道具手绘水彩风 SVG 图标

const GameAssets = (() => {
    const manifest = {
        linduSprite:    'assets/char-lindu-sprite.png',
        linduPortrait:  'assets/char-lindu-portrait.jpg',
        chrysalis:      'assets/creature-chrysalis.png',
        ashCrow:        'assets/creature-ashcrow.png',
        paperSpider:    'assets/creature-paperspider.png',
        clockTower:     'assets/landmark-clocktower.png',
        bgStart:        'assets/bg-start.jpg',
        loreVignette:   'assets/lore-mother-child.jpg'
    };

    const images = {};
    const ready = {};

    Object.entries(manifest).forEach(([key, src]) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => { ready[key] = true; };
        img.onerror = () => { ready[key] = false; };
        img.src = src;
        images[key] = img;
    });

    function get(key) {
        return ready[key] && images[key] && images[key].naturalWidth > 0 ? images[key] : null;
    }

    // 17 种游戏内资源与合成道具的手绘水彩哥特风 SVG 图标
    const ITEM_SVGS = {
        stardustGrass: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 35 C19 25 14 18 9 11" stroke="#6F8C46" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M20 35 C20 23 20 14 21 7" stroke="#89A858" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M20 35 C22 25 26 18 31 12" stroke="#5E783A" stroke-width="2.3" stroke-linecap="round"/>
            <path d="M15 35 C17 32 23 32 26 35" stroke="#46582B" stroke-width="2" stroke-linecap="round"/>
            <circle cx="9" cy="10" r="2.3" fill="#FFE680"/>
            <circle cx="21" cy="6.5" r="2.8" fill="#FFD54F"/>
            <circle cx="31" cy="11.5" r="2.1" fill="#FFF0A8"/>
            <path d="M21 2.5 L21 4.5 M21 8.5 L21 10.5 M17 6.5 L19 6.5 M23 6.5 L25 6.5" stroke="#FFF4C2" stroke-width="1" stroke-linecap="round"/>
        </svg>`,

        morningDew: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="dewG" cx="38%" cy="35%" r="65%"><stop offset="0%" stop-color="#E3F4FF"/><stop offset="55%" stop-color="#6FA8F5"/><stop offset="100%" stop-color="#2D5DA1"/></radialGradient></defs>
            <path d="M20 5 C20 5 31 18 31 25 C31 31.2 26.1 36 20 36 C13.9 36 9 31.2 9 25 C9 18 20 5 20 5 Z" fill="url(#dewG)" stroke="#1E3A63" stroke-width="1.6"/>
            <ellipse cx="16.5" cy="22" rx="2.6" ry="4.5" transform="rotate(-18 16.5 22)" fill="rgba(255,255,255,0.65)"/>
            <circle cx="23.5" cy="28" r="1.6" fill="rgba(255,255,255,0.55)"/>
        </svg>`,

        charBranch: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 33 L18 22 L28 11 L33 7" stroke="#231D2E" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M18 22 L12 13" stroke="#2F273E" stroke-width="3" stroke-linecap="round"/>
            <path d="M23 16 L32 17" stroke="#2F273E" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M11 30 L17 24 M21 19 L27 13" stroke="#7A6A94" stroke-width="1.1" stroke-linecap="round" stroke-dasharray="2 3"/>
            <circle cx="33" cy="7" r="2" fill="#8C62B8" opacity="0.8"/>
        </svg>`,

        colorFruitRed: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="frR" cx="35%" cy="32%" r="65%"><stop offset="0%" stop-color="#F27A63"/><stop offset="60%" stop-color="#C2452D"/><stop offset="100%" stop-color="#6E1E14"/></radialGradient></defs>
            <path d="M20 11 C21 7 24 5 27 5" stroke="#5A4632" stroke-width="2" stroke-linecap="round"/>
            <path d="M20 10 C16 6 12 7 11 10 C14 11 17 11 20 10 Z" fill="#6F8C46" stroke="#2D3A1E" stroke-width="1"/>
            <circle cx="20" cy="23" r="11.5" fill="url(#frR)" stroke="#4A1510" stroke-width="1.6"/>
            <ellipse cx="16" cy="19" rx="3" ry="2" transform="rotate(-28 16 19)" fill="rgba(255,235,220,0.55)"/>
        </svg>`,

        colorFruitYellow: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="frY" cx="35%" cy="32%" r="65%"><stop offset="0%" stop-color="#FFF0A8"/><stop offset="58%" stop-color="#D4AE54"/><stop offset="100%" stop-color="#7D5E1F"/></radialGradient></defs>
            <path d="M20 11 C21 7 24 5 27 5" stroke="#5A4632" stroke-width="2" stroke-linecap="round"/>
            <path d="M20 10 C16 6 12 7 11 10 C14 11 17 11 20 10 Z" fill="#7D9650" stroke="#2D3A1E" stroke-width="1"/>
            <circle cx="20" cy="23" r="11.5" fill="url(#frY)" stroke="#5C4415" stroke-width="1.6"/>
            <ellipse cx="16" cy="19" rx="3" ry="2" transform="rotate(-28 16 19)" fill="rgba(255,252,235,0.65)"/>
        </svg>`,

        colorFruitBlue: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="frB" cx="35%" cy="32%" r="65%"><stop offset="0%" stop-color="#9BC5F8"/><stop offset="58%" stop-color="#4A7FBF"/><stop offset="100%" stop-color="#1E3B66"/></radialGradient></defs>
            <path d="M20 11 C21 7 24 5 27 5" stroke="#5A4632" stroke-width="2" stroke-linecap="round"/>
            <path d="M20 10 C16 6 12 7 11 10 C14 11 17 11 20 10 Z" fill="#5D8468" stroke="#24382B" stroke-width="1"/>
            <circle cx="20" cy="23" r="11.5" fill="url(#frB)" stroke="#182C4C" stroke-width="1.6"/>
            <ellipse cx="16" cy="19" rx="3" ry="2" transform="rotate(-28 16 19)" fill="rgba(235,246,255,0.6)"/>
        </svg>`,

        grayFluff: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M13 27 C8 27 6 22 9 18 C8 13 13 10 18 12 C21 8 28 9 29 15 C34 16 34 23 30 26 C29 30 23 31 20 29 C17 31 14 29 13 27 Z" fill="#B5B2BE" stroke="#4D4A58" stroke-width="1.6"/>
            <path d="M13 21 C16 17 22 17 25 20" stroke="#E2E0E8" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="9" cy="11" r="1.6" fill="#9A96A6"/>
            <circle cx="32" cy="11" r="1.2" fill="#9A96A6"/>
            <circle cx="28" cy="33" r="1.4" fill="#9A96A6"/>
        </svg>`,

        warmPigment: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="5" width="8" height="5" rx="1.5" fill="#9C7A4A" stroke="#3E2D1A" stroke-width="1.4"/>
            <path d="M16 10 L15 15 L10 23 C8.5 26 9.5 34 15 35 L25 35 C30.5 34 31.5 26 30 23 L25 15 L24 10 Z" fill="#F5E7C8" stroke="#4A3520" stroke-width="1.6"/>
            <path d="M11.5 24.5 C15 22.5 25 26 28.5 24.5 C29.5 28 28.5 33 24.5 33.5 L15.5 33.5 C11.5 33 10.5 28 11.5 24.5 Z" fill="#F5A63B"/>
            <circle cx="17" cy="29" r="1.5" fill="#FFF3C4"/>
            <circle cx="22.5" cy="27.5" r="1.1" fill="#FFF3C4"/>
        </svg>`,

        paperLantern: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 5 C17 3 23 3 23 5" stroke="#5A4532" stroke-width="1.8" stroke-linecap="round"/>
            <rect x="14" y="6" width="12" height="3" rx="1" fill="#5A4532"/>
            <polygon points="20,9 30,15 30,27 20,33 10,27 10,15" fill="#FFE6B0" stroke="#5A4532" stroke-width="1.6"/>
            <line x1="20" y1="9" x2="20" y2="33" stroke="#9C7A48" stroke-width="1"/>
            <circle cx="20" cy="21" r="5" fill="#FFB84D" opacity="0.65"/>
            <rect x="15" y="32.5" width="10" height="2.6" rx="1" fill="#5A4532"/>
            <line x1="20" y1="35" x2="20" y2="38.5" stroke="#C2452D" stroke-width="2" stroke-linecap="round"/>
        </svg>`,

        clearInk: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="15" y="6" width="10" height="5" rx="1.5" fill="#8C6E42" stroke="#282236" stroke-width="1.4"/>
            <rect x="10" y="13" width="20" height="21" rx="4.5" fill="#2A2B4A" stroke="#17162A" stroke-width="1.8"/>
            <path d="M12 18 H28 V31 C28 32 27 32.5 26 32.5 H14 C13 32.5 12 32 12 31 Z" fill="#465896"/>
            <rect x="14" y="19" width="12" height="7" rx="1.5" fill="#EDE0C4" stroke="#8C6E42" stroke-width="1"/>
            <path d="M16.5 22.5 H23.5" stroke="#2A2B4A" stroke-width="1.2" stroke-linecap="round"/>
        </svg>`,

        rainbowLiquid: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs><linearGradient id="rbG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#D94E3B"/><stop offset="50%" stop-color="#E5BC54"/><stop offset="100%" stop-color="#4A86D4"/></linearGradient></defs>
            <rect x="16" y="5" width="8" height="4.5" rx="1" fill="#C4A35A" stroke="#3D2B1A" stroke-width="1.4"/>
            <path d="M17 9.5 V15 L9.5 29 C8.5 31 10 35 13 35 H27 C30 35 31.5 31 30.5 29 L23 15 V9.5 Z" fill="#F6EFE0" stroke="#3B2B45" stroke-width="1.6"/>
            <path d="M12 25 H28 L29.5 29.5 C30 31.5 28.8 33.5 26.8 33.5 H13.2 C11.2 33.5 10 31.5 10.5 29.5 Z" fill="url(#rbG)"/>
            <circle cx="17" cy="29" r="1.4" fill="#FFF"/>
            <circle cx="23" cy="30.5" r="1.1" fill="#FFF"/>
        </svg>`,

        clockOil: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="oilG" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFF2B8"/><stop offset="55%" stop-color="#D6A942"/><stop offset="100%" stop-color="#7B5616"/></radialGradient></defs>
            <circle cx="20" cy="23" r="11" fill="url(#oilG)" stroke="#4A320C" stroke-width="1.8"/>
            <path d="M17 8 H23 V12.5 H17 Z" fill="#C4A35A" stroke="#4A320C" stroke-width="1.4"/>
            <circle cx="20" cy="23" r="5" fill="none" stroke="#4A320C" stroke-width="1.5"/>
            <path d="M20 16 V18 M20 28 V30 M13 23 H15 M25 23 H27 M15.2 18.2 L16.6 19.6 M23.4 26.4 L24.8 27.8 M24.8 18.2 L23.4 19.6 M16.6 26.4 L15.2 27.8" stroke="#4A320C" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="20" cy="23" r="1.8" fill="#4A320C"/>
        </svg>`,

        calmTea: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 11 C15 8 17 7 16 4 M23 11 C22 8 24 7 23 4" stroke="#A6C89E" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M9 16 H29 L27 29 C26.5 32 23.5 34 19 34 C14.5 34 11.5 32 11 29 Z" fill="#ECE3CE" stroke="#4A4238" stroke-width="1.7"/>
            <path d="M28.5 18 H31.5 C34 18 34.5 25 31 25.5 H27.5" stroke="#4A4238" stroke-width="1.8" stroke-linecap="round"/>
            <ellipse cx="19" cy="17.5" rx="8.5" ry="2.6" fill="#7FB576"/>
        </svg>`,

        charcoalPen: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 32 L13 22 L28 7 L33 12 L18 27 L9 32 Z" fill="#2A1C3D" stroke="#130B1F" stroke-width="1.6" stroke-linejoin="round"/>
            <path d="M24 11 L29 16" stroke="#D4AC4E" stroke-width="2.4"/>
            <circle cx="31" cy="9" r="2.6" fill="#D4AC4E" stroke="#4A3610" stroke-width="1"/>
            <path d="M9 32 L13 26 L15 28 Z" fill="#9A42E0"/>
            <circle cx="7.5" cy="33.5" r="2" fill="#B565F5" opacity="0.8"/>
        </svg>`,

        smokeBomb: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22 10 C24 6 28 6 30 8" stroke="#8C6E42" stroke-width="1.8" stroke-linecap="round"/>
            <circle cx="31" cy="8.5" r="2.2" fill="#E88B3C"/>
            <circle cx="19" cy="24" r="11" fill="#4C4B5C" stroke="#22202E" stroke-width="1.8"/>
            <path d="M13 21 C15 17 20 16 23 19" stroke="#9B99AD" stroke-width="2" stroke-linecap="round"/>
            <rect x="16.5" y="10.5" width="5" height="3.5" rx="1" fill="#7D7A8C" stroke="#22202E" stroke-width="1.2"/>
        </svg>`,

        rustyGear: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="20" cy="20" r="10" fill="#9E7B52" stroke="#47331D" stroke-width="2"/>
            <circle cx="20" cy="20" r="4" fill="#E8DFCE" stroke="#47331D" stroke-width="1.8"/>
            <path d="M20 5 V10 M20 30 V35 M5 20 H10 M30 20 H35 M9.5 9.5 L13 13 M27 27 L30.5 30.5 M30.5 9.5 L27 13 M13 27 L9.5 30.5" stroke="#7A5A36" stroke-width="3.2" stroke-linecap="round"/>
        </svg>`,

        tutorialOil: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="15" y="6" width="10" height="4" rx="1" fill="#8C6E42" stroke="#3E2D1A" stroke-width="1.4"/>
            <path d="M13 13 H27 L29 31 C29 33 27 35 24 35 H16 C13 35 11 33 11 31 Z" fill="#C49A48" stroke="#3E2D1A" stroke-width="1.6"/>
            <circle cx="20" cy="24" r="4.5" fill="#F7E6B7" stroke="#5A421A" stroke-width="1.2"/>
        </svg>`
    };

    function getItemIconSvg(itemId, fallbackColor = '#888') {
        if (ITEM_SVGS[itemId]) return ITEM_SVGS[itemId];
        return `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="20" cy="20" r="12" fill="${fallbackColor}" stroke="#2A2035" stroke-width="1.8"/>
            <circle cx="16" cy="16" r="3" fill="rgba(255,255,255,0.4)"/>
        </svg>`;
    }

    return { manifest, images, ready, get, getItemIconSvg };
})();
