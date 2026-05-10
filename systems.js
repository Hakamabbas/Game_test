/**
 * ==========================================================================
 * سباع الجزيرة - الأنظمة (Systems)
 * ==========================================================================
 * يحتوي هذا الملف على:
 *   - ScoreSystem: نظام النقاط والستريك
 *   - StealSystem: نظام السرقة
 *   - BetSystem: نظام الرهان الأعمى
 *   - AchievementSystem: نظام الإنجازات
 *   - VFXSystem: التأثيرات البصرية (نقاط عائمة، feedback)
 * ==========================================================================
 */


// ==========================================================================
// 1. نظام النقاط (Score System)
// ==========================================================================
const ScoreSystem = {

    /**
     * معالجة إجابة صحيحة
     * @param {Player} player - اللاعب الذي أجاب
     * @param {boolean} isBetActive - هل الرهان مُفعَّل
     * @returns {Object} تقرير النقاط المكتسبة
     */
    handleCorrectAnswer(player, isBetActive = false) {
        const baseValue = GameState.getCurrentQuestionValue();
        let goldEarned = baseValue;
        let hpEarned = 0;
        const bonuses = [];

        // مضاعفة الرهان الأعمى
        if (isBetActive) {
            goldEarned = baseValue * CONFIG.SCORING.BET_MULTIPLIER_WIN;
            bonuses.push({
                type: 'bet',
                amount: goldEarned - baseValue,
                label: '🎲 رهان ناجح'
            });
            player.recordBet(true);
        }

        // تسجيل إجابة صحيحة
        player.recordCorrectAnswer();
        player.incrementStreak();
        recordCorrectInLevel(player);

        // منح الذهب
        player.addGold(goldEarned);

        // مكافأة الستريك
        const streakReward = this._calculateStreakReward(player);
        if (streakReward.gold > 0 || streakReward.hp > 0) {
            player.addGold(streakReward.gold);
            player.addHp(streakReward.hp);
            goldEarned += streakReward.gold;
            hpEarned += streakReward.hp;
            bonuses.push({
                type: 'streak',
                amount: streakReward.gold,
                hpAmount: streakReward.hp,
                label: `🔥 سلسلة ${player.currentStreak}`,
                streakLevel: streakReward.level
            });
        }

        // تسجيل الرهان المفعل
        if (isBetActive) {
            player.clearActiveBet();
        }

        return {
            success: true,
            goldEarned,
            hpEarned,
            baseValue,
            bonuses,
            newStreak: player.currentStreak,
            isBet: isBetActive
        };
    },

    /**
     * معالجة إجابة خاطئة
     * @param {Player} player
     * @param {boolean} isBetActive
     * @returns {Object}
     */
    handleWrongAnswer(player, isBetActive = false) {
        const baseValue = GameState.getCurrentQuestionValue();
        let goldLost = 0;

        // تسجيل إجابة خاطئة
        player.recordWrongAnswer();

        // خسارة قوت ثابتة عند كل إجابة خاطئة
        const hpLost = CONFIG.SCORING.WRONG_ANSWER_HP_LOSS;
        player.removeHp(hpLost);

        // كسر الستريك
        const streakBroken = player.currentStreak > 0;
        const oldStreak = player.currentStreak;
        player.resetStreak();

        // خسارة نقاط الرهان الأعمى
        if (isBetActive) {
            goldLost = baseValue * CONFIG.SCORING.BET_MULTIPLIER_LOSE;
            player.removeGold(goldLost);
            player.recordBet(false);
            player.clearActiveBet();
        }

        return {
            success: false,
            goldLost,
            hpLost,
            baseValue,
            streakBroken,
            oldStreak,
            isBet: isBetActive
        };
    },

    /**
     * معالجة انتهاء الوقت (لم يُجِب)
     * @param {Player} player
     * @returns {Object}
     */
    handleTimeUp(player) {
        const isBetActive = player.activeBet;
        const baseValue = GameState.getCurrentQuestionValue();
        let goldLost = 0;

        // تعامل مع الوقت كإجابة خاطئة
        player.recordWrongAnswer();
        player.removeHp(CONFIG.SCORING.WRONG_ANSWER_HP_LOSS);
        const streakBroken = player.currentStreak > 0;
        player.resetStreak();

        if (isBetActive) {
            goldLost = baseValue * CONFIG.SCORING.BET_MULTIPLIER_LOSE;
            player.removeGold(goldLost);
            player.recordBet(false);
            player.clearActiveBet();
        }

        return {
            timeUp: true,
            goldLost,
            streakBroken,
            isBet: isBetActive
        };
    },

    /**
     * حساب مكافأة الستريك بناءً على القيمة الحالية
     * @param {Player} player
     * @returns {Object} { gold, hp, level }
     */
    _calculateStreakReward(player) {
        const streak = player.currentStreak;

        // ستريك 7 أو أكثر
        if (streak >= 7 && streak % 7 === 0) {
            return {
                gold: CONFIG.SCORING.STREAK_7_GOLD,
                hp: CONFIG.SCORING.STREAK_7_HP,
                level: 7
            };
        }

        // ستريك 5
        if (streak === 5) {
            return {
                gold: CONFIG.SCORING.STREAK_5_GOLD,
                hp: CONFIG.SCORING.STREAK_5_HP,
                level: 5
            };
        }

        // ستريك 3
        if (streak === 3) {
            return {
                gold: CONFIG.SCORING.STREAK_3_GOLD,
                hp: CONFIG.SCORING.STREAK_3_HP,
                level: 3
            };
        }

        return { gold: 0, hp: 0, level: 0 };
    }
};


// ==========================================================================
// 2. نظام السرقة (Steal System)
// ==========================================================================
const StealSystem = {

    /**
     * هل يمكن للاعب السرقة؟
     * @param {Player} originalPlayer - اللاعب الأصلي الذي لم يُجِب/أخطأ
     * @param {Player} thief - اللاعب الذي سيسرق
     * @returns {Object}
     */
    canSteal(originalPlayer, thief) {
        // هل اللاعب الأصلي محميّ من السرقة؟
        if (originalPlayer.activeEffects.stealPrevented) {
            return { canSteal: false, reason: 'الختم السلطاني يحمي الإجابة' };
        }

        // هل تمت محاولة السرقة من قبل؟
        if (GameState.stealAttempted) {
            return { canSteal: false, reason: 'تمت محاولة السرقة' };
        }

        return { canSteal: true };
    },

    /**
     * معالجة سرقة ناجحة
     * @param {Player} thief - السارق
     * @returns {Object}
     */
    handleSuccessfulSteal(thief) {
        const baseValue = GameState.getCurrentQuestionValue();
        const stealRatio = CONFIG.SCORING.STEAL_REWARD_RATIO;

        // تطبيق مضاعف الأحداث (ليلة الذئاب)
        const eventMultiplier = GameState.activeEventEffects.stealMultiplier || 1;
        const goldEarned = Math.floor(baseValue * stealRatio * eventMultiplier);

        // منح الذهب
        thief.addGold(goldEarned);

        // تسجيل السرقة
        thief.recordSteal(true);
        thief.incrementStreak();

        // مكافأة الستريك (لو انطبقت)
        const streakReward = ScoreSystem._calculateStreakReward(thief);
        if (streakReward.gold > 0) {
            thief.addGold(streakReward.gold);
            thief.addHp(streakReward.hp);
        }

        GameState.stealAttempted = true;

        return {
            success: true,
            goldEarned: goldEarned + streakReward.gold,
            hpEarned: streakReward.hp,
            baseValue,
            eventBonus: eventMultiplier > 1
        };
    },

    /**
     * معالجة سرقة فاشلة
     * @param {Player} thief
     * @returns {Object}
     */
    handleFailedSteal(thief) {
        thief.recordSteal(false);
        // السرقة الفاشلة لا تكسر الستريك ولا تخسر ذهباً
        GameState.stealAttempted = true;

        return {
            success: false
        };
    }
};


// ==========================================================================
// 3. نظام الرهان الأعمى (Bet System)
// ==========================================================================
const BetSystem = {

    /**
     * التحقق من إمكانية تفعيل الرهان
     */
    canActivate(player) {
        const levelKey = GameState.getCurrentLevelKey();

        if (!player.canUseBet(levelKey)) {
            return { canActivate: false, reason: CONFIG.MESSAGES.BET_ALREADY_USED };
        }

        return { canActivate: true };
    },

    /**
     * تفعيل الرهان
     */
    activate(player) {
        const levelKey = GameState.getCurrentLevelKey();
        return player.activateBet(levelKey);
    },

    /**
     * حساب نتيجة الرهان
     * @param {boolean} wasCorrect
     * @returns {Object}
     */
    calculateBetResult(wasCorrect) {
        const baseValue = GameState.getCurrentQuestionValue();

        if (wasCorrect) {
            return {
                goldChange: baseValue * (CONFIG.SCORING.BET_MULTIPLIER_WIN - 1),
                message: `🎲 ربحت الرهان! +${baseValue * CONFIG.SCORING.BET_MULTIPLIER_WIN} ذهب`
            };
        }

        return {
            goldChange: -baseValue * CONFIG.SCORING.BET_MULTIPLIER_LOSE,
            message: `🎲 خسرت الرهان! -${baseValue} ذهب`
        };
    }
};


// ==========================================================================
// 4. نظام الإنجازات (Achievement System)
// ==========================================================================
const AchievementSystem = {

    /**
     * فحص جميع الإنجازات للاعب بعد حدث
     * @param {Player} player
     * @param {string} eventType - نوع الحدث
     */
    checkAll(player, eventType = 'any') {
        const unlockedNow = [];

        ACHIEVEMENTS.forEach(achievement => {
            // تجاهل الإنجازات المُفتَحة
            if (player.unlockedAchievements.includes(achievement.id)) return;

            // فحص الشرط
            if (this._checkCondition(player, achievement)) {
                if (player.unlockAchievement(achievement.id)) {
                    unlockedNow.push(achievement);
                    this._displayAchievement(player, achievement);
                }
            }
        });

        return unlockedNow;
    },

    /**
     * فحص شرط إنجاز معيّن
     */
    _checkCondition(player, achievement) {
        switch (achievement.condition) {
            case 'streak':
                return player.maxStreak >= achievement.threshold;

            case 'purchases':
                return player.stats.powersPurchased >= achievement.threshold;

            case 'perfectLevel':
                return player.stats.perfectLevels >= achievement.threshold;

            case 'steals':
                return player.stats.successfulSteals >= achievement.threshold;

            case 'betWin':
                return player.stats.betsWon >= achievement.threshold;

            case 'minHp':
                return player.stats.minHpReached >= achievement.threshold;

            case 'powersUsed':
                return player.stats.powersUsed >= achievement.threshold;

            case 'winGame':
                return GameState.isGameOver && GameState.winner && GameState.winner.id === player.id;

            default:
                return false;
        }
    },

    /**
     * عرض إشعار إنجاز
     */
    _displayAchievement(player, achievement) {
        NotificationManager.achievement(
            `🏆 ${achievement.name}`,
            `${player.name}: ${achievement.description}`
        );

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(
                `%c🏆 إنجاز مفتوح: ${achievement.name} - ${player.name}`,
                'color: #E8B84A; font-weight: bold;'
            );
        }
    }
};


// ==========================================================================
// 5. نظام التأثيرات البصرية (VFX System)
// ==========================================================================
const VFXSystem = {
    vfxLayer: null,

    init() {
        this.vfxLayer = document.getElementById('vfx-layer');
    },

    /**
     * عرض feedback ضخم وسط الشاشة (صح/خطأ)
     */
    showAnswerFeedback(isCorrect) {
        if (!this.vfxLayer) this.init();
        if (!this.vfxLayer) return;

        const feedback = document.createElement('div');
        feedback.className = `answer-feedback answer-feedback--${isCorrect ? 'correct' : 'wrong'}`;
        feedback.textContent = isCorrect ? '✓' : '✗';

        this.vfxLayer.appendChild(feedback);

        setTimeout(() => feedback.remove(), 1200);
    },

    /**
     * نقاط عائمة (+10 ذهب)
     * @param {Object} options
     * @param {number} options.amount - القيمة (موجبة/سالبة)
     * @param {string} options.label - نص إضافي
     * @param {Element} options.targetElement - العنصر الهدف (للموقع)
     * @param {boolean} options.isHp - هل هي قوت؟
     */
    showFloatingScore({ amount, label = '', targetElement = null, isHp = false }) {
        if (!this.vfxLayer) this.init();
        if (!this.vfxLayer) return;

        const floating = document.createElement('div');
        const isNegative = amount < 0;
        floating.className = `floating-score ${isNegative ? 'floating-score--negative' : ''}`;

        const icon = isHp ? '❤️' : '💰';
        const sign = amount > 0 ? '+' : '';
        floating.innerHTML = `${sign}${amount} ${icon} ${label}`;

        // تحديد الموقع
        let x, y;
        if (targetElement) {
            const rect = targetElement.getBoundingClientRect();
            x = rect.left + rect.width / 2;
            y = rect.top + rect.height / 2;
        } else {
            x = window.innerWidth / 2;
            y = window.innerHeight / 2;
        }

        floating.style.left = `${x}px`;
        floating.style.top = `${y}px`;
        floating.style.transform = 'translate(-50%, -50%)';

        this.vfxLayer.appendChild(floating);

        setTimeout(() => floating.remove(), 2000);
    },

    /**
     * بريق (sparkles) على عنصر
     */
    sparkleOn(element, count = 5) {
        if (!this.vfxLayer || !element) return;

        const rect = element.getBoundingClientRect();

        for (let i = 0; i < count; i++) {
            const sparkle = document.createElement('div');
            sparkle.className = 'vfx-sparkle';

            const x = rect.left + Math.random() * rect.width;
            const y = rect.top + Math.random() * rect.height;

            sparkle.style.left = `${x}px`;
            sparkle.style.top = `${y}px`;
            sparkle.style.animationDelay = `${i * 100}ms`;

            this.vfxLayer.appendChild(sparkle);

            setTimeout(() => sparkle.remove(), 2000);
        }
    },

    /**
     * هز الشاشة (للإجابة الخاطئة الحاسمة أو الأحداث)
     */
    shakeScreen(intensity = 'medium') {
        const container = document.getElementById('game-container');
        if (!container) return;

        const durations = { light: 300, medium: 500, heavy: 800 };
        container.classList.add(`screen-shake--${intensity}`);

        setTimeout(() => {
            container.classList.remove(`screen-shake--${intensity}`);
        }, durations[intensity] || 500);
    }
};


// ==========================================================================
// 6. نظام تدفق الدور (Turn Flow System)
// ==========================================================================
const TurnFlowSystem = {

    /**
     * بعد انتهاء سؤال (بإجابة صحيحة أو خاطئة أو سرقة)
     * يقرر: هل نذهب للاعب التالي، الجولة التالية، أو نهاية المستوى
     */
    advanceAfterQuestion() {
        // مسح التأثيرات المؤقتة للاعب الحالي
        const currentPlayer = GameState.getCurrentPlayer();
        currentPlayer.activeEffects.blockedTopic = null;
        currentPlayer.activeEffects.forcedTopic = null;
        currentPlayer.activeEffects.stealPrevented = false;
        currentPlayer.activeEffects.difficultyRevealed = false;

        // فحص الهزيمة
        if (currentPlayer.isDefeated()) {
            GameState.endGame();
            return 'gameover';
        }

        // فحص إنجازات بعد كل سؤال
        AchievementSystem.checkAll(currentPlayer);
        AchievementSystem.checkAll(GameState.getOpponent());

        // تحديد الخطوة التالية:
        // هل اللاعب الحالي هو الثاني في هذه الجولة؟
        // البنية: جولة = سؤال للاعب 1 ثم سؤال للاعب 2

        const isSecondPlayerOfRound = (GameState.currentPlayerIndex === 1);

        if (isSecondPlayerOfRound) {
            // انتهت الجولة كاملة (اللاعبان أجابا)
            GameState.switchPlayer(); // يرجع لـ 0
            GameState.nextRound();

            // فحص انتهاء المستوى
            if (GameState.isLevelComplete()) {
                return 'levelend';
            }

            return 'nextround';
        } else {
            // انتهى دور اللاعب 1، الدور الآن للاعب 2 في نفس الجولة
            GameState.switchPlayer();
            GameState.stealAttempted = false;
            return 'nextplayer';
        }
    },

    /**
     * بدء جولة جديدة (نفس المستوى)
     */
    startNextRound() {
        // لا حاجة لأي إعداد إضافي حالياً
        // ScreenManager سيعرض شاشة المواضيع تلقائياً
        ScreenManager.show('topics');
    },

    /**
     * الانتقال لدور اللاعب الثاني في نفس الجولة
     */
    proceedToNextPlayer() {
        ScreenManager.show('topics');
    },

    /**
     * معالجة نهاية المستوى
     */
    handleLevelEnd() {
        const result = processLevelEnd();

        // إشعار إتمام المستوى
        const level = GameState.getCurrentLevel();
        NotificationManager.success(
            `🏁 ${CONFIG.MESSAGES.LEVEL_COMPLETE}: ${level.name}`
        );

        // فحص مستويات مثالية
        if (result.rewards.p1.isPerfect) {
            NotificationManager.achievement(
                `⭐ مستوى مثالي!`,
                `${GameState.players[0].name}: +${result.rewards.p1.perfectBonus} ذهب`
            );
        }
        if (result.rewards.p2.isPerfect) {
            NotificationManager.achievement(
                `⭐ مستوى مثالي!`,
                `${GameState.players[1].name}: +${result.rewards.p2.perfectBonus} ذهب`
            );
        }

        // إذا كان آخر مستوى (البركان)، اذهب مباشرة لنهاية اللعبة بدون صندوق المكافآت
        setTimeout(() => {
            if (GameState.isLastLevel()) {
                GameState.endGame();
                const winner = GameState.winner;
                const endType = winner ? 'victory' : 'tie';
                ScreenManager.show('story').then(() => {
                    StoryScreen.show(endType);
                });
            } else {
                ScreenManager.show('loot');
            }
        }, 2000);
    }

};


// ==========================================================================
// 7. نظام الأحداث العشوائية (Random Events System)
// ==========================================================================
const RandomEventSystem = {

    // الأحداث التي تم تفعيلها (لمنع التكرار)
    triggeredEventIds: [],

    /**
     * فحص وتفعيل حدث عشوائي عند الحاجة
     * يُستدعى في بداية كل جولة (قبل اختيار الموضوع)
     * @returns {Object|null} الحدث المُفعَّل أو null
     */
    checkAndTrigger() {
        // هل هذه الجولة تحتوي على حدث؟
        if (!GameState.shouldTriggerEvent()) return null;

        // هل سبق تفعيل حدث في هذه الجولة؟
        if (GameState.currentEvent) return null;

        // اختيار حدث عشوائي (بدون تكرار)
        const event = getRandomEvent(this.triggeredEventIds);
        if (!event) return null;

        // تسجيل الحدث
        GameState.currentEvent = event;
        this.triggeredEventIds.push(event.id);

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(
                `%c🎭 حدث عشوائي: ${event.name} (${event.severity})`,
                'color: #E8A33D; font-weight: bold;'
            );
        }

        return event;
    },

    /**
     * تطبيق تأثير الحدث على GameState
     * يُستدعى بعد إغلاق مودال الحدث
     * @param {Object} event
     */
    applyEffect(event) {
        if (!event) return;

        const [p1, p2] = GameState.players;

        switch (event.effect) {

            // ============================================================
            // 1. غزوة الأشباح - كلا اللاعبين يخسران قوت
            // ============================================================
            case 'bothLoseHp':
                p1.removeHp(event.effectValue);
                p2.removeHp(event.effectValue);

                VFXSystem.shakeScreen('heavy');
                VFXSystem.showFloatingScore({ amount: -event.effectValue, isHp: true });

                if (CONFIG.DEV.LOG_EVENTS) {
                    console.log(`👻 كلا اللاعبين -${event.effectValue} قوت`);
                }
                break;

            // ============================================================
            // 2. كنز الجزيرة - كلا اللاعبين يكسبان قوت
            // ============================================================
            case 'bothGainHp':
                p1.addHp(event.effectValue);
                p2.addHp(event.effectValue);

                VFXSystem.showFloatingScore({ amount: event.effectValue, isHp: true });

                if (CONFIG.DEV.LOG_EVENTS) {
                    console.log(`💎 كلا اللاعبين +${event.effectValue} قوت`);
                }
                break;

            // ============================================================
            // 3. ضباب الصحراء - تقليص الوقت للنصف
            // ============================================================
            case 'halveTimer':
                GameState.activeEventEffects.timerMultiplier = event.effectValue;

                if (CONFIG.DEV.LOG_EVENTS) {
                    console.log(`🌫️ وقت الإجابة × ${event.effectValue}`);
                }
                break;

            // ============================================================
            // 4. همسة الجنّ - حذف إجابة خاطئة لكلا اللاعبين
            // ============================================================
            case 'removeOneWrongOptionForBoth':
                // سؤال لكل لاعب في هذه الجولة
                GameState.activeEventEffects.jinnUsesRemaining = GameState.players.filter(Boolean).length || 2;

                if (CONFIG.DEV.LOG_EVENTS) {
                    console.log(`🧞 همسة الجنّ: سيُحذف خيار خاطئ تلقائياً لكل لاعب في هذه الجولة`);
                }
                break;


            // ============================================================
            // 5. ليلة الذئاب - مضاعفة نقاط السرقة
            // ============================================================
            case 'doubleStealReward':
                GameState.activeEventEffects.stealMultiplier = 2;

                if (CONFIG.DEV.LOG_EVENTS) {
                    console.log(`🐺 نقاط السرقة مضاعفة`);
                }
                break;

            // ============================================================
            // 6. ظلّ الخسوف - نقاط السؤال نصف قيمتها
            // ============================================================
            case 'halveQuestionPoints':
                GameState.activeEventEffects.pointsMultiplier = event.effectValue;

                if (CONFIG.DEV.LOG_EVENTS) {
                    console.log(`🌑 نقاط الأسئلة × ${event.effectValue}`);
                }
                break;

            // ============================================================
            // 7. نفحة الجنوب - وقت إضافي لكلا اللاعبين
            // ============================================================
            case 'addTimeForBoth':
                GameState.activeEventEffects.bothGetTimeBonus = event.effectValue;

                if (CONFIG.DEV.LOG_EVENTS) {
                    console.log(`🌬️ +${event.effectValue} ثانية لكلا اللاعبين`);
                }
                break;

            // ============================================================
            // 8. دوّامة القدر - اختيار الموضوع عشوائياً
            // ============================================================
            case 'randomTopicForBoth':
                GameState.activeEventEffects.randomTopicForced = true;

                if (CONFIG.DEV.LOG_EVENTS) {
                    console.log(`🌀 الموضوع سيُختار عشوائياً`);
                }
                break;

            // ============================================================
            // 9. بركة الحظّ - مضاعفة نقاط السؤال
            // ============================================================
            case 'doubleQuestionPoints':
                GameState.activeEventEffects.pointsMultiplier = event.effectValue;

                if (CONFIG.DEV.LOG_EVENTS) {
                    console.log(`🌟 نقاط الأسئلة × ${event.effectValue}`);
                }
                break;

            default:
                console.warn(`⚠️ تأثير حدث غير معروف: ${event.effect}`);
        }
    },

    /**
     * تطبيق تأثير "همسة الجنّ" على شاشة السؤال
     * يُستدعى من QuestionScreen بعد عرض الخيارات
     */
    applyJinnEffect() {
        if (!GameState.activeEventEffects.jinnUsesRemaining || GameState.activeEventEffects.jinnUsesRemaining <= 0) {
            return;
        }

        const question = GameState.currentQuestion;
        if (!question) return;

        const optionBtns = document.querySelectorAll('#question-options .option-btn');
        const wrongOptions = [];

        optionBtns.forEach((btn, idx) => {
            if (
                idx !== question.correct &&
                !btn.disabled &&
                !btn.classList.contains('option-btn--disabled-power')
            ) {
                wrongOptions.push(btn);
            }
        });

        if (wrongOptions.length > 0) {
            const randomWrong = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
            randomWrong.classList.add('option-btn--disabled-power');
            randomWrong.disabled = true;

            NotificationManager.show({
                title: '🧞 همسة الجنّ',
                message: 'تم حذف إجابة خاطئة تلقائياً',
                type: 'success',
                icon: '🧞'
            });

            GameState.activeEventEffects.jinnUsesRemaining--;
        }
    },

    /**
     * تطبيق تأثير "دوّامة القدر" - اختيار موضوع عشوائي
     * يُستدعى من TopicsScreen عند تفعيل الشاشة
     * @param {Player} player
     * @returns {string|null} topicKey المُختار عشوائياً
     */
    applyVortexEffect(player) {
        if (!GameState.activeEventEffects.randomTopicForced) return null;

        const levelKey = GameState.getCurrentLevelKey();
        const available = player.getAvailableTopics(levelKey, getTopicKeys());

        if (available.length === 0) return null;

        const randomTopic = available[Math.floor(Math.random() * available.length)];

        NotificationManager.show({
            title: '🌀 دوّامة القدر',
            message: `تم اختيار: ${getTopicInfo(randomTopic).name}`,
            type: 'warning',
            icon: '🌀'
        });

        return randomTopic;
    },

    /**
     * إعادة تعيين النظام (بداية لعبة جديدة)
     */
    reset() {
        this.triggeredEventIds = [];
    }
};


// ==========================================================================
// 8. نظام القدرات (Power System)
// ==========================================================================
const PowerSystem = {

    // أيقونات (emoji) لكل قدرة — تُستخدم في الإشعارات
    POWER_ICONS: {
        sword_single: '⚔️',
        sword_double: '🗡️',
        sandglass: '⏳',
        sandstorm: '🌪️',
        chains: '⛓️',
        forbidden_seal: '🚫',
        knight_shield: '🛡️',
        sultan_seal: '👑'
    },

    // مسارات أيقونات PNG لواجهة HUD
    POWER_IMAGE_ICONS: {
        sword_single: 'assets/images/power_icons/icon_sword_single.png',
        sword_double: 'assets/images/power_icons/icon_sword_double.png',
        sandglass: 'assets/images/power_icons/icon_sandglass.png',
        sandstorm: 'assets/images/power_icons/icon_sandstorm.png',
        chains: 'assets/images/power_icons/icon_chains.png',
        forbidden_seal: 'assets/images/power_icons/icon_seal.png',
        knight_shield: 'assets/images/power_icons/icon_shield.png',
        sultan_seal: 'assets/images/power_icons/icon_sultan_seal.png'
    },

    /**
     * الحصول على أيقونة قدرة (emoji للإشعارات)
     */
    getIcon(powerId) {
        return this.POWER_ICONS[powerId] || '✨';
    },

    /**
     * شراء قدرة من المتجر
     * @param {Player} player
     * @param {string} powerId
     * @returns {Object}
     */
    purchase(player, powerId) {
        const result = player.purchasePower(powerId);

        if (result.success) {
            const power = getPowerById(powerId);
            VFXSystem.showFloatingScore({
                amount: -power.cost,
                isHp: true,
                label: power.name
            });

            NotificationManager.success(
                `تم شراء ${power.name}`,
                `${this.getIcon(powerId)} -${power.cost} قوت`
            );

            this.refreshHUDPowers(this._detectPhase());

            // تحديث شريط القدرات في شاشة السؤال إذا كان موجوداً
            if (typeof this.buildActivePowersBar === 'function') {
                this.buildActivePowersBar(player);
            }

            AchievementSystem.checkAll(player, 'purchase');
        } else {
            NotificationManager.error(result.message);
        }


        return result;
    },

    /**
     * استخدام قدرة
     * @param {Player} player - اللاعب المستخدم
     * @param {string} powerId - معرّف القدرة
     * @param {Object} context - سياق الاستخدام
     * @returns {Object}
     */
    use(player, powerId, context = {}) {
        const power = getPowerById(powerId);
        if (!power) return { success: false, message: 'قدرة غير موجودة' };

        if (!player.hasPower(powerId)) {
            return { success: false, message: 'لا تملك هذه القدرة' };
        }

        // التحقق من إمكانية الاستخدام في هذا التوقيت
        const canUse = this._canUseNow(power, context);
        if (!canUse.allowed) {
            NotificationManager.warning(canUse.reason);
            return { success: false, message: canUse.reason };
        }

        // التحقق من درع الفارس (استخدام يدوي مُجهّز مسبقاً)
        const opponent = GameState.getOpponent();
        if (power.target === 'opponent' && context.checkShield && opponent.activeEffects.manualShieldArmed) {
            opponent.activeEffects.manualShieldArmed = false;
            player.usePower(powerId);

            this._showVFX('shield');
            NotificationManager.warning(
                '🛡️ درع الفارس!',
                `${opponent.name} صدّ الهجمة`
            );

            if (typeof this.refreshHUDPowers === 'function' && typeof this._detectPhase === 'function') {
                this.refreshHUDPowers(this._detectPhase());
            }

            return { success: true, blocked: true, message: 'تم صدّ الهجمة بدرع الفارس' };
        }


        // تنفيذ التأثير
        const result = this._executeEffect(player, power, context);

        if (result.success) {
            player.usePower(powerId);

            // فحص إنجاز المحارب
            AchievementSystem.checkAll(player, 'powerUsed');
        }

        return result;
    },

    /**
     * التحقق من إمكانية الاستخدام في هذا التوقيت
     */
    _canUseNow(power, context) {
        const currentPhase = context.phase || this._detectPhase();
        const interactivePhases = ['topicSelection', 'answering'];

        if (!interactivePhases.includes(currentPhase)) {
            return { allowed: false, reason: 'لا يمكن استخدام القدرة الآن' };
        }

        // قدرات تحتاج وجود سؤال فعلي
        const questionOnlyEffects = [
            'removeOneWrongOption',
            'removeTwoWrongOptions',
            'addTimeToSelf'
        ];

        if (questionOnlyEffects.includes(power.effect) && currentPhase !== 'answering') {
            return { allowed: false, reason: 'هذه القدرة تعمل أثناء السؤال فقط' };
        }

        // سيف الفصل وسيف الحق المزدوج لا يمكن استخدامهما معاً في نفس السؤال
        if (power.id === 'sword_single' && GameState.swordUsedThisQuestion === 'double') {
            return { allowed: false, reason: 'لقد استخدمت سيف الحق المزدوج في هذا السؤال' };
        }
        if (power.id === 'sword_double' && GameState.swordUsedThisQuestion === 'single') {
            return { allowed: false, reason: 'لقد استخدمت سيف الفصل في هذا السؤال' };
        }

        return { allowed: true };
    },


    /**
     * تنفيذ تأثير القدرة
     */
    _executeEffect(player, power, context) {
        const opponent = player === GameState.players[0] ? GameState.players[1] : GameState.players[0];

        switch (power.effect) {
            // ============================================================
            // سيف الفصل - حذف إجابة خاطئة واحدة
            // ============================================================
            case 'removeOneWrongOption': {
                const result = this._removeWrongOptions(1, context);
                if (result.success) {
                    GameState.swordUsedThisQuestion = 'single';
                    this.refreshHUDPowers(this._detectPhase());
                }
                return result;
            }

            // ============================================================
            // سيف الحق المزدوج - حذف إجابتين خاطئتين
            // ============================================================
            case 'removeTwoWrongOptions': {
                const result = this._removeWrongOptions(2, context);
                if (result.success) {
                    GameState.swordUsedThisQuestion = 'double';
                    this.refreshHUDPowers(this._detectPhase());
                }
                return result;
            }

            // ============================================================
            // رمل الساعة - إضافة وقت للاعب الحالي
            // ============================================================
            case 'addTimeToSelf':
                if (GameState.timer && GameState.timer.isRunning) {
                    GameState.timer.adjust(power.effectValue);
                    this._showVFX('magic');

                    NotificationManager.success(
                        `⏳ ${power.name}`,
                        `+${power.effectValue} ثانية`
                    );

                    return { success: true, message: `+${power.effectValue} ثانية` };
                }
                return { success: false, message: 'المؤقت غير نشط' };

            // ============================================================
            // عاصفة الصحراء - إنقاص وقت الخصم
            // ============================================================
            case 'reduceTimeForOpponent': {
                const isOpponentAnswering = opponent === GameState.getCurrentPlayer()
                    && GameState.timer
                    && GameState.timer.isRunning;

                if (isOpponentAnswering) {
                    // الخصم يجيب الآن — نقلّص المؤقت الجاري مباشرةً
                    GameState.timer.adjust(-power.effectValue);
                } else {
                    // نحفظ الخصم لسؤاله القادم
                    opponent.applyEffect('timeReduction', power.effectValue);
                }

                this._showVFX('sword');

                NotificationManager.success(
                    `🌪️ ${power.name}`,
                    isOpponentAnswering
                        ? `${opponent.name} خسر ${power.effectValue} ثانية!`
                        : `${opponent.name} سيخسر ${power.effectValue} ثانية في سؤاله القادم`
                );

                return { success: true, message: `خصم ${power.effectValue} ثانية من ${opponent.name}` };
            }

            // ============================================================
            // قيد الأسير - اختيار موضوع الخصم
            // ============================================================
            case 'chooseTopicForOpponent':
                if (!context.forcedTopicKey) {
                    return { success: false, message: 'يجب اختيار موضوع لإلزام الخصم' };
                }

                opponent.applyEffect('forcedTopic', context.forcedTopicKey);
                this._showVFX('magic');

                const topicInfo = getTopicInfo(context.forcedTopicKey);
                NotificationManager.success(
                    `⛓️ ${power.name}`,
                    `${opponent.name} مُلزَم بـ "${topicInfo.name}"`
                );

                return { success: true, message: `ألزمت ${opponent.name} بموضوع ${topicInfo.name}` };

            // ============================================================
            // حرمة الديار - حظر موضوع على الخصم
            // ============================================================
            case 'blockTopicForOpponent':
                if (!context.blockedTopicKey) {
                    return { success: false, message: 'يجب اختيار موضوع لحظره' };
                }

                opponent.applyEffect('blockedTopic', context.blockedTopicKey);
                this._showVFX('magic');

                const blockedInfo = getTopicInfo(context.blockedTopicKey);
                NotificationManager.success(
                    `🚫 ${power.name}`,
                    `${opponent.name} محظور من "${blockedInfo.name}"`
                );

                return { success: true, message: `حظرت ${blockedInfo.name} على ${opponent.name}` };

            // ============================================================
            // درع الفارس - يُستخدم تلقائياً عند الهجوم (reactive)
            // ============================================================
            case 'cancelOpponentAttack':
                player.applyEffect('manualShieldArmed', true);
                this._showVFX('shield');

                NotificationManager.success(
                    `🛡️ ${power.name}`,
                    'تم تجهيز الدرع لصدّ الهجمة القادمة'
                );

                return { success: true, message: 'درع الفارس مُجهَّز' };


            // ============================================================
            // ختم السلطان - منع السرقة
            // ============================================================
            case 'preventSteal':
                player.applyEffect('stealPrevented', true);
                this._showVFX('shield');

                NotificationManager.success(
                    `👑 ${power.name}`,
                    'سؤالك محميّ من السرقة'
                );

                return { success: true, message: 'السرقة ممنوعة في هذا السؤال' };


        }
    },

    /**
     * حذف خيارات خاطئة من شاشة السؤال
     */
    _removeWrongOptions(count, context) {
        const question = GameState.currentQuestion;
        if (!question) return { success: false, message: 'لا يوجد سؤال حالي' };

        const correctIndex = question.correct;
        const optionButtons = document.querySelectorAll('#question-options .option-btn');

        // جمع الخيارات الخاطئة غير المحذوفة
        const wrongOptions = [];
        optionButtons.forEach((btn, idx) => {
            if (idx !== correctIndex &&
                !btn.classList.contains('option-btn--disabled-power') &&
                !btn.disabled) {
                wrongOptions.push({ btn, idx });
            }
        });

        if (wrongOptions.length === 0) {
            return { success: false, message: 'لا توجد خيارات يمكن حذفها' };
        }

        // اختيار عشوائي
        const toRemove = Math.min(count, wrongOptions.length);
        const shuffled = wrongOptions.sort(() => Math.random() - 0.5);

        for (let i = 0; i < toRemove; i++) {
            const { btn } = shuffled[i];
            btn.classList.add('option-btn--disabled-power');
            btn.disabled = true;
        }

        this._showVFX('sword');

        const powerName = count === 1 ? 'سيف الفصل' : 'سيف الحقّ المزدوج';
        NotificationManager.success(
            `⚔️ ${powerName}`,
            `تم حذف ${toRemove} ${toRemove === 1 ? 'إجابة خاطئة' : 'إجابتين خاطئتين'}`
        );

        return { success: true, removed: toRemove };
    },

    /**
     * عرض تأثير بصري
     */
    _showVFX(type) {
        const vfxLayer = document.getElementById('vfx-layer');
        if (!vfxLayer) return;

        const vfx = document.createElement('div');

        switch (type) {
            case 'sword':
                vfx.className = 'power-vfx-sword';
                vfx.textContent = '⚔️';
                break;
            case 'shield':
                vfx.className = 'power-vfx-shield';
                vfx.textContent = '🛡️';
                break;
            case 'magic':
                vfx.className = 'power-vfx-magic';
                vfx.textContent = '✨';
                break;
            default:
                return;
        }

        vfxLayer.appendChild(vfx);
        setTimeout(() => vfx.remove(), 2000);
    },

    /**
     * بناء شريط القدرات النشطة في شاشة السؤال
     */
    buildActivePowersBar(player) {
        const container = document.getElementById('active-powers');
        if (!container) return;

        container.innerHTML = '';

        if (player.powers.length === 0) return;

        // تجميع القدرات (لعدّ المكرر)
        const powerCounts = {};
        player.powers.forEach(powerId => {
            powerCounts[powerId] = (powerCounts[powerId] || 0) + 1;
        });

        // بناء الأزرار
        Object.entries(powerCounts).forEach(([powerId, count]) => {
            const power = getPowerById(powerId);
            if (!power) return;

            const btn = document.createElement('button');
            btn.className = 'active-power-btn';
            btn.dataset.powerId = powerId;

            // أيقونة
            btn.textContent = this.getIcon(powerId);

            // Tooltip
            const tooltip = document.createElement('span');
            tooltip.className = 'power-tooltip';
            tooltip.textContent = power.name;
            btn.appendChild(tooltip);

            // Badge (عدد)
            if (count > 1) {
                const badge = document.createElement('span');
                badge.className = 'power-badge';
                badge.textContent = count;
                btn.appendChild(badge);
            }

            // تعطيل لو لا يمكن الاستخدام الآن
            const canUse = this._canUseNow(power, { phase: 'answering' });
            if (!canUse.allowed) {
                btn.disabled = true;
            }

            // مستمع النقر
            btn.addEventListener('click', () => {
                this._handlePowerButtonClick(player, powerId);
            });

            container.appendChild(btn);
        });
    },

    /**
     * معالجة النقر على زر قدرة في شريط القدرات
     */
    _handlePowerButtonClick(player, powerId) {
        const power = getPowerById(powerId);
        if (!power) return;

        // Verify this player actually has this power
        if (!player.hasPower(powerId)) {
            NotificationManager.warning('لا تملك هذه القدرة');
            return;
        }

        // القدرات التي تحتاج اختيار (مثل قيد الأسير، حرمة الديار)
        if (power.effect === 'chooseTopicForOpponent' || power.effect === 'blockTopicForOpponent') {
            this._showTopicSelectionForPower(player, powerId, power);
            return;
        }

        // القدرات المباشرة
        const result = this.use(player, powerId, { phase: 'answering', checkShield: true });

        if (result.success && !result.blocked) {
            this.buildActivePowersBar(player);
            this.refreshHUDPowers(this._detectPhase());
        }
    },

    /**
     * عرض اختيار موضوع لقدرة (قيد الأسير / حرمة الديار)
     */
    _showTopicSelectionForPower(player, powerId, power) {
        const opponent = GameState.getOpponent();
        const levelKey = GameState.getCurrentLevelKey();
        const availableTopics = opponent.getAvailableTopics(levelKey, getTopicKeys());

        if (availableTopics.length === 0) {
            NotificationManager.warning('لا توجد مواضيع متاحة للخصم');
            return;
        }

        // بناء قائمة اختيار بسيطة (مودال مؤقت)
        const topicListHtml = availableTopics.map(topicKey => {
            const info = getTopicInfo(topicKey);
            return `<button class="btn btn--wood btn--small" 
                        data-action="power-select-topic" 
                        data-topic-key="${topicKey}" 
                        data-power-id="${powerId}">
                        <span class="btn-text">${info.name}</span>
                    </button>`;
        }).join('');

        const actionLabel = power.effect === 'chooseTopicForOpponent'
            ? `اختر موضوعاً يُلزَم به ${opponent.name}`
            : `اختر موضوعاً يُحظر على ${opponent.name}`;

        // استخدام مودال القواعد مؤقتاً
        const rulesBody = document.getElementById('rules-body');
        const rulesTitle = document.querySelector('#modal-rules .modal-title');

        if (rulesBody && rulesTitle) {
            rulesTitle.textContent = `${this.getIcon(powerId)} ${power.name}`;
            rulesBody.innerHTML = `
                <p style="text-align:center; margin-bottom: 16px; font-size: 18px;">
                    ${actionLabel}
                </p>
                <div style="display: flex; flex-direction: column; gap: 8px; align-items: center;">
                    ${topicListHtml}
                </div>
            `;

            ModalManager.open('rules');
        }
    },

    /**
     * معالجة اختيار موضوع لقدرة (يُستدعى من EventHandlers)
     */
    handleTopicSelectedForPower(powerId, topicKey) {
        const player = GameState.getCurrentPlayer();
        const power = getPowerById(powerId);
        if (!power) return;

        const context = {
            phase: this._detectPhase(),
            checkShield: true
        };

        if (power.effect === 'chooseTopicForOpponent') {
            context.forcedTopicKey = topicKey;
        } else if (power.effect === 'blockTopicForOpponent') {
            context.blockedTopicKey = topicKey;
        }

        ModalManager.close();

        const result = this.use(player, powerId, context);

        if (result.success && !result.blocked) {
            this.buildActivePowersBar(player);
        }
    },

    _detectPhase() {
        return GameState.currentScreen === 'question' ? 'answering' : 'topicSelection';
    },

    refreshHUDPowers(phase = this._detectPhase()) {
        if (!GameState.players[0] || !GameState.players[1]) return;

        const [p1, p2] = GameState.players;

        // في شاشة السؤال، يجب أن يكون كلا اللاعبين قادرين على استخدام الأسلحة
        const p1Interactive = phase === 'answering' || GameState.currentPlayerIndex === 0;
        const p2Interactive = phase === 'answering' || GameState.currentPlayerIndex === 1;

        this.renderPlayerPowers(
            document.getElementById('hud-p1-powers'),
            p1,
            phase,
            p1Interactive
        );

        this.renderPlayerPowers(
            document.getElementById('hud-p2-powers'),
            p2,
            phase,
            p2Interactive
        );

        this.renderPlayerPowers(
            document.getElementById('hud-p1-powers-mini'),
            p1,
            phase,
            p1Interactive
        );

        this.renderPlayerPowers(
            document.getElementById('hud-p2-powers-mini'),
            p2,
            phase,
            p2Interactive
        );
    },

    renderPlayerPowers(container, player, phase = 'topicSelection', interactive = false) {
        if (!container || !player) return;

        container.innerHTML = '';

        if (!player.powers || player.powers.length === 0) return;

        const counts = {};
        player.powers.forEach(powerId => {
            counts[powerId] = (counts[powerId] || 0) + 1;
        });

        Object.entries(counts).forEach(([powerId, count]) => {
            const power = getPowerById(powerId);
            if (!power) return;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'hud-power-btn';
            btn.title = power.name;
            btn.dataset.powerId = powerId; // Add data attribute for debugging

            const canUse = interactive ? this._canUseNow(power, { phase }) : { allowed: false };
            btn.disabled = !interactive || !canUse.allowed;

            const imgSrc = this.POWER_IMAGE_ICONS[powerId] || '';
            btn.innerHTML = `
                <img class="hud-power-icon" src="${imgSrc}" alt="${power.name}">
                <span class="hud-power-name">${power.name}</span>
                ${count > 1 ? `<span class="hud-power-count">${count}</span>` : ''}
            `;

            if (interactive && canUse.allowed) {
                // Store player reference in closure to ensure correct player is passed
                const clickHandler = () => {
                    this._handleInlinePowerClick(player, powerId, phase);
                };
                btn.addEventListener('click', clickHandler);
            }

            container.appendChild(btn);
        });
    },

    _handleInlinePowerClick(player, powerId, phase) {
        const power = getPowerById(powerId);
        if (!power) return;

        // Verify this player actually has this power
        if (!player.hasPower(powerId)) {
            NotificationManager.warning('لا تملك هذه القدرة');
            return;
        }

        if (power.effect === 'chooseTopicForOpponent' || power.effect === 'blockTopicForOpponent') {
            this._showTopicSelectionForPower(player, powerId, power);
            return;
        }

        const result = this.use(player, powerId, {
            phase,
            checkShield: true
        });

        if (result.success && !result.blocked) {
            this.refreshHUDPowers(this._detectPhase());
        }
    },

};

// ==========================================================================
// 9. نظام صندوق المكافآت (Loot System)
// ==========================================================================
const LootSystem = {

    /**
     * توليد مكافآت لكلا اللاعبين في نهاية المستوى
     * @returns {Object} { p1: {...}, p2: {...} }
     */
    generateRewards() {
        const level = GameState.getCurrentLevel();
        const [p1, p2] = GameState.players;

        return {
            p1: this._generateForPlayer(p1, level),
            p2: this._generateForPlayer(p2, level)
        };
    },

    /**
     * توليد مكافآت للاعب واحد
     */
    _generateForPlayer(player, level) {
        // قوت عشوائي (بين الحد الأدنى والأقصى)
        const minHp = level.hpRewardOnComplete || 15;
        const maxHp = minHp + 15;
        const hpReward = Math.floor(Math.random() * (maxHp - minHp + 1)) + minHp;

        // قدرتان عشوائيتان (بدون تكرار)
        const ownedPowers = player.powers;
        const power1 = getRandomPower(ownedPowers);
        const power2 = getRandomPower([...ownedPowers, power1.id]);

        return {
            hp: hpReward,
            powers: [power1, power2]
        };
    },

    /**
     * تطبيق المكافآت على اللاعبين
     * @param {Object} rewards - { p1: {...}, p2: {...} }
     */
    applyRewards(rewards) {
        const [p1, p2] = GameState.players;

        // اللاعب 1
        p1.addHp(rewards.p1.hp);
        rewards.p1.powers.forEach(power => {
            p1.addPower(power.id);
        });

        // اللاعب 2
        p2.addHp(rewards.p2.hp);
        rewards.p2.powers.forEach(power => {
            p2.addPower(power.id);
        });

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`🎁 مكافآت ${p1.name}: +${rewards.p1.hp} قوت + ${rewards.p1.powers.map(p => p.name).join(', ')}`);
            console.log(`🎁 مكافآت ${p2.name}: +${rewards.p2.hp} قوت + ${rewards.p2.powers.map(p => p.name).join(', ')}`);
        }
    }
};

// ==========================================================================
// 10. نظام الإعداد الأولي
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    VFXSystem.init();
});


// ==========================================================================
// 11. رسالة تأكيد التحميل
// ==========================================================================
if (typeof CONFIG !== 'undefined' && CONFIG.DEV.LOG_EVENTS) {
    console.log(
        '%c⚙️ systems.js جاهز - ScoreSystem, StealSystem, BetSystem, AchievementSystem, VFXSystem, TurnFlowSystem, RandomEventSystem, PowerSystem, LootSystem',
        'color: #6B8E3D; font-weight: bold; font-size: 13px;'
    );
}
