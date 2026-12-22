// 《失色纪·修钟人》美术素材与手绘蘸水笔哥特水墨资产管理模块
// 负责预加载全部 26 项手绘蘸水笔排线 × 旧羊皮纸素材，并映射全部道具 PNG 图标

const GameAssets = (() => {
    const manifest = {
        // 角色与立绘
        linduSprite:       'assets/char-lindu-sprite.png',
        linduPortrait:     'assets/char-lindu-portrait.jpg',

        // 生物
        chrysalis:         'assets/creature-chrysalis.png',
        ashCrow:           'assets/creature-ashcrow.png',
        paperSpider:       'assets/creature-paperspider.png',

        // 地标与世界地表/装饰
        clockTower:        'assets/landmark-clocktower.png',
        bgTurf:            'assets/bg-turf.jpg',
        deadTree:          'assets/prop-dead-tree.png',
        clockGear:         'assets/prop-clock-gear.png',
        paperLantern:      'assets/prop-paper-lantern.png',

        // 世界资源道具
        stardustGrass:     'assets/prop-stardust-grass.png',
        morningDew:        'assets/prop-morning-dew.png',
        charBranch:        'assets/prop-char-branch.png',
        colorFruitRed:     'assets/prop-fruit-red.png',
        colorFruitYellow:  'assets/prop-fruit-yellow.png',
        colorFruitBlue:    'assets/prop-fruit-blue.png',
        grayFluff:         'assets/prop-gray-fluff.png',

        // 合成与炼金道具
        calmTea:           'assets/item-calm-tea.png',
        clockOil:          'assets/item-clock-oil.png',
        clearInk:          'assets/item-clear-ink.png',
        charcoalPen:       'assets/item-charcoal-pen.png',
        warmPigment:       'assets/item-warm-pigment.png',
        rainbowLiquid:     'assets/item-rainbow-liquid.png',
        smokeBomb:         'assets/item-smoke-bomb.png',

        // 现有主视觉与世界观插画
        bgStart:           'assets/bg-start.jpg',
        loreVignette:      'assets/lore-mother-child.jpg'
    };

    // 游戏内所有资源 ID / 合成道具 ID / 教程道具 ID / 别名 → assets/*.png 映射
    const ITEM_IMAGE_MAP = {
        // 基础资源
        stardustGrass:     'assets/prop-stardust-grass.png',
        morningDew:        'assets/prop-morning-dew.png',
        charBranch:        'assets/prop-char-branch.png',
        charBone:          'assets/prop-char-branch.png',
        colorFruitRed:     'assets/prop-fruit-red.png',
        redFruit:          'assets/prop-fruit-red.png',
        colorFruit:        'assets/prop-fruit-red.png',
        colorFruitYellow:  'assets/prop-fruit-yellow.png',
        yellowFruit:       'assets/prop-fruit-yellow.png',
        colorFruitBlue:    'assets/prop-fruit-blue.png',
        blueFruit:         'assets/prop-fruit-blue.png',
        grayFluff:         'assets/prop-gray-fluff.png',

        // 合成与炼金物品
        calmTea:           'assets/item-calm-tea.png',
        clockOil:          'assets/item-clock-oil.png',
        tutorialOil:       'assets/item-clock-oil.png',
        clearInk:          'assets/item-clear-ink.png',
        charcoalPen:       'assets/item-charcoal-pen.png',
        warmPigment:       'assets/item-warm-pigment.png',
        rainbowLiquid:     'assets/item-rainbow-liquid.png',
        smokeBomb:         'assets/item-smoke-bomb.png',
        paperLantern:      'assets/prop-paper-lantern.png',

        // 教程与遗物齿轮
        rustyGear:         'assets/prop-clock-gear.png',
        clockPiece:        'assets/prop-clock-gear.png',
        clockGear:         'assets/prop-clock-gear.png'
    };

    // Item ID → manifest key 别名（便于 Canvas 直接读取已加载 Image）
    const ITEM_KEY_ALIAS = {
        redFruit:     'colorFruitRed',
        yellowFruit:  'colorFruitYellow',
        blueFruit:    'colorFruitBlue',
        colorFruit:   'colorFruitRed',
        charBone:     'charBranch',
        tutorialOil:  'clockOil',
        rustyGear:    'clockGear',
        clockPiece:   'clockGear'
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
        const resolved = manifest[key] ? key : ITEM_KEY_ALIAS[key];
        if (!resolved) return null;
        return ready[resolved] && images[resolved] && images[resolved].naturalWidth > 0
            ? images[resolved]
            : null;
    }

    function getItemImageSrc(itemId) {
        return ITEM_IMAGE_MAP[itemId] || null;
    }

    function getItemImage(itemId) {
        return get(itemId);
    }

    // 未知道具兜底 SVG（仅当 itemId 无对应 PNG 时使用）
    function getFallbackSvg(itemId, fallbackColor = '#8B7355') {
        return `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="20" cy="20" r="12" fill="${fallbackColor}" stroke="#1E1713" stroke-width="2"/>
            <path d="M13 15 L25 27 M17 12 L27 22" stroke="rgba(24,18,14,0.35)" stroke-width="1.2"/>
            <circle cx="15.5" cy="15.5" r="2.6" fill="rgba(248,236,208,0.45)"/>
        </svg>`;
    }

    // 返回道具图标 HTML（优先使用手绘水墨透明 PNG，未知 ID 时平滑回退 SVG）
    function getItemIconHtml(itemId, fallbackColor = '#8B7355') {
        const src = getItemImageSrc(itemId);
        if (src) {
            return `<img class="ink-item-img" src="${src}" alt="" draggable="false">`;
        }
        return getFallbackSvg(itemId, fallbackColor);
    }

    // 保持旧接口签名兼容：优先返回 PNG <img>，无图时回退 SVG
    function getItemIconSvg(itemId, fallbackColor = '#8B7355') {
        return getItemIconHtml(itemId, fallbackColor);
    }

    return {
        manifest,
        images,
        ready,
        get,
        getItemImage,
        getItemImageSrc,
        getItemIconHtml,
        getItemIconSvg
    };
})();
