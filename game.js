/**
 * ==========================================================================
 * سباع الجزيرة - نواة اللعبة
 * ==========================================================================
 * يحتوي هذا الملف على:
 *   - كلاس Player: يمثّل اللاعب وبياناته
 *   - كائن GameState: الحالة العامة للعبة
 *   - كلاس Timer: مؤقت قابل لإعادة الاستخدام
 *   - دوال تدفق اللعبة الأساسية
 * ==========================================================================
 */

// ==========================================================================
// 1. كلاس اللاعب (Player Class)
// ==========================================================================
class Player {
    /**
     * @param {number} id - رقم اللاعب (1 أو 2)
     * @param {string} name - اسم اللاعب
     */
    constructor(id, name) {
        this.id = id;
        this.name = name || `الفارس ${id}`;

        // الموارد الأساسية
        this.gold = CONFIG.PLAYER.STARTING_GOLD;
        this.hp = CONFIG.PLAYER.STARTING_HP;

        // الستريك (سلسلة الإجابات الصحيحة)
        this.currentStreak = 0;
        this.maxStreak = 0;

        // القدرات المملوكة (array of power IDs)
        this.powers = [];

        // المواضيع المُستخدمة في كل مستوى
        // { beach: [], forest: [], volcano: [] }
        this.usedTopics = {
            beach: [],
            forest: [],
            volcano: []
        };

        // استخدام الرهان الأعمى في كل مستوى
        this.betUsedInLevel = {
            beach: false,
            forest: false,
            volcano: false
        };

        // الرهان الأعمى المُفعَّل حالياً (قبل السؤال)
        this.activeBet = false;

        // التأثيرات النشطة من قدرات الخصم أو الأحداث
        this.activeEffects = {
            timeReduction: 0,
            forcedTopic: null,
            blockedTopic: null,
            stealPrevented: false,
            manualShieldArmed: false,
            autoShield: false,
            difficultyRevealed: false
        };


        // إحصائيات (للعرض في نهاية اللعبة والإنجازات)
        this.stats = {
            correctAnswers: 0,
            wrongAnswers: 0,
            successfulSteals: 0,
            failedSteals: 0,
            powersUsed: 0,
            powersPurchased: 0,
            betsWon: 0,
            betsLost: 0,
            minHpReached: CONFIG.PLAYER.STARTING_HP,
            perfectLevels: 0
        };

        // الإنجازات المُنجزة
        this.unlockedAchievements = [];
    }

    // ======================================================================
    // إدارة الذهب
    // ======================================================================

    addGold(amount) {
        this.gold += amount;
        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`💰 ${this.name} +${amount} ذهب (الإجمالي: ${this.gold})`);
        }
    }

    removeGold(amount) {
        this.gold = Math.max(0, this.gold - amount);
        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`💸 ${this.name} -${amount} ذهب (الإجمالي: ${this.gold})`);
        }
    }

    // ======================================================================
    // إدارة القوت (HP)
    // ======================================================================

    addHp(amount) {
        if (CONFIG.DEV.UNLIMITED_HP) return;
        this.hp = Math.min(CONFIG.PLAYER.MAX_HP, this.hp + amount);
        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`❤️ ${this.name} +${amount} قوت (الإجمالي: ${this.hp})`);
        }
    }

    removeHp(amount) {
        if (CONFIG.DEV.UNLIMITED_HP) return;
        this.hp = Math.max(0, this.hp - amount);
        this.stats.minHpReached = Math.min(this.stats.minHpReached, this.hp);
        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`💔 ${this.name} -${amount} قوت (الإجمالي: ${this.hp})`);
        }
    }

    hasEnoughHp(amount) {
        return this.hp >= amount;
    }

    isDefeated() {
        return this.hp <= 0;
    }

    // ======================================================================
    // إدارة الستريك
    // ======================================================================

    incrementStreak() {
        this.currentStreak++;
        if (this.currentStreak > this.maxStreak) {
            this.maxStreak = this.currentStreak;
        }
    }

    resetStreak() {
        this.currentStreak = 0;
    }

    // ======================================================================
    // إدارة المواضيع المُستخدمة
    // ======================================================================

    markTopicAsUsed(topicKey, levelKey) {
        if (!this.usedTopics[levelKey].includes(topicKey)) {
            this.usedTopics[levelKey].push(topicKey);
        }
    }

    hasUsedTopic(topicKey, levelKey) {
        return this.usedTopics[levelKey].includes(topicKey);
    }

    getAvailableTopics(levelKey, allTopicKeys) {
        return allTopicKeys.filter(key => !this.hasUsedTopic(key, levelKey));
    }

    // ======================================================================
    // إدارة الرهان الأعمى
    // ======================================================================

    canUseBet(levelKey) {
        return !this.betUsedInLevel[levelKey];
    }

    activateBet(levelKey) {
        if (!this.canUseBet(levelKey)) return false;
        this.activeBet = true;
        this.betUsedInLevel[levelKey] = true;
        return true;
    }

    clearActiveBet() {
        this.activeBet = false;
    }

    // ======================================================================
    // إدارة القدرات
    // ======================================================================

    hasPower(powerId) {
        return this.powers.includes(powerId);
    }

    addPower(powerId) {
        const power = getPowerById(powerId);

        // القدرات القابلة للتكرار تُكدَّس
        if (power && power.reusable) {
            this.powers.push(powerId);
            return;
        }

        if (!this.hasPower(powerId)) {
            this.powers.push(powerId);
        }
    }


    removePower(powerId) {
        const index = this.powers.indexOf(powerId);
        if (index > -1) {
            this.powers.splice(index, 1);
        }
    }

    purchasePower(powerId) {
        const power = getPowerById(powerId);
        if (!power) return { success: false, message: 'قدرة غير موجودة' };

        if (!this.hasEnoughHp(power.cost)) {
            return { success: false, message: CONFIG.MESSAGES.NOT_ENOUGH_HP };
        }

        if (this.hasPower(powerId) && !power.reusable) {
            return { success: false, message: CONFIG.MESSAGES.POWER_ALREADY_OWNED };
        }

        this.removeHp(power.cost);
        this.addPower(powerId);
        this.stats.powersPurchased++;

        return { success: true, message: `تم شراء ${power.name}` };
    }

    usePower(powerId) {
        if (!this.hasPower(powerId)) return false;
        this.removePower(powerId);
        this.stats.powersUsed++;
        return true;
    }

    // ======================================================================
    // إدارة التأثيرات النشطة
    // ======================================================================

    applyEffect(effectKey, value) {
        if (effectKey in this.activeEffects) {
            this.activeEffects[effectKey] = value;
        }
    }

    clearEffect(effectKey) {
        if (effectKey === 'timeReduction') this.activeEffects[effectKey] = 0;
        else this.activeEffects[effectKey] = null;
    }

    clearAllEffects() {
        this.activeEffects = {
            timeReduction: 0,
            forcedTopic: null,
            blockedTopic: null,
            stealPrevented: false,
            manualShieldArmed: false,
            autoShield: false,
            difficultyRevealed: false
        };
    }


    // ======================================================================
    // إحصائيات
    // ======================================================================

    recordCorrectAnswer() {
        this.stats.correctAnswers++;
    }

    recordWrongAnswer() {
        this.stats.wrongAnswers++;
    }

    recordSteal(success) {
        if (success) this.stats.successfulSteals++;
        else this.stats.failedSteals++;
    }

    recordBet(won) {
        if (won) this.stats.betsWon++;
        else this.stats.betsLost++;
    }

    recordPerfectLevel() {
        this.stats.perfectLevels++;
    }

    unlockAchievement(achievementId) {
        if (!this.unlockedAchievements.includes(achievementId)) {
            this.unlockedAchievements.push(achievementId);
            return true;
        }
        return false;
    }

    // ======================================================================
    // إعادة تعيين في بداية مستوى جديد
    // ======================================================================

    resetForNewLevel() {
        this.clearAllEffects();
        this.clearActiveBet();
    }
}

// ==========================================================================
// 2. كلاس المؤقت (Timer Class)
// ==========================================================================
class Timer {
    constructor() {
        this.duration = 0;
        this.remaining = 0;
        this.intervalId = null;
        this.isPaused = false;
        this.isRunning = false;

        // Callbacks
        this.onTick = null;
        this.onWarning = null;
        this.onCritical = null;
        this.onComplete = null;

        // Flags لمنع استدعاء متكرر
        this._warningTriggered = false;
        this._criticalTriggered = false;
    }

    /**
     * بدء المؤقت
     * @param {number} seconds - المدة بالثواني
     * @param {Object} callbacks - الدوال المساعدة
     */
    start(seconds, callbacks = {}) {
        this.stop();
        this.duration = CONFIG.DEV.FAST_TIMER ? 5 : seconds;
        this.remaining = this.duration;
        this._warningTriggered = false;
        this._criticalTriggered = false;

        this.onTick = callbacks.onTick || null;
        this.onWarning = callbacks.onWarning || null;
        this.onCritical = callbacks.onCritical || null;
        this.onComplete = callbacks.onComplete || null;

        this.isRunning = true;
        this.isPaused = false;

        // استدعاء أولي
        if (this.onTick) this.onTick(this.remaining, this.duration);

        this.intervalId = setInterval(() => this._tick(), 1000);
    }

    _tick() {
        if (this.isPaused) return;

        this.remaining--;

        if (this.onTick) this.onTick(this.remaining, this.duration);

        // تحذير
        if (!this._warningTriggered && this.remaining === CONFIG.TIMER.WARNING_THRESHOLD) {
            this._warningTriggered = true;
            if (this.onWarning) this.onWarning();
        }

        // حرج
        if (!this._criticalTriggered && this.remaining === CONFIG.TIMER.CRITICAL_THRESHOLD) {
            this._criticalTriggered = true;
            if (this.onCritical) this.onCritical();
        }

        // انتهاء
        if (this.remaining <= 0) {
            this.stop();
            if (this.onComplete) this.onComplete();
        }
    }

    pause() {
        this.isPaused = true;
    }

    resume() {
        this.isPaused = false;
    }

    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.isRunning = false;
        this.isPaused = false;
    }

    /**
     * إضافة أو إزالة ثوانٍ من المؤقت الحالي
     * @param {number} seconds
     */
    adjust(seconds) {
        this.remaining = Math.max(0, this.remaining + seconds);
        this.duration = Math.max(this.duration, this.remaining);
        if (this.onTick) this.onTick(this.remaining, this.duration);
    }

    getRemaining() {
        return this.remaining;
    }
}

// ==========================================================================
// 3. حالة اللعبة (Game State)
// ==========================================================================
const GameState = {
    // اللاعبون
    players: [null, null],              // [player1, player2]
    currentPlayerIndex: 0,              // 0 أو 1

    // حالة المستوى والجولة
    currentLevelIndex: 0,               // 0 = beach, 1 = forest, 2 = volcano
    currentRound: 1,                    // 1 إلى 5 داخل المستوى
    globalRound: 1,                     // 1 إلى 15 (عبر كل اللعبة)

    // السؤال الحالي
    currentQuestion: null,              // الكائن الكامل للسؤال الحالي
    currentTopic: null,                 // مفتاح الموضوع المختار
    selectedAnswer: null,               // فهرس الإجابة المختارة
    isStealPhase: false,                // هل نحن في مرحلة السرقة؟
    stealAttempted: false,              // هل تم استخدام فرصة السرقة؟

    // الأسئلة المُستخدمة (لتجنّب التكرار)
    usedQuestionIds: [],
    randomEventRounds: [],

    // تتبع القدرات المستخدمة في السؤال الحالي (للاستثناء المتبادل بين السيوف)
    swordUsedThisQuestion: null,  // null | 'single' | 'double'

    // الحدث العشوائي الحالي
    currentEvent: null,
    activeEventEffects: {
        timerMultiplier: 1,             // 0.5 أو 1 أو 2
        pointsMultiplier: 1,
        stealMultiplier: 1,
        bothGetTimeBonus: 0,
        randomTopicForced: false
    },

    // إعدادات اللعبة الحالية
    settings: {
        musicEnabled: true,
        sfxEnabled: true
    },

    // المؤقت
    timer: null,

    // حالة الشاشة الحالية
    currentScreen: 'loading',

    // علم نهاية اللعبة
    isGameOver: false,
    winner: null,                       // player object or null (tie)

    // ======================================================================
    // دوال مساعدة
    // ======================================================================

    /**
     * تهيئة اللعبة مع بيانات اللاعبين
     */
    init(player1Name, player2Name) {
        this.players[0] = new Player(1, player1Name);
        this.players[1] = new Player(2, player2Name);
        this.currentPlayerIndex = 0;
        this.currentLevelIndex = 0;
        this.currentRound = 1;
        this.globalRound = 1;
        this.currentQuestion = null;
        this.currentTopic = null;
        this.selectedAnswer = null;
        this.isStealPhase = false;
        this.stealAttempted = false;
        this.usedQuestionIds = [];
        this.currentEvent = null;
        this.generateRandomEventRounds();
        this.resetEventEffects();
        this.isGameOver = false;
        this.winner = null;

        if (!this.timer) {
            this.timer = new Timer();
        }

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`%c🎮 لعبة جديدة: ${player1Name} vs ${player2Name}`,
                'color: #E8B84A; font-weight: bold; font-size: 14px;');
        }
    },

    /**
     * الحصول على اللاعب الحالي
     */
    getCurrentPlayer() {
        return this.players[this.currentPlayerIndex];
    },

    /**
     * الحصول على الخصم (اللاعب الآخر)
     */
    getOpponent() {
        return this.players[1 - this.currentPlayerIndex];
    },

    /**
     * الحصول على المستوى الحالي
     */
    getCurrentLevel() {
        return CONFIG.LEVELS[this.currentLevelIndex];
    },

    /**
     * الحصول على مفتاح المستوى الحالي (beach/forest/volcano)
     */
    getCurrentLevelKey() {
        return this.getCurrentLevel().key;
    },

    /**
     * تبديل اللاعب النشط
     */
    switchPlayer() {
        this.currentPlayerIndex = 1 - this.currentPlayerIndex;
    },

    /**
     * هل انتهى المستوى الحالي؟
     */
    isLevelComplete() {
        return this.currentRound > CONFIG.GAME.ROUNDS_PER_LEVEL;
    },

    /**
     * هل انتهت اللعبة؟
     */
    isLastLevel() {
        return this.currentLevelIndex >= CONFIG.GAME.TOTAL_LEVELS - 1;
    },

    /**
     * الانتقال للجولة التالية
     */
    nextRound() {
        this.currentRound++;
        this.globalRound++;
        this.currentQuestion = null;
        this.currentTopic = null;
        this.selectedAnswer = null;
        this.isStealPhase = false;
        this.stealAttempted = false;
        this.currentEvent = null;
        this.resetEventEffects();
    },

    /**
     * الانتقال للمستوى التالي
     */
    nextLevel() {
        this.currentLevelIndex++;
        this.currentRound = 1;

        // إعادة تعيين اللاعبين للمستوى الجديد
        this.players[0].resetForNewLevel();
        this.players[1].resetForNewLevel();

        this.currentQuestion = null;
        this.currentTopic = null;
        this.selectedAnswer = null;
        this.isStealPhase = false;
        this.stealAttempted = false;
        this.currentEvent = null;
        this.resetEventEffects();

        if (CONFIG.DEV.LOG_EVENTS) {
            const levelName = this.getCurrentLevel().name;
            console.log(`%c🗺️ المستوى الجديد: ${levelName}`,
                'color: #B84A39; font-weight: bold; font-size: 14px;');
        }
    },

    /**
     * هل هذه الجولة تحتوي على حدث عشوائي؟
     */
    shouldTriggerEvent() {
        return this.randomEventRounds.includes(this.globalRound);
    },
    /**
     * إعادة تعيين تأثيرات الأحداث
     */
    resetEventEffects() {
        this.activeEventEffects = {
            timerMultiplier: 1,
            pointsMultiplier: 1,
            stealMultiplier: 1,
            bothGetTimeBonus: 0,
            randomTopicForced: false,
            jinnUsesRemaining: 0
        };
    },

    /**
     * حساب قيمة السؤال بالذهب (مع التأثيرات)
     */
    getCurrentQuestionValue() {
        const baseValue = this.getCurrentLevel().questionGoldValue;
        return Math.floor(baseValue * this.activeEventEffects.pointsMultiplier);
    },
    generateRandomEventRounds() {
        const totalRounds = CONFIG.GAME.ROUNDS_PER_LEVEL * CONFIG.GAME.TOTAL_LEVELS;
        const firstAllowed = 2;
        const lastAllowed = totalRounds - 1;
        const desiredCount = CONFIG.EVENTS.TRIGGER_ROUNDS.length;

        const pool = [];
        for (let i = firstAllowed; i <= lastAllowed; i++) {
            pool.push(i);
        }

        const selected = [];
        while (pool.length > 0 && selected.length < desiredCount) {
            const index = Math.floor(Math.random() * pool.length);
            selected.push(pool.splice(index, 1)[0]);
        }

        this.randomEventRounds = selected.sort((a, b) => a - b);

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`🎲 جولات الأحداث العشوائية: ${this.randomEventRounds.join(', ')}`);
        }
    },

    /**
     * حساب وقت السؤال (مع التأثيرات)
     */
    getCurrentQuestionTime() {
        const baseTime = CONFIG.TIMER.DEFAULT_SECONDS;
        let time = Math.floor(baseTime * this.activeEventEffects.timerMultiplier);
        time += this.activeEventEffects.bothGetTimeBonus;

        // خصم بسبب قدرة "عاصفة الصحراء" من الخصم
        const currentPlayer = this.getCurrentPlayer();
        if (currentPlayer.activeEffects.timeReduction > 0) {
            time -= currentPlayer.activeEffects.timeReduction;
            currentPlayer.activeEffects.timeReduction = 0; // يُستهلك مرة واحدة
        }

        return Math.max(10, time); // الحد الأدنى 10 ثوانٍ
    },

    /**
     * تسجيل سؤال كمُستخدم
     */
    markQuestionAsUsed(questionId) {
        if (!this.usedQuestionIds.includes(questionId)) {
            this.usedQuestionIds.push(questionId);
        }
    },

    /**
     * تحديد الفائز في نهاية اللعبة
     */
    determineWinner() {
        const [p1, p2] = this.players;

        // لو أحدهما سقط قوته
        if (p1.isDefeated() && !p2.isDefeated()) {
            this.winner = p2;
            return p2;
        }
        if (p2.isDefeated() && !p1.isDefeated()) {
            this.winner = p1;
            return p1;
        }
        if (p1.isDefeated() && p2.isDefeated()) {
            this.winner = null; // كلاهما سقط
            return null;
        }

        // المقارنة بالذهب
        if (p1.gold > p2.gold) {
            this.winner = p1;
            return p1;
        }
        if (p2.gold > p1.gold) {
            this.winner = p2;
            return p2;
        }

        // تعادل
        this.winner = null;
        return null;
    },

    /**
     * إنهاء اللعبة
     */
    endGame() {
        this.isGameOver = true;
        this.determineWinner();
        if (this.timer) this.timer.stop();

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`%c🏁 انتهت اللعبة`,
                'color: #E8B84A; font-weight: bold; font-size: 14px;');
            console.log(`الفائز: ${this.winner ? this.winner.name : 'تعادل'}`);
        }
    }
};

// ==========================================================================
// 4. دوال تدفق اللعبة الأساسية (Game Flow)
// ==========================================================================

/**
 * بدء لعبة جديدة
 * @param {string} player1Name
 * @param {string} player2Name
 * @returns {Object} GameState
 */
function startNewGame(player1Name, player2Name) {
    GameState.init(player1Name, player2Name);
    return GameState;
}

/**
 * معالجة انتهاء جولة (بعد الإجابة أو انتهاء الوقت)
 * @returns {string} - 'continue' | 'gameover' | 'levelend'
 */
function processRoundEnd() {
    // التحقق من هزيمة أحد اللاعبين
    if (GameState.players[0].isDefeated() || GameState.players[1].isDefeated()) {
        GameState.endGame();
        return 'gameover';
    }

    // التحقق من انتهاء المستوى
    if (GameState.isLevelComplete()) {
        return 'levelend';
    }

    return 'continue';
}

/**
 * معالجة انتهاء المستوى: منح المكافآت والتحقق من الحالة
 * @returns {Object} { rewards: {p1, p2}, isLastLevel, perfectLevels }
 */
function processLevelEnd() {
    const level = GameState.getCurrentLevel();
    const levelKey = level.key;

    const result = {
        rewards: {
            p1: { hp: 0, perfectBonus: 0, isPerfect: false },
            p2: { hp: 0, perfectBonus: 0, isPerfect: false }
        },
        isLastLevel: GameState.isLastLevel(),
        endingType: null // 'perfect' | 'normal'
    };

    // منح مكافأة إتمام المستوى لكل لاعب
    GameState.players.forEach((player, index) => {
        const reward = { hp: level.hpRewardOnComplete, perfectBonus: 0, isPerfect: false };

        // التحقق من المستوى المثالي (5 إجابات صحيحة في المستوى)
        const correctInLevel = countCorrectAnswersInLevel(player, levelKey);
        if (correctInLevel === CONFIG.GAME.ROUNDS_PER_LEVEL) {
            reward.isPerfect = true;
            reward.perfectBonus = level.perfectBonusGold;
            player.recordPerfectLevel();
            player.addGold(level.perfectBonusGold);
        }

        player.addHp(level.hpRewardOnComplete);

        result.rewards[`p${index + 1}`] = reward;
    });

    if (CONFIG.DEV.LOG_EVENTS) {
        console.log(`%c🏁 انتهى المستوى: ${level.name}`,
            'color: #6B8E3D; font-weight: bold;');
    }

    return result;
}

/**
 * الانتقال للمستوى التالي بعد منح المكافآت
 * @returns {boolean} - true لو انتقلنا، false لو كانت النهاية
 */
function advanceToNextLevel() {
    if (GameState.isLastLevel()) {
        GameState.endGame();
        return false;
    }

    GameState.nextLevel();
    return true;
}

/**
 * عدّ الإجابات الصحيحة للاعب في مستوى معيّن (بناءً على الجولات الخمس)
 * @param {Player} player
 * @param {string} levelKey
 * @returns {number}
 * ملاحظة: هذه دالة مساعدة تعتمد على تتبّع الإجابات.
 * سيتم تحسينها في systems.js لاحقاً.
 */
function countCorrectAnswersInLevel(player, levelKey) {
    // نحسب من خلال المواضيع المستخدمة في هذا المستوى
    // إذا كل المواضيع المختارة انتهت بإجابات صحيحة، يكون مستوى مثالي
    // للبساطة: نستخدم إحصائيات اللاعب المؤقتة
    return player._levelCorrectCount || 0;
}

/**
 * إعادة تعيين عداد الإجابات الصحيحة في المستوى (يُستدعى عند بداية كل مستوى)
 */
function resetLevelCounters() {
    GameState.players.forEach(player => {
        player._levelCorrectCount = 0;
    });
}

/**
 * تسجيل إجابة صحيحة للاعب في المستوى الحالي
 */
function recordCorrectInLevel(player) {
    if (typeof player._levelCorrectCount !== 'number') {
        player._levelCorrectCount = 0;
    }
    player._levelCorrectCount++;
}

// ==========================================================================
// 5. دوال مساعدة لاختيار الأسئلة (Question Selection)
// ==========================================================================

/**
 * اختيار سؤال بناءً على الموضوع والمستوى واللاعب الحالي
 * @param {string} topicKey
 * @returns {Object|null} السؤال المختار
 */
function selectQuestion(topicKey) {
    const levelKey = GameState.getCurrentLevelKey();
    const question = getRandomQuestion(topicKey, levelKey, GameState.usedQuestionIds);

    if (question) {
        GameState.markQuestionAsUsed(question.id);
        GameState.currentQuestion = question;
        GameState.currentTopic = topicKey;

        // تسجيل استخدام الموضوع للاعب الحالي
        GameState.getCurrentPlayer().markTopicAsUsed(topicKey, levelKey);
    }

    return question;
}

/**
 * الحصول على قائمة المواضيع المتاحة للاعب الحالي في المستوى الحالي
 * @returns {Array} قائمة مفاتيح المواضيع المتاحة
 */
function getAvailableTopicsForCurrentPlayer() {
    const player = GameState.getCurrentPlayer();
    const levelKey = GameState.getCurrentLevelKey();
    const allTopics = getTopicKeys();

    let available = player.getAvailableTopics(levelKey, allTopics);

    // استبعاد الموضوع المحظور (من قدرة الخصم)
    if (player.activeEffects.blockedTopic) {
        available = available.filter(t => t !== player.activeEffects.blockedTopic);
    }

    return available;
}

/**
 * التحقق من إمكانية اختيار موضوع معيّن
 * @param {string} topicKey
 * @returns {Object} { canSelect: boolean, reason: string }
 */
function canSelectTopic(topicKey) {
    const player = GameState.getCurrentPlayer();
    const levelKey = GameState.getCurrentLevelKey();

    if (player.hasUsedTopic(topicKey, levelKey)) {
        return { canSelect: false, reason: CONFIG.MESSAGES.TOPIC_ALREADY_USED };
    }

    if (player.activeEffects.blockedTopic === topicKey) {
        return { canSelect: false, reason: CONFIG.MESSAGES.TOPIC_LOCKED };
    }

    if (player.activeEffects.forcedTopic && player.activeEffects.forcedTopic !== topicKey) {
        return { canSelect: false, reason: `يجب اختيار: ${getTopicInfo(player.activeEffects.forcedTopic).name}` };
    }

    return { canSelect: true, reason: null };
}

// ==========================================================================
// 6. دوال الإجابة والتقييم (Answering)
// ==========================================================================

/**
 * تقييم إجابة اللاعب
 * @param {number} answerIndex
 * @returns {Object} نتيجة الإجابة
 */
function evaluateAnswer(answerIndex) {
    const question = GameState.currentQuestion;
    if (!question) return null;

    const isCorrect = answerIndex === question.correct;
    GameState.selectedAnswer = answerIndex;

    return {
        isCorrect,
        correctIndex: question.correct,
        correctText: question.options[question.correct],
        explanation: question.explanation
    };
}

/**
 * تقييم إجابة السرقة (من الخصم)
 * @param {number} answerIndex
 * @returns {Object}
 */
function evaluateStealAnswer(answerIndex) {
    const question = GameState.currentQuestion;
    if (!question) return null;

    const isCorrect = answerIndex === question.correct;
    GameState.stealAttempted = true;

    return {
        isCorrect,
        correctIndex: question.correct,
        correctText: question.options[question.correct],
        explanation: question.explanation
    };
}

// ==========================================================================
// 7. دوال مفيدة للشاشات (UI Helpers)
// ==========================================================================

/**
 * الحصول على معلومات حالة الجولة الحالية
 * @returns {Object}
 */
function getCurrentRoundInfo() {
    return {
        level: GameState.getCurrentLevel(),
        levelIndex: GameState.currentLevelIndex,
        round: GameState.currentRound,
        totalRounds: CONFIG.GAME.ROUNDS_PER_LEVEL,
        globalRound: GameState.globalRound,
        currentPlayer: GameState.getCurrentPlayer(),
        opponent: GameState.getOpponent(),
        questionValue: GameState.getCurrentQuestionValue(),
        questionTime: GameState.getCurrentQuestionTime()
    };
}

/**
 * نسخة آمنة من بيانات اللعبة (للعرض فقط)
 * @returns {Object}
 */
function getGameSnapshot() {
    return {
        players: GameState.players.map(p => ({
            id: p.id,
            name: p.name,
            gold: p.gold,
            hp: p.hp,
            currentStreak: p.currentStreak,
            maxStreak: p.maxStreak,
            powers: [...p.powers],
            stats: { ...p.stats }
        })),
        currentPlayerIndex: GameState.currentPlayerIndex,
        currentLevel: GameState.getCurrentLevel(),
        currentRound: GameState.currentRound,
        globalRound: GameState.globalRound,
        isGameOver: GameState.isGameOver,
        winner: GameState.winner ? {
            id: GameState.winner.id,
            name: GameState.winner.name,
            gold: GameState.winner.gold
        } : null
    };
}

// ==========================================================================
// 8. التحقق من تحميل الملف (Dev Log)
// ==========================================================================
if (typeof CONFIG !== 'undefined' && CONFIG.DEV.LOG_EVENTS) {
    console.log(
        '%c🎮 نواة اللعبة جاهزة - Player, Timer, GameState محمّلون',
        'color: #3DB5C7; font-weight: bold; font-size: 13px;'
    );
}
