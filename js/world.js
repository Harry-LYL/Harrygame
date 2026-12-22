// 游戏世界 - 褪色界

class World {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        
        // 时间系统 (游戏内分钟)
        this.gameTime = 360; // 从早上6点开始
        this.day = 1;
        this.maxDays = 3;
        this.timeScale = 2; // 1秒现实时间 = 2分钟游戏时间
        
        // 教程模式标记
        this.isTutorial = false;
        
        // 资源节点
        this.resourceNodes = [];
        
        // 生物管理
        this.creatures = new CreatureManager();
        
        // 地图区域
        this.zones = [];
        
        // 古钟位置（为高耸手绘歪斜钟塔留出顶部空间）
        this.clockTower = { x: width - 190, y: 340 };
        this.clockPieces = [
            { x: 200, y: 300, found: false },
            { x: width / 2, y: height - 200, found: false },
            { x: width - 200, y: height / 2, found: false }
        ];

        // 地表平铺缓存与手绘环境装饰（枯树 / 地面排线碎石）
        this._turfPattern = null;
        this._turfPatternImg = null;
        this.decorTrees = [];
        this.groundTufts = [];
        
        // 环境效果
        this.saturationBoost = 0;
        this.saturationBoostTimer = 0;
        this.ambientParticleTimer = 0;
        
        // 无色王侵蚀
        this.erosionIntensity = 0;
        this.erosionWaveActive = false;
        
        // 刷怪系统
        this.spawnTimer = 25;      // 首次刷怪延迟25秒，避免游戏开始瞬间大量刷怪
        this.spawnInterval = 25;   // 白昼刷怪间隔（秒）
        this.waveSize = 1;         // 每次刷多少只
        
        // 初始化世界
        this.generateWorld();
    }
    
    generateWorld() {
        // 生成资源节点
        this.generateResources();

        // 生成确定性手绘蘸水笔哥特水墨枯树与地面排线纹理
        this.generateDecorProps();
        
        // 生成初始生物
        this.spawnInitialCreatures();
    }

    generateDecorProps() {
        // 确定性伪随机数（同一地图尺寸布局稳定，绝不闪烁）
        let seed = ((Math.floor(this.width) * 73856093) ^ (Math.floor(this.height) * 19349663) ^ 0x53484953) >>> 0;
        const rand = () => {
            seed = (seed + 0x6D2B79F5) >>> 0;
            let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };

        this.decorTrees = [];
        this.groundTufts = [];

        const mainSpawn = { x: 200, y: this.height / 2 };
        const centerSpawn = { x: this.width / 2, y: this.height / 2 };
        const targetTrees = Math.min(34, Math.max(18, Math.round((this.width * this.height) / 145000)));
        const maxAttempts = targetTrees * 22;

        for (let attempt = 0; attempt < maxAttempts && this.decorTrees.length < targetTrees; attempt++) {
            const x = 95 + rand() * (this.width - 190);
            const y = 145 + rand() * (this.height - 235);

            // 严格避开出生点、教程工坊中心、钟塔、碎片与全部资源节点
            if (Utils.distance(x, y, mainSpawn.x, mainSpawn.y) < 190) continue;
            if (Utils.distance(x, y, centerSpawn.x, centerSpawn.y) < 260) continue;
            if (Utils.distance(x, y, this.clockTower.x, this.clockTower.y) < 240) continue;

            let blocked = false;
            for (const p of this.clockPieces) {
                if (Utils.distance(x, y, p.x, p.y) < 130) { blocked = true; break; }
            }
            if (blocked) continue;

            for (const node of this.resourceNodes) {
                if (Utils.distance(x, y, node.x, node.y) < 95) { blocked = true; break; }
            }
            if (blocked) continue;

            for (const tree of this.decorTrees) {
                if (Utils.distance(x, y, tree.x, tree.y) < 185) { blocked = true; break; }
            }
            if (blocked) continue;

            this.decorTrees.push({
                x,
                y,
                scale: 0.72 + rand() * 0.46, // 0.72 – 1.18
                flip: rand() < 0.5,
                swayPhase: rand() * Math.PI * 2
            });
        }

        // 按 y 轴从远到近排序，保持纵深层次自然
        this.decorTrees.sort((a, b) => a.y - b.y);

        // 生成手绘排线草簇与碎石小点
        const tuftCount = Math.min(110, Math.max(60, Math.round((this.width * this.height) / 42000)));
        for (let i = 0; i < tuftCount; i++) {
            this.groundTufts.push({
                x: 40 + rand() * (this.width - 80),
                y: 40 + rand() * (this.height - 80),
                kind: rand() < 0.58 ? 'tuft' : (rand() < 0.55 ? 'pebble' : 'hatch'),
                scale: 0.7 + rand() * 0.65,
                flip: rand() < 0.5 ? -1 : 1,
                angle: (rand() - 0.5) * 0.45
            });
        }
    }
    
    generateResources() {
        const nodeCount = 30;
        
        // 星尘草 - 草地区域
        for (let i = 0; i < 8; i++) {
            this.resourceNodes.push(new ResourceNode(
                'STARDUST_GRASS',
                Utils.random(100, this.width - 100),
                Utils.random(this.height / 2, this.height - 100)
            ));
        }
        
        // 晨露珠 - 石地区域
        for (let i = 0; i < 6; i++) {
            this.resourceNodes.push(new ResourceNode(
                'MORNING_DEW',
                Utils.random(100, this.width / 2),
                Utils.random(100, this.height / 2)
            ));
        }
        
        // 炭骨枝 - 枯树
        for (let i = 0; i < 5; i++) {
            this.resourceNodes.push(new ResourceNode(
                'CHAR_BRANCH',
                Utils.random(this.width / 2, this.width - 100),
                Utils.random(100, this.height - 100)
            ));
        }
        
        // 彩实 - 彩叶木
        const fruitTypes = ['COLOR_FRUIT_RED', 'COLOR_FRUIT_YELLOW', 'COLOR_FRUIT_BLUE'];
        for (let i = 0; i < 9; i++) {
            this.resourceNodes.push(new ResourceNode(
                fruitTypes[i % 3],
                Utils.random(100, this.width - 100),
                Utils.random(100, this.height - 100)
            ));
        }
        
        // 灰絮 - 灰雾地带边缘
        for (let i = 0; i < 4; i++) {
            this.resourceNodes.push(new ResourceNode(
                'GRAY_FLUFF',
                Utils.random(this.width * 0.6, this.width - 50),
                Utils.random(50, this.height * 0.4)
            ));
        }
    }
    
    spawnInitialCreatures() {
        // 鸣蛹
        this.creatures.spawn('chrysalis', 300, 400);
        this.creatures.spawn('chrysalis', this.width - 300, 300);
        
        // 灰烬鸦
        this.creatures.spawn('ashCrow', this.width / 2, 200, this.day);
        this.creatures.spawn('ashCrow', this.width - 200, this.height / 2, this.day);
        
        // 纸络蛛 - 守卫钟塔
        this.creatures.spawn('paperSpider', this.clockTower.x - 80, this.clockTower.y + 100, this.day);
        this.creatures.spawn('paperSpider', this.clockTower.x + 80, this.clockTower.y + 100, this.day);
    }
    
    update(dt, player) {
        // 教程模式：跳过大部分更新
        if (this.isTutorial) {
            // 仅更新资源节点（用于教程采集）
            for (const node of this.resourceNodes) {
                node.update(dt, this.gameTime);
            }
            // 更新教程古钟动画（glowTimer 需要每帧递增才有脉动光晕）
            if (this.tutorialClock && typeof this.tutorialClock.update === 'function') {
                this.tutorialClock.update(dt, this.gameTime);
            }
            return null;
        }
        
        // 更新时间
        this.updateTime(dt);
        
        // 更新资源节点
        for (const node of this.resourceNodes) {
            node.update(dt, this.gameTime);
        }
        
        // 更新生物
        this.creatures.update(dt, player, this);
        
        // 刷怪
        this.updateSpawns(dt, player);
        
        // 更新环境效果
        this.updateEnvironment(dt, player);
        
        // 检查古钟碎片
        this.checkClockPieces(player);
        
        // 夜晚无色王侵蚀
        this.updateErosion(dt, player);
        
        // 检查胜利条件
        if (player.clockOilUsed >= 3 && this.day <= this.maxDays) {
            return 'victory';
        }
        
        // 检查失败条件
        if (this.day > this.maxDays) {
            return 'timeout';
        }
        
        return null;
    }
    
    updateTime(dt) {
        this.gameTime += dt * this.timeScale;
        
        // 一天1440分钟 (24小时)
        if (this.gameTime >= 1440) {
            this.gameTime = 0;
            this.day++;
            
            // 新的一天，重置一些状态
            this.onNewDay();
        }
    }
    
    onNewDay() {
        // 增加侵蚀强度
        this.erosionIntensity = Math.min(1, this.erosionIntensity + 0.3);
        
        // 可能生成新的敌对生物
        if (this.day >= 2) {
            this.creatures.spawn('ashCrow', 
                Utils.random(100, this.width - 100),
                Utils.random(100, this.height - 100),
                this.day
            );
        }
        
        if (this.day >= 3) {
            this.creatures.spawn('paperSpider',
                Utils.random(this.width / 2, this.width - 100),
                Utils.random(100, this.height / 2),
                this.day
            );
        }
    }
    
    updateEnvironment(dt, player) {
        // 饱和度提升效果
        if (this.saturationBoostTimer > 0) {
            this.saturationBoostTimer -= dt * 1000;
            if (this.saturationBoostTimer <= 0) {
                this.saturationBoost = 0;
            }
        }
        
        // 环境粒子
        this.ambientParticleTimer += dt;
        if (this.ambientParticleTimer > 0.5) {
            this.ambientParticleTimer = 0;
            this.emitAmbientParticle(player);
        }
    }
    
    emitAmbientParticle(player) {
        const hour = Math.floor((this.gameTime % 1440) / 60);
        const period = Utils.getTimePeriod(hour);
        
        if (period === 'dusk') {
            // 黄昏金色粒子
            if (Utils.chance(0.3)) {
                Particles.emit({
                    x: player.x + Utils.random(-200, 200),
                    y: player.y + Utils.random(-200, 200),
                    count: 1,
                    speed: 0.5,
                    life: 2,
                    size: 6,
                    color: '#FFD700',
                    type: 'sparkle',
                    gravity: -0.2
                });
            }
        } else if (period === 'night') {
            // 夜晚灰色粒子
            if (Utils.chance(0.2)) {
                Particles.emit({
                    x: player.x + Utils.random(-150, 150),
                    y: player.y + Utils.random(-150, 150),
                    count: 1,
                    speed: 0.3,
                    life: 1.5,
                    size: 8,
                    color: '#606060',
                    type: 'circle',
                    gravity: 0.5
                });
            }
        }
    }
    
    updateErosion(dt, player) {
        const hour = Math.floor((this.gameTime % 1440) / 60);
        const period = Utils.getTimePeriod(hour);
        
        if (period === 'night') {
            // 侵蚀波
            if (!this.erosionWaveActive && hour >= 18) {
                this.erosionWaveActive = true;
                this.startErosionWave(player);
            }
            
            // 持续侵蚀伤害
            if (this.erosionWaveActive) {
                let protected_ = false;
                for (const item of player.placedItems) {
                    if (item.type === 'paperLantern' && 
                        player.distanceTo(item.x, item.y) < item.lightRadius) {
                        protected_ = true;
                        break;
                    }
                }
                
                if (!protected_) {
                    // 伤害系数限制在合理范围：第1日0.4，第2日0.6，第3日0.8
                    const dayScale = 0.3 + this.day * 0.15;
                    const damage = dayScale * this.erosionIntensity * dt;
                    player.addStat('color', -damage);
                    player.addStat('ink', -damage * 0.5);
                }
            }
        } else {
            this.erosionWaveActive = false;
        }
    }
    
    startErosionWave(player) {
        // 屏幕边缘侵蚀效果
        Particles.emit({
            x: player.x,
            y: player.y,
            count: 20,
            spreadX: 300,
            spreadY: 300,
            speed: 0.5,
            life: 3,
            size: 30,
            color: '#404040',
            type: 'watercolor',
            gravity: 0
        });
        
        GameAudio.playWarning();
    }
    
    checkClockPieces(player) {
        for (const piece of this.clockPieces) {
            if (!piece.found && player.distanceTo(piece.x, piece.y) < 50) {
                piece.found = true;
                player.clockPieces++;
                
                // 特效
                Particles.emitWatercolorSpread(piece.x, piece.y, '#C4A35A');
                GameAudio.playClockPieceFound();
                
                // 显示提示
                if (window.game && window.game.ui) {
                    window.game.ui.showDialog(`找到了古钟碎片！(${player.clockPieces}/3)`);
                }
            }
        }
    }
    
    temporarySaturationBoost(duration) {
        this.saturationBoost = 0.3;
        this.saturationBoostTimer = duration;
    }
    
    getResourceAt(x, y, range = 50) {
        for (const node of this.resourceNodes) {
            if (!node.collected && node.interactable && node.isPlayerNear(x, y, range)) {
                return node;
            }
        }
        return null;
    }
    
    updateSpawns(dt, player) {
        const period = this.getCurrentPeriod();

        // 按时段设定间隔和波规模
        if (period === 'night') {
            this.spawnInterval = 15;
            this.waveSize = 2;
        } else if (period === 'dusk') {
            this.spawnInterval = 20;
            this.waveSize = 1;
        } else {
            this.spawnInterval = 30;
            this.waveSize = 1;
        }

        this.spawnTimer -= dt;
        if (this.spawnTimer > 0) return;
        this.spawnTimer = this.spawnInterval;

        // 统计当前存活的敌对生物数量
        const maxCrows   = period === 'night' ? 6 : 4;
        const maxSpiders = period === 'night' ? 5 : 3;
        let crowCount   = 0;
        let spiderCount = 0;
        for (const c of this.creatures.creatures) {
            if (c instanceof AshCrow   && c.alive) crowCount++;
            if (c instanceof PaperSpider && c.alive) spiderCount++;
        }

        // 在玩家附近随机边缘刷怪（距玩家 400-700px）
        for (let i = 0; i < this.waveSize; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist  = 400 + Math.random() * 300;
            const sx = Utils.clamp(player.x + Math.cos(angle) * dist, 60, this.width  - 60);
            const sy = Utils.clamp(player.y + Math.sin(angle) * dist, 60, this.height - 60);

            // 优先刷灰烬鸦，数量超上限则刷纸络蛛
            if (crowCount < maxCrows) {
                this.creatures.spawn('ashCrow', sx, sy, this.day);
                crowCount++;
                // 出现粒子提示
                Particles && Particles.emit({
                    x: sx, y: sy, count: 8, speed: 1.5, life: 0.8,
                    size: 10, color: '#3A3A4E', type: 'circle', gravity: -1
                });
            } else if (spiderCount < maxSpiders) {
                this.creatures.spawn('paperSpider', sx, sy, this.day);
                spiderCount++;
                Particles && Particles.emit({
                    x: sx, y: sy, count: 8, speed: 1, life: 0.8,
                    size: 12, color: '#C0C0C0', type: 'circle', gravity: -0.5
                });
            }
        }
    }

    getCurrentPeriod() {
        const hour = Math.floor((this.gameTime % 1440) / 60);
        return Utils.getTimePeriod(hour);
    }
    
    getCurrentHour() {
        return Math.floor((this.gameTime % 1440) / 60);
    }
    
    draw(ctx, player) {
        // 绘制无缝羊皮纸地表与时段氛围层
        this.drawBackground(ctx, player);
        
        // 绘制枯树与手绘地面细节
        this.drawGroundDetails(ctx);
        
        // 绘制古钟碎片（非教程模式）
        if (!this.isTutorial) {
            this.drawClockPieceHints(ctx, player);
        }
        
        // 绘制资源节点
        for (const node of this.resourceNodes) {
            node.draw(ctx, player);
        }
        
        // 绘制生物
        this.creatures.draw(ctx);
        
        // 绘制钟塔（教程模式绘制教程古钟）
        if (this.isTutorial) {
            if (this.tutorialClock && typeof this.tutorialClock.draw === 'function') {
                this.tutorialClock.draw(ctx, player);
            }
        } else {
            this.drawClockTower(ctx, player);
        }
        
        // 绘制环境覆盖层
        this.drawEnvironmentOverlay(ctx, player);
    }
    
    drawBackground(ctx, player) {
        const period = this.getCurrentPeriod();
        const turfImg = (typeof GameAssets !== 'undefined') ? GameAssets.get('bgTurf') : null;

        // 1. 世界坐标系无缝平铺手绘蘸水笔羊皮纸墨线地表
        if (turfImg) {
            if (this._turfPatternImg !== turfImg) {
                this._turfPattern = ctx.createPattern(turfImg, 'repeat');
                this._turfPatternImg = turfImg;
            }
            ctx.fillStyle = this._turfPattern || '#C8BFA8';
            ctx.fillRect(0, 0, this.width, this.height);
        } else {
            const fallbackGrad = ctx.createLinearGradient(0, 0, 0, this.height);
            fallbackGrad.addColorStop(0, '#D2C8B2');
            fallbackGrad.addColorStop(0.5, '#C4B9A1');
            fallbackGrad.addColorStop(1, '#B3A78E');
            ctx.fillStyle = fallbackGrad;
            ctx.fillRect(0, 0, this.width, this.height);
        }

        // 2. 极克制的区域淡彩晕染（衬托草地/石地/灰雾生态区）
        this.drawWatercolorLayer(ctx);

        // 3. 昼夜时段大气罩色
        if (period === 'day') {
            const dayWash = ctx.createLinearGradient(0, 0, 0, this.height);
            dayWash.addColorStop(0, 'rgba(238, 224, 192, 0.14)');
            dayWash.addColorStop(1, 'rgba(182, 164, 134, 0.12)');
            ctx.fillStyle = dayWash;
            ctx.fillRect(0, 0, this.width, this.height);
        } else if (period === 'dusk') {
            const duskWash = ctx.createLinearGradient(0, 0, 0, this.height);
            duskWash.addColorStop(0, 'rgba(136, 78, 38, 0.30)');
            duskWash.addColorStop(0.55, 'rgba(102, 58, 34, 0.34)');
            duskWash.addColorStop(1, 'rgba(58, 36, 26, 0.42)');
            ctx.fillStyle = duskWash;
            ctx.fillRect(0, 0, this.width, this.height);
        } else {
            const nightWash = ctx.createLinearGradient(0, 0, 0, this.height);
            nightWash.addColorStop(0, 'rgba(18, 16, 28, 0.58)');
            nightWash.addColorStop(0.5, 'rgba(13, 12, 22, 0.64)');
            nightWash.addColorStop(1, 'rgba(9, 8, 16, 0.72)');
            ctx.fillStyle = nightWash;
            ctx.fillRect(0, 0, this.width, this.height);
        }

        // 4. 情绪饱和度影响（惊悸/不安时泛出铅灰墨雾）
        if (player.emotionState === 'fear') {
            ctx.fillStyle = 'rgba(72, 70, 76, 0.24)';
            ctx.fillRect(0, 0, this.width, this.height);
        } else if (player.emotionState === 'anxious') {
            ctx.fillStyle = 'rgba(86, 80, 76, 0.12)';
            ctx.fillRect(0, 0, this.width, this.height);
        }

        // 5. 暖阳颜料临时饱和度暖金加成
        if (this.saturationBoost > 0) {
            ctx.fillStyle = `rgba(238, 192, 92, ${this.saturationBoost * 0.16})`;
            ctx.fillRect(0, 0, this.width, this.height);
        }

        // 6. 世界边界手绘墨晕暗角边框
        const edgeSize = 110;
        const edges = [
            { x0: 0, y0: 0, x1: 0, y1: edgeSize, rx: 0, ry: 0, rw: this.width, rh: edgeSize },
            { x0: 0, y0: this.height, x1: 0, y1: this.height - edgeSize, rx: 0, ry: this.height - edgeSize, rw: this.width, rh: edgeSize },
            { x0: 0, y0: 0, x1: edgeSize, y1: 0, rx: 0, ry: 0, rw: edgeSize, rh: this.height },
            { x0: this.width, y0: 0, x1: this.width - edgeSize, y1: 0, rx: this.width - edgeSize, ry: 0, rw: edgeSize, rh: this.height }
        ];
        for (const e of edges) {
            const g = ctx.createLinearGradient(e.x0, e.y0, e.x1, e.y1);
            g.addColorStop(0, 'rgba(18, 14, 11, 0.56)');
            g.addColorStop(0.55, 'rgba(24, 18, 14, 0.16)');
            g.addColorStop(1, 'rgba(24, 18, 14, 0)');
            ctx.fillStyle = g;
            ctx.fillRect(e.rx, e.ry, e.rw, e.rh);
        }
    }
    
    drawWatercolorLayer(ctx) {
        // 模拟老羊皮纸上的淡彩地形晕斑
        ctx.save();
        ctx.globalAlpha = 0.08;
        
        const patches = [
            { x: 240, y: this.height * 0.72, r: 240, color: '#6E7A3E' },
            { x: this.width - 240, y: 260, r: 220, color: '#8A4834' },
            { x: this.width * 0.52, y: this.height - 200, r: 260, color: '#B5944E' },
            { x: 280, y: 260, r: 200, color: '#4B6988' }
        ];
        
        for (const patch of patches) {
            const gradient = ctx.createRadialGradient(
                patch.x, patch.y, 0,
                patch.x, patch.y, patch.r
            );
            const rgb = Utils.hexToRgb(patch.color);
            gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.55)`);
            gradient.addColorStop(0.65, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.18)`);
            gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(patch.x, patch.y, patch.r, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    drawGroundDetails(ctx) {
        // 1. 手绘蘸水笔排线草丛与碎石纹理
        ctx.save();
        ctx.strokeStyle = 'rgba(38, 30, 22, 0.28)';
        ctx.fillStyle = 'rgba(42, 34, 26, 0.18)';
        ctx.lineCap = 'round';
        ctx.lineWidth = 1.2;

        for (const item of this.groundTufts) {
            ctx.save();
            ctx.translate(item.x, item.y);
            ctx.rotate(item.angle);
            ctx.scale(item.flip * item.scale, item.scale);

            if (item.kind === 'tuft') {
                ctx.beginPath();
                ctx.moveTo(-4, 0);
                ctx.quadraticCurveTo(-7, -8, -9, -13);
                ctx.moveTo(0, 0);
                ctx.quadraticCurveTo(1, -9, 3, -15);
                ctx.moveTo(4, 0);
                ctx.quadraticCurveTo(7, -6, 10, -10);
                ctx.stroke();
            } else if (item.kind === 'pebble') {
                ctx.beginPath();
                ctx.ellipse(0, 0, 5.5, 3, 0.15, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.ellipse(7.5, 2.5, 2.6, 1.5, -0.2, 0, Math.PI * 2);
                ctx.stroke();
            } else {
                // 交叉排线笔触
                ctx.beginPath();
                ctx.moveTo(-9, -2); ctx.lineTo(7, 3);
                ctx.moveTo(-6, 3);  ctx.lineTo(9, -1);
                ctx.moveTo(-3, 5);  ctx.lineTo(5, 1);
                ctx.stroke();
            }
            ctx.restore();
        }
        ctx.restore();

        // 2. 确定性分布的手绘蘸水笔扭曲枯树（prop-dead-tree.png）
        const treeImg = (typeof GameAssets !== 'undefined') ? GameAssets.get('deadTree') : null;
        if (treeImg && this.decorTrees.length > 0) {
            const tSec = Date.now() / 1000;
            for (const tree of this.decorTrees) {
                const drawH = 172 * tree.scale;
                const drawW = drawH * (treeImg.naturalWidth / treeImg.naturalHeight);
                const sway = Math.sin(tSec * 0.85 + tree.swayPhase) * 0.016;

                ctx.save();
                ctx.translate(tree.x, tree.y);

                // 树根接地墨影
                ctx.fillStyle = 'rgba(18, 13, 10, 0.28)';
                ctx.beginPath();
                ctx.ellipse(0, 3, drawW * 0.35, drawW * 0.11, 0, 0, Math.PI * 2);
                ctx.fill();

                // 以树根为轴心轻摇 + 水平镜像变化
                ctx.rotate(sway);
                if (tree.flip) ctx.scale(-1, 1);
                ctx.drawImage(treeImg, -drawW / 2, -drawH + 6, drawW, drawH);

                ctx.restore();
            }
        }
    }
    
    drawClockPieceHints(ctx, player) {
        const gearImg = (typeof GameAssets !== 'undefined') ? GameAssets.get('clockGear') : null;
        const tSec = Date.now() / 1000;

        for (const piece of this.clockPieces) {
            if (piece.found) continue;
            
            const dist = player.distanceTo(piece.x, piece.y);
            if (dist >= 440) continue;

            // 越接近越清晰；220px 内完全显现并伴随古铜脉动光晕
            const proximity = Utils.clamp(1 - (dist - 160) / 280, 0.22, 1);
            const nearFactor = dist < 240 ? Utils.clamp(1 - dist / 240, 0, 1) : 0;
            const pulse = 0.5 + 0.5 * Math.sin(tSec * 2.6 + piece.x * 0.01);

            ctx.save();
            ctx.translate(piece.x, piece.y);

            // 遗物微光（接近时浮现古铜金辉）
            const haloR = 30 + nearFactor * 26 + pulse * 6;
            const haloAlpha = (0.14 + nearFactor * 0.34) * (0.75 + pulse * 0.25);
            const gradient = ctx.createRadialGradient(0, 0, 2, 0, 0, haloR);
            gradient.addColorStop(0, `rgba(236, 198, 110, ${haloAlpha})`);
            gradient.addColorStop(0.55, `rgba(194, 148, 66, ${haloAlpha * 0.42})`);
            gradient.addColorStop(1, 'rgba(194, 148, 66, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(0, 0, haloR, 0, Math.PI * 2);
            ctx.fill();

            if (gearImg) {
                const drawH = 44;
                const drawW = drawH * (gearImg.naturalWidth / gearImg.naturalHeight);
                const bobY = Math.sin(tSec * 2.1 + piece.x) * 2.5;
                const rot = Math.sin(tSec * 1.1 + piece.y) * 0.14;

                // 地面软阴影
                ctx.fillStyle = `rgba(18, 13, 10, ${0.30 * proximity})`;
                ctx.beginPath();
                ctx.ellipse(0, 17, 18, 6, 0, 0, Math.PI * 2);
                ctx.fill();

                ctx.save();
                ctx.globalAlpha = proximity;
                ctx.translate(0, bobY);
                ctx.rotate(rot);
                ctx.drawImage(gearImg, -drawW / 2, -drawH / 2, drawW, drawH);
                ctx.restore();

                // 靠近时微弱金色星芒点缀
                if (nearFactor > 0.1) {
                    ctx.save();
                    ctx.globalAlpha = nearFactor * (0.45 + pulse * 0.45);
                    ctx.fillStyle = '#F7DF9B';
                    for (let i = 0; i < 3; i++) {
                        const a = tSec * 1.3 + i * (Math.PI * 2 / 3);
                        const sx = Math.cos(a) * 24;
                        const sy = Math.sin(a) * 16 - 4;
                        ctx.beginPath();
                        ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.restore();
                }
            } else if (dist < 220) {
                const alpha = 0.35 * (1 - dist / 220);
                ctx.rotate(tSec);
                ctx.strokeStyle = `rgba(196, 163, 90, ${alpha * 2})`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, 15, 0, Math.PI * 2);
                ctx.stroke();
                for (let i = 0; i < 8; i++) {
                    const angle = (i / 8) * Math.PI * 2;
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(angle) * 12, Math.sin(angle) * 12);
                    ctx.lineTo(Math.cos(angle) * 20, Math.sin(angle) * 20);
                    ctx.stroke();
                }
            }

            ctx.restore();
        }
    }
    
    drawClockTower(ctx, player) {
        const x = this.clockTower.x;
        const y = this.clockTower.y;
        const towerImg = (typeof GameAssets !== 'undefined') ? GameAssets.get('clockTower') : null;
        
        ctx.save();
        ctx.translate(x, y);

        if (towerImg) {
            // 宏伟比例：与 102px 林渡形成约 3.8:1 的手绘地标压迫感
            const drawW = 168;
            const drawH = drawW * (towerImg.naturalHeight / towerImg.naturalWidth); // ~386px
            const drawX = -drawW / 2;
            const drawY = 96 - drawH; // 塔基稳落在 y + 96

            // 右侧墙面表盘实测中心（landmark-clocktower.png 244x560 → (0.6397, 0.4432)）
            const dialX = drawX + drawW * 0.6397;
            const dialY = drawY + drawH * 0.4432;

            // 地面厚重墨迹投影
            ctx.fillStyle = 'rgba(18, 13, 10, 0.38)';
            ctx.beginPath();
            ctx.ellipse(0, 88, 76, 24, 0, 0, Math.PI * 2);
            ctx.fill();

            // 柔和古铜雾光（随修复进度 0→3 逐渐温暖明亮）
            const tSec = Date.now() / 1000;
            const repairLevel = Math.max(0, Math.min(3, player.clockOilUsed || 0));
            const pulse = 1 + Math.sin(tSec * 1.5) * 0.06;
            const mistR = (84 + repairLevel * 28) * pulse;
            const mistAlpha = 0.10 + repairLevel * 0.11;
            const mistGrad = ctx.createRadialGradient(dialX, dialY, 8, dialX, dialY, mistR);
            mistGrad.addColorStop(0, `rgba(238, 204, 124, ${mistAlpha})`);
            mistGrad.addColorStop(0.55, `rgba(188, 146, 72, ${mistAlpha * 0.38})`);
            mistGrad.addColorStop(1, 'rgba(188, 146, 72, 0)');
            ctx.fillStyle = mistGrad;
            ctx.beginPath();
            ctx.arc(dialX, dialY, mistR, 0, Math.PI * 2);
            ctx.fill();

            // 手绘蘸水笔哥特水墨歪斜古钟塔
            ctx.drawImage(towerImg, drawX, drawY, drawW, drawH);

            // 修复后表盘内暖烛光晕
            if (repairLevel > 0) {
                const faceGlow = ctx.createRadialGradient(dialX, dialY, 2, dialX, dialY, drawW * 0.21);
                faceGlow.addColorStop(0, `rgba(248, 224, 156, ${0.18 + repairLevel * 0.09})`);
                faceGlow.addColorStop(1, 'rgba(235, 194, 102, 0)');
                ctx.fillStyle = faceGlow;
                ctx.beginPath();
                ctx.arc(dialX, dialY, drawW * 0.21, 0, Math.PI * 2);
                ctx.fill();
            }

            // 右侧墙面等距透视动态锻铁指针（minute: 0.19*drawW, hour: 0.13*drawW）
            const repairFrac = repairLevel / 3;
            const liveSpin = repairLevel > 0
                ? tSec * (0.28 * repairLevel)
                : Math.sin(tSec * 2.1) * 0.05;
            const hourAngle = repairFrac * Math.PI * 2 - Math.PI / 2 + liveSpin * 0.16;
            const minuteAngle = repairFrac * Math.PI * 2 * 3 - Math.PI / 2 + liveSpin;

            const handPt = (a, L) => {
                const dx = Math.cos(a) * L * 0.86;
                const dy = Math.sin(a) * L - dx * 0.16;
                return { x: dialX + dx, y: dialY + dy };
            };

            const hourTip = handPt(hourAngle, drawW * 0.13);
            const minTip  = handPt(minuteAngle, drawW * 0.19);
            const hourTail = handPt(hourAngle + Math.PI, drawW * 0.03);
            const minTail  = handPt(minuteAngle + Math.PI, drawW * 0.04);

            ctx.lineCap = 'round';

            // 指针表盘落影
            ctx.strokeStyle = 'rgba(26, 19, 13, 0.36)';
            ctx.lineWidth = 4.2;
            ctx.beginPath();
            ctx.moveTo(hourTail.x + 1.1, hourTail.y + 1.4);
            ctx.lineTo(hourTip.x + 1.1, hourTip.y + 1.4);
            ctx.stroke();

            ctx.lineWidth = 3.0;
            ctx.beginPath();
            ctx.moveTo(minTail.x + 1.1, minTail.y + 1.4);
            ctx.lineTo(minTip.x + 1.1, minTip.y + 1.4);
            ctx.stroke();

            // 锻铁时针（深黑铁廓 + 暗棕金属脊）
            ctx.strokeStyle = '#17120F';
            ctx.lineWidth = 4.0;
            ctx.beginPath();
            ctx.moveTo(hourTail.x, hourTail.y);
            ctx.lineTo(hourTip.x, hourTip.y);
            ctx.stroke();
            ctx.strokeStyle = '#4B3E33';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(dialX, dialY);
            ctx.lineTo(hourTip.x, hourTip.y);
            ctx.stroke();

            // 锻铁分针
            ctx.strokeStyle = '#17120F';
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.moveTo(minTail.x, minTail.y);
            ctx.lineTo(minTip.x, minTip.y);
            ctx.stroke();
            ctx.strokeStyle = '#625243';
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.moveTo(dialX, dialY);
            ctx.lineTo(minTip.x, minTip.y);
            ctx.stroke();

            // 中心黄铜轴钉
            ctx.fillStyle = '#18120D';
            ctx.beginPath();
            ctx.arc(dialX, dialY, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#CFA24E';
            ctx.beginPath();
            ctx.arc(dialX, dialY, 2.7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#F7E5B4';
            ctx.beginPath();
            ctx.arc(dialX - 0.8, dialY - 0.8, 0.9, 0, Math.PI * 2);
            ctx.fill();

            // 塔基下方炭墨羊皮纸修复进度牌
            const pillW = 78;
            const pillH = 24;
            const pillX = -pillW / 2;
            const pillY = 102;
            const pr = 6;

            ctx.fillStyle = 'rgba(14, 10, 8, 0.55)';
            ctx.beginPath();
            ctx.roundRect(pillX + 2, pillY + 2.5, pillW, pillH, pr);
            ctx.fill();

            ctx.fillStyle = '#201914';
            ctx.beginPath();
            ctx.roundRect(pillX, pillY, pillW, pillH, pr);
            ctx.fill();
            ctx.strokeStyle = repairLevel > 0 ? '#D9B15F' : '#8F7343';
            ctx.lineWidth = 1.8;
            ctx.stroke();

            for (let i = 0; i < 3; i++) {
                const dotX = pillX + 14 + i * 10;
                const dotY = pillY + pillH / 2;
                ctx.beginPath();
                ctx.arc(dotX, dotY, 3.2, 0, Math.PI * 2);
                if (i < repairLevel) {
                    ctx.fillStyle = '#E5BE67';
                    ctx.fill();
                } else {
                    ctx.strokeStyle = 'rgba(217, 177, 95, 0.55)';
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                }
            }

            ctx.fillStyle = repairLevel > 0 ? '#F3DFAA' : '#D5C29A';
            ctx.font = 'bold 12px "ZCOOL XiaoWei", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", serif';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${repairLevel}/3`, pillX + pillW - 10, pillY + pillH / 2 + 0.5);

            // 玩家靠近时显示手绘羊皮纸交互提示
            if (player && player.distanceTo(x, y) < 95) {
                const label = `E 修复古钟 (${repairLevel}/3)`;
                const tw = ctx.measureText(label).width;
                const bw = tw + 20;
                const bh = 24;
                const bx = -bw / 2;
                const by = 132;
                ctx.fillStyle = 'rgba(14, 10, 8, 0.55)';
                ctx.beginPath();
                ctx.roundRect(bx + 2, by + 2.5, bw, bh, 6);
                ctx.fill();
                ctx.fillStyle = '#EFE2C4';
                ctx.beginPath();
                ctx.roundRect(bx, by, bw, bh, 6);
                ctx.fill();
                ctx.strokeStyle = '#1E1612';
                ctx.lineWidth = 1.8;
                ctx.stroke();
                ctx.fillStyle = '#201712';
                ctx.textAlign = 'center';
                ctx.fillText(label, 0, by + bh / 2 + 0.5);
            }

            ctx.restore();
            return;
        }
        
        // 塔身
        const towerGradient = ctx.createLinearGradient(-40, -100, 40, 100);
        towerGradient.addColorStop(0, '#5A4A3A');
        towerGradient.addColorStop(0.5, '#4A3A2A');
        towerGradient.addColorStop(1, '#3A2A1A');
        
        ctx.fillStyle = towerGradient;
        ctx.beginPath();
        ctx.moveTo(-35, 80);
        ctx.lineTo(-30, -60);
        ctx.lineTo(30, -60);
        ctx.lineTo(35, 80);
        ctx.closePath();
        ctx.fill();
        
        // 塔顶
        ctx.beginPath();
        ctx.moveTo(-35, -60);
        ctx.lineTo(0, -100);
        ctx.lineTo(35, -60);
        ctx.closePath();
        ctx.fill();
        
        // 钟面
        const clockGlow = player.clockOilUsed > 0 ? 0.5 : 0.2;
        ctx.fillStyle = `rgba(244, 228, 188, ${clockGlow})`;
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#8B7355';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // 钟针
        ctx.strokeStyle = '#3A2A1A';
        ctx.lineWidth = 2;
        
        // 根据修复进度转动
        const hourAngle = (player.clockOilUsed / 3) * Math.PI * 2 - Math.PI / 2;
        const minuteAngle = hourAngle * 12;
        
        // 时针
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(hourAngle) * 12, Math.sin(hourAngle) * 12);
        ctx.stroke();
        
        // 分针
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(minuteAngle) * 18, Math.sin(minuteAngle) * 18);
        ctx.stroke();
        
        // 修复进度指示
        if (player.clockOilUsed > 0) {
            ctx.fillStyle = '#FFD700';
            ctx.font = '14px "ZCOOL XiaoWei"';
            ctx.textAlign = 'center';
            ctx.fillText(`${player.clockOilUsed}/3`, 0, 50);
        }
        
        ctx.restore();
    }
    
    getLightSources(player) {
        let lightSources = [{ x: player.x, y: player.y, radius: 100, intensity: 0.4 }];
        
        for (const item of player.placedItems) {
            if (item.type === 'paperLantern') {
                lightSources.push({
                    x: item.x,
                    y: item.y,
                    radius: item.lightRadius,
                    intensity: 0.9
                });
            }
        }
        return lightSources;
    }
    
    drawEnvironmentOverlay(ctx, player) {
        // 低墨韵值水渍扭曲边缘
        if (player.stats.ink < 30) {
            const intensity = 1 - player.stats.ink / 30;
            ctx.strokeStyle = `rgba(106, 159, 255, ${intensity * 0.3})`;
            ctx.lineWidth = 20 + intensity * 30;
            ctx.strokeRect(0, 0, this.width, this.height);
        }
        
        // 低纸温值涟漪效果
        if (player.stats.warmth < 40) {
            const intensity = 1 - player.stats.warmth / 40;
            for (let i = 0; i < 3; i++) {
                ctx.strokeStyle = `rgba(135, 206, 235, ${intensity * 0.1})`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                const offset = Math.sin(Date.now() / 500 + i) * 10;
                ctx.arc(player.x, player.y, 100 + i * 50 + offset, 0, Math.PI * 2);
                ctx.stroke();
            }
        }
    }
    
    desaturateColor(hex, amount) {
        const rgb = Utils.hexToRgb(hex);
        const gray = (rgb.r + rgb.g + rgb.b) / 3;
        return Utils.rgbToHex(
            Utils.lerp(rgb.r, gray, amount),
            Utils.lerp(rgb.g, gray, amount),
            Utils.lerp(rgb.b, gray, amount)
        );
    }
}
