/**
 * ==========================================================================
 * سباع الجزيرة - منطق الشاشات
 * ==========================================================================
 * يحتوي هذا الملف على:
 *   - SplashScreen: شاشة البداية
 *   - PlayersScreen: إدخال الأسماء
 *   - StoryScreen: عرض القصة
 *   - TopicsScreen, QuestionScreen, LootScreen, EndScreen (في مراحل لاحقة)
 * ==========================================================================
 */


// ==========================================================================
// 1. شاشة البداية (Splash Screen)
// ==========================================================================
const SplashScreen = {
    bgElement: null,
    isInitialized: false,

    /**
     * تهيئة الشاشة (يُستدعى مرة واحدة)
     */
    init() {
        if (this.isInitialized) return;

        this.bgElement = document.querySelector('.splash-bg');

        // محاولة تحميل الخلفية لو كانت الصورة متوفرة
        this._tryLoadBackground();

        // مستمعات تفاعلية للأزرار
        this._setupButtonEffects();

        this.isInitialized = true;

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log('%c🎬 SplashScreen جاهزة', 'color: #3DB5C7;');
        }
    },

    /**
     * تفعيل الشاشة (يُستدعى في كل مرة نعود فيها)
     */
    activate() {
        this.init();
        // يمكن إعادة تشغيل الأنيميشن هنا لاحقاً
    },

    /**
     * محاولة تحميل صورة الخلفية
     */
    _tryLoadBackground() {
        const img = new Image();
        img.onload = () => {
            if (this.bgElement) {
                this.bgElement.classList.add('splash-bg--loaded');
            }
        };
        img.onerror = () => {
            if (CONFIG.DEV.LOG_EVENTS) {
                console.log('ℹ️ خلفية Splash غير متوفرة - استخدام CSS fallback');
            }
        };
        img.src = 'assets/images/backgrounds/bg_splash.jpg';
    },

    /**
     * إضافة تأثيرات تفاعلية للأزرار
     */
    _setupButtonEffects() {
        const buttons = document.querySelectorAll('#screen-splash .btn');

        buttons.forEach(btn => {
            // تأثير click ripple
            btn.addEventListener('click', (e) => this._createRipple(e, btn));
        });
    },

    /**
     * إنشاء تأثير موجة عند الضغط
     */
    _createRipple(event, button) {
        const ripple = document.createElement('span');
        ripple.className = 'btn-ripple';

        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            top: ${y}px;
            left: ${x}px;
            background: rgba(255, 248, 231, 0.4);
            border-radius: 50%;
            transform: scale(0);
            animation: clickRipple 0.6s ease-out;
            pointer-events: none;
        `;

        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
    }
};


// ==========================================================================
// 2. شاشة إدخال الأسماء (Players Screen)
// ==========================================================================
const PlayersScreen = {
    p1Input: null,
    p2Input: null,
    isInitialized: false,

    init() {
        if (this.isInitialized) return;

        this.p1Input = document.getElementById('player1-name');
        this.p2Input = document.getElementById('player2-name');

        this._setupInputs();

        this.isInitialized = true;

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log('%c⚔️ PlayersScreen جاهزة', 'color: #3DB5C7;');
        }
    },

    activate() {
        this.init();
        // تركيز تلقائي على الحقل الأول
        setTimeout(() => {
            if (this.p1Input) this.p1Input.focus();
        }, 600);

        // إعادة تعيين الحقول (في حال العودة من شاشة أخرى)
        if (this.p1Input) this.p1Input.value = '';
        if (this.p2Input) this.p2Input.value = '';
    },

    _setupInputs() {
        // Enter للتنقل بين الحقول أو التأكيد
        if (this.p1Input) {
            this.p1Input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.p2Input?.focus();
                }
            });

            // تنظيف الإدخال الحي (منع الأحرف الخاصة)
            this.p1Input.addEventListener('input', (e) => this._sanitizeInput(e.target));
        }

        if (this.p2Input) {
            this.p2Input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    // استدعاء فعل التأكيد
                    const confirmBtn = document.querySelector('[data-action="confirm-players"]');
                    if (confirmBtn) confirmBtn.click();
                }
            });

            this.p2Input.addEventListener('input', (e) => this._sanitizeInput(e.target));
        }
    },

    /**
     * تنظيف الإدخال من الأحرف غير المرغوبة
     */
    _sanitizeInput(input) {
        // إزالة الأحرف الخاصة (احتفاظ بالعربية والإنجليزية والأرقام والمسافة)
        const cleaned = input.value.replace(/[^\u0600-\u06FFa-zA-Z0-9\s]/g, '');
        if (cleaned !== input.value) {
            input.value = cleaned;
        }
    },

    /**
     * الحصول على الأسماء المدخلة
     */
    getNames() {
        return {
            p1: this.p1Input?.value.trim() || '',
            p2: this.p2Input?.value.trim() || ''
        };
    }
};


// ==========================================================================
// 3. شاشة القصة (Story Screen)
// ==========================================================================
const StoryScreen = {
    titleElement: null,
    textElement: null,
    bgElement: null,
    continueBtn: null,

    currentStoryStep: 'intro',  // intro | beach | forest | volcano
    typewriterActive: false,
    typewriterTimeout: null,
    fullText: '',

    isInitialized: false,

    init() {
        if (this.isInitialized) return;

        this.titleElement = document.getElementById('story-title');
        this.textElement = document.getElementById('story-text');
        this.bgElement = document.getElementById('story-bg');
        this.continueBtn = document.querySelector('[data-action="continue-story"]');

        this.isInitialized = true;

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log('%c📖 StoryScreen جاهزة', 'color: #3DB5C7;');
        }
    },

    /**
     * عرض قصة معيّنة
     * @param {string} storyKey - 'intro' | 'beach' | 'forest' | 'volcano' | 'victory' | 'tie' | 'defeat'
     */
    show(storyKey) {
        this.init();
        this.currentStoryStep = storyKey;

        const storyData = this._getStoryData(storyKey);
        if (!storyData) {
            console.error(`❌ قصة غير موجودة: ${storyKey}`);
            return;
        }

        // تحديث الخلفية حسب المستوى
        this._updateBackground(storyKey);

        // عرض العنوان
        if (this.titleElement) {
            this.titleElement.textContent = storyData.title;
        }

        // إظهار زر المتابعة من بداية السرد
        if (this.continueBtn) {
            this.continueBtn.style.visibility = 'visible';
            this.continueBtn.classList.remove('animate-fade-up');
        }


        // بدء تأثير الكتابة
        this._startTypewriter(storyData.text);
    },

    /**
     * جلب بيانات القصة حسب المفتاح
     */
    _getStoryData(key) {
        if (key === 'intro') return STORY.intro;
        if (STORY.levels[key]) return STORY.levels[key];
        if (key === 'victory') return { title: 'البطل المطلق', text: STORY.endings.victory };
        if (key === 'tie') return { title: 'تعادل السباع', text: STORY.endings.tie };
        if (key === 'defeat') return { title: 'نهاية الرحلة', text: STORY.endings.defeat };
        return null;
    },

    /**
     * تحديث الخلفية حسب المستوى
     */
    _updateBackground(key) {
        if (!this.bgElement) return;

        // إزالة الكلاسات القديمة
        this.bgElement.classList.remove('story-bg--intro', 'story-bg--beach', 'story-bg--forest', 'story-bg--volcano');

        // إضافة الكلاس الجديد
        this.bgElement.classList.add(`story-bg--${key}`);
    },

    /**
     * تأثير الكتابة حرفاً حرفاً
     */
    _startTypewriter(text) {
        if (!this.textElement) return;

        // إلغاء أي كتابة سابقة
        this._stopTypewriter();

        this.fullText = text;
        this.textElement.textContent = '';
        this.typewriterActive = true;

        // إضافة مؤشر كتابة وميض
        const cursor = document.createElement('span');
        cursor.className = 'typewriter-cursor';
        this.textElement.appendChild(cursor);

        let charIndex = 0;
        const textNode = document.createTextNode('');
        this.textElement.insertBefore(textNode, cursor);

        const speed = CONFIG.UI.STORY_TEXT_SPEED;

        const typeChar = () => {
            if (!this.typewriterActive) return;

            if (charIndex < text.length) {
                textNode.textContent += text[charIndex];
                charIndex++;

                // السرعة: أبطأ عند علامات الترقيم
                let delay = speed;
                const char = text[charIndex - 1];
                if (char === '.' || char === '،') delay = speed * 6;
                else if (char === '؟' || char === '!') delay = speed * 8;
                else if (char === '\n') delay = speed * 10;

                this.typewriterTimeout = setTimeout(typeChar, delay);
            } else {
                // انتهى
                this.typewriterActive = false;
                cursor.remove();
                this._onTypewriterComplete();
            }
        };

        typeChar();
    },

    /**
     * تخطّي الكتابة (عند الضغط)
     */
    skipTypewriter() {
        if (!this.typewriterActive) return;

        this._stopTypewriter();

        if (this.textElement) {
            this.textElement.textContent = this.fullText;
        }

        this._onTypewriterComplete();
    },

    /**
     * إيقاف الكتابة
     */
    _stopTypewriter() {
        this.typewriterActive = false;
        if (this.typewriterTimeout) {
            clearTimeout(this.typewriterTimeout);
            this.typewriterTimeout = null;
        }
    },

    /**
     * بعد انتهاء الكتابة
     */
    _onTypewriterComplete() {
        if (this.continueBtn) {
            this.continueBtn.style.visibility = 'visible';
        }
    },


    /**
     * معالجة النقر على زر المتابعة
     */
    handleContinue() {
        // لو الكتابة لا زالت جارية، اتخطاها
        if (this.typewriterActive) {
            this.skipTypewriter();
            return;
        }

        // لو انتهت، انتقل للشاشة التالية حسب المرحلة
        this._proceedToNext();
    },

    /**
     * الانتقال للشاشة التالية
     */
    _proceedToNext() {
        // لو الكتابة لا زالت جارية، اتخطاها
        if (this.typewriterActive) {
            this.skipTypewriter();
            return;
        }

        switch (this.currentStoryStep) {
            case 'intro':
                // بعد المقدمة، نعرض قصة المستوى الأول
                this.show('beach');
                break;

            case 'beach':
            case 'forest':
            case 'volcano':
                // الانتقال لشاشة اختيار الموضوع
                ScreenManager.show('topics');
                break;

            case 'victory':
            case 'tie':
            case 'defeat':
                ScreenManager.show('end');
                break;

            default:
                ScreenManager.show('splash');
        }
    }

};


// ==========================================================================
// 4. الشاشات المستقبلية (Placeholders)
// ==========================================================================

// ==========================================================================
// شاشة اختيار الموضوع (Topics Screen)
// ==========================================================================
const TopicsScreen = {
    // مراجع DOM
    screenElement: null,
    bgElement: null,
    hexagonsGrid: null,
    instructionElement: null,
    betButton: null,
    shopButton: null,

    // HUD elements
    hud: {
        p1Name: null, p1Gold: null, p1Hp: null, p1Streak: null,
        p2Name: null, p2Gold: null, p2Hp: null, p2Streak: null,
        levelName: null, roundCurrent: null, roundTotal: null, turn: null
    },

    isInitialized: false,

    /**
     * تهيئة الشاشة (مرة واحدة)
     */
    init() {
        if (this.isInitialized) return;

        this.screenElement = document.getElementById('screen-topics');
        this.bgElement = document.getElementById('topics-bg');
        this.hexagonsGrid = document.getElementById('hexagons-grid');
        this.instructionElement = document.getElementById('topics-instruction');
        this.betButton = document.getElementById('btn-bet');
        this.shopButton = document.querySelector('[data-action="open-shop"]');

        // HUD references
        this.hud.p1Name = document.getElementById('hud-p1-name');
        this.hud.p1Gold = document.getElementById('hud-p1-gold');
        this.hud.p1Hp = document.getElementById('hud-p1-hp');
        this.hud.p1Streak = document.getElementById('hud-p1-streak');

        this.hud.p2Name = document.getElementById('hud-p2-name');
        this.hud.p2Gold = document.getElementById('hud-p2-gold');
        this.hud.p2Hp = document.getElementById('hud-p2-hp');
        this.hud.p2Streak = document.getElementById('hud-p2-streak');

        this.hud.levelName = document.getElementById('hud-level-name');
        this.hud.roundCurrent = document.getElementById('hud-round-current');
        this.hud.roundTotal = document.getElementById('hud-round-total');
        this.hud.turn = document.getElementById('hud-turn');

        this.isInitialized = true;

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log('%c🗺️ TopicsScreen جاهزة', 'color: #3DB5C7;');
        }
    },

    /**
     * تفعيل الشاشة (في كل دخول)
     */
    activate() {
        this.init();

        // فحص الأحداث العشوائية (فقط لأول لاعب في الجولة)
        if (GameState.currentPlayerIndex === 0) {
            const event = RandomEventSystem.checkAndTrigger();
            if (event) {
                // عرض مودال الحدث أولاً، ثم تحديث الشاشة
                this._showEventModal(event);
                return; // سيُكمل التحديث بعد إغلاق المودال
            }
        }

        // تحديث الشاشة بالكامل
        this._refreshScreen();
    },

    /**
     * تحديث جميع عناصر الشاشة
     */
    _refreshScreen() {
        // تحديث الخلفية حسب المستوى
        this._updateBackground();

        // تحديث HUD
        this._updateHUD();

        // تحديث زر الرهان (تفعيل/تعطيل)
        this._updateBetButton();

        // بناء شبكة السداسيات
        this._buildHexagons();

        // تحديث كلاس لون اللاعب الحالي
        this._updatePlayerThemeClass();

        // تحديث العنوان
        this._updateInstruction();

        // تطبيق تأثير "دوّامة القدر" (اختيار عشوائي تلقائي)
        this._checkVortexEffect();

        if (CONFIG.DEV.LOG_EVENTS) {
            const player = GameState.getCurrentPlayer();
            const level = GameState.getCurrentLevel();
            console.log(`🎯 دور ${player.name} - ${level.name} - الجولة ${GameState.currentRound}`);
        }
    },


    /**
     * تحديث الخلفية حسب المستوى الحالي
     */
    _updateBackground() {
        if (!this.bgElement) return;

        const levelKey = GameState.getCurrentLevelKey();

        // إزالة الكلاسات القديمة
        this.bgElement.classList.remove('topics-bg--beach', 'topics-bg--forest', 'topics-bg--volcano');

        // إضافة الكلاس الحالي
        this.bgElement.classList.add(`topics-bg--${levelKey}`);
    },

    /**
     * تحديث شريط الحالة (HUD)
     */
    _updateHUD() {
        const [p1, p2] = GameState.players;
        const level = GameState.getCurrentLevel();
        const currentPlayer = GameState.getCurrentPlayer();

        // اللاعب 1
        const p1Name = document.getElementById('hud-p1-name');
        const p1Gold = document.getElementById('hud-p1-gold');
        const p1Hp = document.getElementById('hud-p1-hp');
        const p1Streak = document.getElementById('hud-p1-streak');
        if (p1Name) p1Name.textContent = p1.name;
        if (p1Gold) p1Gold.textContent = p1.gold;
        if (p1Hp) p1Hp.textContent = p1.hp;
        if (p1Streak) p1Streak.textContent = p1.currentStreak;

        // اللاعب 2
        const p2Name = document.getElementById('hud-p2-name');
        const p2Gold = document.getElementById('hud-p2-gold');
        const p2Hp = document.getElementById('hud-p2-hp');
        const p2Streak = document.getElementById('hud-p2-streak');
        if (p2Name) p2Name.textContent = p2.name;
        if (p2Gold) p2Gold.textContent = p2.gold;
        if (p2Hp) p2Hp.textContent = p2.hp;
        if (p2Streak) p2Streak.textContent = p2.currentStreak;

        // معلومات المستوى
        const levelName = document.getElementById('hud-level-name');
        const roundCurrent = document.getElementById('hud-round-current');
        const roundTotal = document.getElementById('hud-round-total');
        const turn = document.getElementById('hud-turn');
        if (levelName) levelName.textContent = level.name;
        if (roundCurrent) roundCurrent.textContent = GameState.currentRound;
        if (roundTotal) roundTotal.textContent = CONFIG.GAME.ROUNDS_PER_LEVEL;
        if (turn) turn.textContent = `دور ${currentPlayer.name}`;

        // تمييز اللاعب النشط
        const p1Container = document.getElementById('hud-player1');
        const p2Container = document.getElementById('hud-player2');
        if (p1Container) p1Container.classList.toggle('hud-player--active', GameState.currentPlayerIndex === 0);
        if (p2Container) p2Container.classList.toggle('hud-player--active', GameState.currentPlayerIndex === 1);

        // تحديث القدرات
        if (typeof PowerSystem !== 'undefined') {
            PowerSystem.refreshHUDPowers('topicSelection');
        }
    },

    /**
     * تحديث زر الرهان حسب الحالة
     */
    _updateBetButton() {
        if (!this.betButton) return;

        const player = GameState.getCurrentPlayer();
        const levelKey = GameState.getCurrentLevelKey();
        const canBet = player.canUseBet(levelKey);

        this.betButton.disabled = !canBet;

        // إبراز بصري لو الرهان مُفعَّل حالياً
        if (player.activeBet) {
            this.betButton.classList.add('btn-icon--active');
        } else {
            this.betButton.classList.remove('btn-icon--active');
        }
    },

    /**
     * تحديث كلاس لون اللاعب (للتأثيرات البصرية)
     */
    _updatePlayerThemeClass() {
        if (!this.screenElement) return;
        this.screenElement.classList.remove('topics--player1', 'topics--player2');
        const cls = GameState.currentPlayerIndex === 0 ? 'topics--player1' : 'topics--player2';
        this.screenElement.classList.add(cls);
    },

    /**
     * تحديث نص التعليمات
     */
    _updateInstruction() {
        // لم يعد هناك عنصر تعليمات — "دور مين" في hud-turn يكفي
    },

    /**
     * بناء شبكة السداسيات
     */
    _buildHexagons() {
        if (!this.hexagonsGrid) return;

        this.hexagonsGrid.innerHTML = '';

        const player = GameState.getCurrentPlayer();
        const levelKey = GameState.getCurrentLevelKey();
        const topicKeys = getTopicKeys(); // 7 مواضيع

        // توزيع 3-4-3 لـ 7 عناصر (الصف الأخير 3 لكن فيه عنصر فارغ بالوسط اختياري)
        // أو 2-3-2 حسب عدد المواضيع
        // بما أنه 7 مواضيع: نوزعها 2-3-2
        const rows = [
            topicKeys.slice(0, 2),   // صف علوي: 2
            topicKeys.slice(2, 5),   // صف أوسط: 3
            topicKeys.slice(5, 7)    // صف سفلي: 2
        ];

        rows.forEach((rowTopics, rowIndex) => {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'hex-row';
            if (rowIndex > 0) rowDiv.classList.add('hex-row--offset');

            rowTopics.forEach((topicKey, colIndex) => {
                const globalIndex = (rowIndex === 0 ? 0 : rowIndex === 1 ? 2 : 5) + colIndex;
                const hexagon = this._createHexagon(topicKey, player, levelKey, globalIndex);
                rowDiv.appendChild(hexagon);
            });

            this.hexagonsGrid.appendChild(rowDiv);
        });
    },

    /**
     * إنشاء سداسي واحد
     */
    _createHexagon(topicKey, player, levelKey, index) {
        const hexagon = document.createElement('div');
        hexagon.className = 'hexagon';
        hexagon.dataset.topicKey = topicKey;
        hexagon.dataset.index = index;

        // تحديد الحالة
        const state = this._getHexagonState(topicKey, player, levelKey);
        hexagon.classList.add(`hexagon--${state}`);

        // النص
        const info = getTopicInfo(topicKey);
        const text = document.createElement('span');
        text.className = 'hexagon-text';

        // لو الاسم طويل، نستخدم الاسم المختصر
        const displayName = info.name.length > 10 ? info.shortName : info.name;
        text.textContent = displayName;

        // لو اسم طويل، أضف كلاس خاص
        if (info.name.length > 12) {
            text.classList.add('hexagon-text--long');
        }

        hexagon.appendChild(text);

        // مستمع النقر
        if (state === 'available' || state === 'forced') {
            hexagon.addEventListener('mouseenter', () => {
                if (typeof AudioManager !== 'undefined') AudioManager.playHover();
            });
            hexagon.addEventListener('click', () => {
                if (typeof AudioManager !== 'undefined') AudioManager.playClick();
                this._handleHexagonClick(topicKey);
            });
        }

        return hexagon;
    },

    /**
     * تحديد حالة السداسي
     */
    _getHexagonState(topicKey, player, levelKey) {
        // مُلزَم
        if (player.activeEffects.forcedTopic === topicKey) {
            return 'forced';
        }

        // محظور من قدرة
        if (player.activeEffects.blockedTopic === topicKey) {
            return 'locked';
        }

        // مستخدم سابقاً
        if (player.hasUsedTopic(topicKey, levelKey)) {
            return 'used';
        }

        // إذا مُلزَم بموضوع آخر، باقي المواضيع تُحظر بصرياً
        if (player.activeEffects.forcedTopic && player.activeEffects.forcedTopic !== topicKey) {
            return 'locked';
        }

        return 'available';
    },

    /**
     * معالجة النقر على سداسي
     */
    _handleHexagonClick(topicKey) {
        const check = canSelectTopic(topicKey);

        if (!check.canSelect) {
            NotificationManager.warning(check.reason);
            return;
        }

        // تأثير بصري للاختيار
        const hexagon = this.hexagonsGrid.querySelector(`[data-topic-key="${topicKey}"]`);
        if (hexagon) {
            hexagon.classList.add('hexagon--selected');
        }

        // تأخير قصير للأنيميشن قبل الانتقال
        setTimeout(() => {
            this._selectTopicAndProceed(topicKey);
        }, 600);
    },

    /**
     * اختيار الموضوع والانتقال لشاشة السؤال
     */
    _selectTopicAndProceed(topicKey) {
        const topicInfo = getTopicInfo(topicKey);

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`📌 اختيار موضوع: ${topicInfo.name}`);
        }

        // اختيار السؤال (من game.js)
        const question = selectQuestion(topicKey);

        if (!question) {
            NotificationManager.error('خطأ: لا يوجد سؤال متاح لهذا الموضوع');
            return;
        }

        // تحديث HUD قبل الانتقال
        this._updateHUD();

        // الانتقال لشاشة السؤال (placeholder حالياً)
        ScreenManager.show('question');
    },

    /**
     * تفعيل الرهان الأعمى
     */
    toggleBet() {
        const player = GameState.getCurrentPlayer();
        const levelKey = GameState.getCurrentLevelKey();

        if (!player.canUseBet(levelKey)) {
            NotificationManager.warning(CONFIG.MESSAGES.BET_ALREADY_USED);
            return;
        }

        // إذا مُفعَّل، نفتح مودال التأكيد
        if (!player.activeBet) {
            ModalManager.open('bet-confirm');
        } else {
            // إلغاء التفعيل (إن أمكن قبل الاختيار)
            player.clearActiveBet();
            this._updateBetButton();
            this._updateInstruction();
            NotificationManager.show({
                title: 'تم إلغاء الرهان',
                type: 'warning',
                icon: '🎲'
            });
        }
    },

    /**
     * تأكيد الرهان من المودال
     */
    confirmBet() {
        const player = GameState.getCurrentPlayer();
        const levelKey = GameState.getCurrentLevelKey();

        const activated = player.activateBet(levelKey);

        if (activated) {
            this._updateBetButton();
            this._updateInstruction();
            ModalManager.close();

            NotificationManager.show({
                title: '🎲 تم تفعيل الرهان الأعمى!',
                message: 'اختر موضوعاً بحذر',
                type: 'warning',
                icon: '🎲',
                duration: 3500
            });
        }
    },

    /**
     * إلغاء الرهان من المودال
     */

    /**
     * عرض مودال الحدث العشوائي
     */
    _showEventModal(event) {
        const modal = document.getElementById('modal-event');
        if (!modal) {
            // لو المودال غير موجود، طبّق التأثير مباشرة
            RandomEventSystem.applyEffect(event);
            this._refreshScreen();
            return;
        }

        // تحديث محتوى المودال
        const eventIcon = document.getElementById('event-icon');
        const eventName = document.getElementById('event-name');
        const eventDesc = document.getElementById('event-description');

        if (eventIcon) {
            // أيقونات مؤقتة (emoji)
            const icons = {
                ghosts: '👻', treasure: '💎', fog: '🌫️',
                jinn: '🧞', wolves: '🐺', eclipse: '🌑',
                southern_wind: '🌬️', vortex: '🌀', luck_blessing: '🌟'
            };
            eventIcon.textContent = icons[event.id] || '🎭';
        }

        if (eventName) eventName.textContent = event.name;
        if (eventDesc) eventDesc.textContent = event.description;

        // تلوين المودال حسب شدة الحدث
        const content = modal.querySelector('.modal-content--event');
        if (content) {
            content.classList.remove('event--positive', 'event--negative', 'event--neutral');
            content.classList.add(`event--${event.severity}`);
        }

        // فتح المودال
        ModalManager.open('event');

        // تخزين الحدث لتطبيقه عند الإغلاق
        this._pendingEvent = event;
    },

    /**
     * معالجة إغلاق مودال الحدث
     */
    handleEventClose() {
        ModalManager.close();

        if (this._pendingEvent) {
            // تطبيق تأثير الحدث
            RandomEventSystem.applyEffect(this._pendingEvent);
            this._pendingEvent = null;
        }

        // تحديث الشاشة بعد تطبيق التأثير
        this._refreshScreen();
    },

    /**
     * تطبيق تأثير "دوّامة القدر"
     */
    _checkVortexEffect() {
        const player = GameState.getCurrentPlayer();
        const forcedTopic = RandomEventSystem.applyVortexEffect(player);

        if (forcedTopic) {
            // اختيار تلقائي بعد تأخير
            setTimeout(() => {
                this._handleHexagonClick(forcedTopic);
            }, 2000);
        }
    },

    cancelBet() {
        ModalManager.close();
    }

};
// ==========================================================================
// شاشة المتجر (Shop Screen - Modal)
// ==========================================================================
const ShopScreen = {
    gridElement: null,
    playerHpElement: null,
    isInitialized: false,

    init() {
        if (this.isInitialized) return;

        this.gridElement = document.getElementById('shop-grid');
        this.playerHpElement = document.getElementById('shop-player-hp');

        this.isInitialized = true;

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log('%c🛒 ShopScreen جاهزة', 'color: #3DB5C7;');
        }
    },

    /**
     * فتح المتجر
     */
    open() {
        this.init();

        const player = GameState.getCurrentPlayer();
        if (!player) {
            NotificationManager.error('لا يوجد لاعب نشط');
            return;
        }

        // تحديث معلومات اللاعب
        this._updatePlayerInfo(player);

        // بناء شبكة القدرات
        this._buildPowerGrid(player);

        // فتح المودال
        ModalManager.open('shop');
    },

    /**
     * تحديث معلومات اللاعب (القوت المتاح)
     */
    _updatePlayerInfo(player) {
        if (this.playerHpElement) {
            this.playerHpElement.textContent = player.hp;
        }

        // العنوان الثابت + اسم اللاعب كعنوان فرعي
        const shopTitle = document.querySelector('#modal-shop .modal-title');
        if (shopTitle) {
            shopTitle.textContent = 'متجر الأسلحة والتعويذات';
        }
    },

    /**
     * بناء شبكة القدرات
     */
    _buildPowerGrid(player) {
        if (!this.gridElement) return;

        this.gridElement.innerHTML = '';

        POWERS.forEach(power => {
            const card = this._createPowerCard(power, player);
            this.gridElement.appendChild(card);
        });
    },

    /**
     * إنشاء بطاقة قدرة واحدة — تصميم flip card
     */
    _createPowerCard(power, player) {
        const card = document.createElement('div');
        card.className = 'power-card';
        card.dataset.powerId = power.id;

        const isOwned = player.hasPower(power.id);
        const canAfford = player.hasEnoughHp(power.cost);
        const buyDisabled = (isOwned && !power.reusable) || !canAfford;
        const buyLabel = (isOwned && !power.reusable) ? 'مُشتراة' : `❤ ${power.cost} شراء`;

        if (isOwned && !power.reusable) {
            card.classList.add('power-card--owned');
        } else if (!canAfford) {
            card.classList.add('power-card--locked');
        }

        // خريطة ID → اسم ملف الصورة
        const imageFileMap = {
            'forbidden_seal': 'power_seal',
            'knight_shield': 'power_shield',
        };
        const imgBase = imageFileMap[power.id] || `power_${power.id}`;
        const imgSrc = `assets/images/power_cards/${imgBase}.png`;

        card.innerHTML = `
            <div class="power-card-inner">
                <div class="power-card-front">
                    <img src="${imgSrc}" alt="${power.name}" draggable="false">
                    <div class="power-card-price-badge">${power.cost}</div>
                    <div class="power-card-name-label">${power.name}</div>
                </div>
                <div class="power-card-back">
                    <img class="power-card-back-img" src="${imgSrc}" alt="" draggable="false">
                    <div class="power-card-back-tint"></div>
                    <div class="power-card-back-content">
                        <div class="power-card-back-name">${power.name}</div>
                        <div class="power-card-back-desc">${power.description}</div>
                        <button class="power-card-buy-btn" ${buyDisabled ? 'disabled' : ''} data-power-id="${power.id}">
                            ${buyLabel}
                        </button>
                    </div>
                </div>
            </div>
        `;

        if (!buyDisabled) {
            const buyBtn = card.querySelector('.power-card-buy-btn');
            if (buyBtn) {
                buyBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.handleBuyPower(power.id);
                });
            }
        }

        return card;
    },

    /**
     * معالجة شراء قدرة
     */
    handleBuyPower(powerId) {
        const player = GameState.getCurrentPlayer();
        if (!player) return;

        const result = PowerSystem.purchase(player, powerId);

        if (result.success) {
            // إعادة بناء الشبكة لتحديث الحالات
            this._updatePlayerInfo(player);
            this._buildPowerGrid(player);

            // تحديث HUD
            if (typeof TopicsScreen !== 'undefined' && TopicsScreen._updateHUD) {
                TopicsScreen._updateHUD();
            }
        }
    },

    /**
     * إغلاق المتجر
     */
    close() {
        ModalManager.close();
    }
};

// ==========================================================================
// شاشة السؤال (Question Screen)
// ==========================================================================
const QuestionScreen = {
    // مراجع DOM
    screenElement: null,
    bgElement: null,
    questionBoard: null,
    questionText: null,
    optionsContainer: null,
    topicLabel: null,
    goldValueLabel: null,
    betBadge: null,
    stealBanner: null,
    stealPlayerName: null,

    // HUD مصغّر
    hudMini: {
        p1Name: null, p1Gold: null,
        p2Name: null, p2Gold: null,
        timer: null, timerFill: null, timerContainer: null
    },

    // الحالة
    currentQuestion: null,
    isAnswering: false,
    optionButtons: [],

    isInitialized: false,
    isStealMode: false,
    isAnswered: false,
    _currentThief: null,

    /**
     * تهيئة الشاشة (مرة واحدة)
     */
    init() {
        if (this.isInitialized) return;

        this.screenElement = document.getElementById('screen-question');
        this.bgElement = document.getElementById('question-bg');
        this.questionBoard = document.querySelector('.question-board');
        this.questionText = document.getElementById('question-text');
        this.optionsContainer = document.getElementById('question-options');
        this.topicLabel = document.getElementById('question-topic');
        this.goldValueLabel = document.getElementById('question-gold-value');
        this.betBadge = document.getElementById('question-bet-badge');
        this.stealBanner = document.getElementById('steal-banner');
        this.stealPlayerName = document.getElementById('steal-player-name');

        // HUD elements (Full HUD)
        this.hudMini.p1Name = document.getElementById('hud-p1-name-q');
        this.hudMini.p1Gold = document.getElementById('hud-p1-gold-q');
        this.hudMini.p1Hp = document.getElementById('hud-p1-hp-q');
        this.hudMini.p1Streak = document.getElementById('hud-p1-streak-q');
        this.hudMini.p1Powers = document.getElementById('hud-p1-powers-mini'); // Reuse mini ID for system compatibility
        this.hudMini.p1Container = document.getElementById('hud-p1-q-container');

        this.hudMini.p2Name = document.getElementById('hud-p2-name-q');
        this.hudMini.p2Gold = document.getElementById('hud-p2-gold-q');
        this.hudMini.p2Hp = document.getElementById('hud-p2-hp-q');
        this.hudMini.p2Streak = document.getElementById('hud-p2-streak-q');
        this.hudMini.p2Powers = document.getElementById('hud-p2-powers-mini'); // Reuse mini ID for system compatibility
        this.hudMini.p2Container = document.getElementById('hud-p2-q-container');

        this.hudMini.levelName = document.getElementById('hud-level-name-q');
        this.hudMini.roundCurrent = document.getElementById('hud-round-current-q');
        this.hudMini.roundTotal = document.getElementById('hud-round-total-q');
        this.hudMini.turn = document.getElementById('hud-turn-q');

        this.hudMini.timer = document.getElementById('hud-timer');
        this.hudMini.timerFill = document.getElementById('hud-timer-fill');
        this.hudMini.timerContainer = document.querySelector('.hud-timer-container');

        // الأزرار الأربعة
        this.optionButtons = Array.from(this.optionsContainer.querySelectorAll('.option-btn'));

        // تسجيل النقر على الخيارات
        this.optionButtons.forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                if (!btn.disabled && typeof AudioManager !== 'undefined') AudioManager.playHover();
            });
            btn.addEventListener('click', () => {
                if (typeof AudioManager !== 'undefined') AudioManager.playClick();
                const index = parseInt(btn.dataset.option);
                this._handleAnswer(index);
            });
        });

        this.isInitialized = true;

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log('%c❓ QuestionScreen جاهزة', 'color: #3DB5C7;');
        }
    },

    /**
     * تفعيل الشاشة - عرض السؤال الحالي
     */
    activate() {
        this.init();

        const question = GameState.currentQuestion;
        if (!question) {
            console.error('❌ لا يوجد سؤال حالي');
            ScreenManager.show('topics');
            return;
        }

        this.currentQuestion = question;
        this.isAnswering = true;
        this.isAnswered = false;
        this.isStealMode = false;
        this._currentThief = null;

        // إعادة تعيين الاستثناء المتبادل بين السيوف لكل سؤال جديد
        GameState.swordUsedThisQuestion = null;

        // تحديث الخلفية
        this._updateBackground();

        // تحديث HUD
        this._updateHUDMini();

        // عرض معلومات السؤال
        this._displayQuestionInfo();

        // عرض السؤال والخيارات
        this._displayQuestion();

        // إخفاء لافتة السرقة
        this._hideStealBanner();

        // بدء المؤقت
        this._startTimer();

        // تحديث القدرات والأسلحة - يجب أن تكون متاحة لكلا اللاعبين أثناء السؤال
        if (typeof PowerSystem !== 'undefined') {
            PowerSystem.refreshHUDPowers('answering');
            PowerSystem.buildActivePowersBar(GameState.getCurrentPlayer());

            // تحديث بعد قليل للتأكد من أن جميع العناصر تم تحميلها بشكل صحيح
            setTimeout(() => {
                PowerSystem.refreshHUDPowers('answering');
            }, 100);
        }
    },


    /**
     * تحديث الخلفية حسب المستوى
     */
    _updateBackground() {
        if (!this.bgElement) return;

        const levelKey = GameState.getCurrentLevelKey();
        this.bgElement.classList.remove('question-bg--beach', 'question-bg--forest', 'question-bg--volcano');
        this.bgElement.classList.add(`question-bg--${levelKey}`);
    },

    /**
     * تحديث HUD
     */
    _updateHUDMini() {
        const [p1, p2] = GameState.players;

        // الأساسيات
        if (this.hudMini.p1Name) this.hudMini.p1Name.textContent = p1.name;
        if (this.hudMini.p1Gold) this.hudMini.p1Gold.textContent = p1.gold;
        if (this.hudMini.p1Hp) this.hudMini.p1Hp.textContent = p1.hp;
        if (this.hudMini.p1Streak) this.hudMini.p1Streak.textContent = p1.currentStreak;

        if (this.hudMini.p2Name) this.hudMini.p2Name.textContent = p2.name;
        if (this.hudMini.p2Gold) this.hudMini.p2Gold.textContent = p2.gold;
        if (this.hudMini.p2Hp) this.hudMini.p2Hp.textContent = p2.hp;
        if (this.hudMini.p2Streak) this.hudMini.p2Streak.textContent = p2.currentStreak;

        // معلومات المستوى والجولة
        const level = GameState.getCurrentLevel();
        if (this.hudMini.levelName) this.hudMini.levelName.textContent = level.name;
        if (this.hudMini.roundCurrent) this.hudMini.roundCurrent.textContent = GameState.currentRound;
        if (this.hudMini.roundTotal) this.hudMini.roundTotal.textContent = GameState.maxRounds;

        if (this.hudMini.turn) {
            const currentPlayer = GameState.getCurrentPlayer();
            this.hudMini.turn.textContent = `دور ${currentPlayer.name}`;
        }

        // تمييز اللاعب النشط
        if (this.hudMini.p1Container && this.hudMini.p2Container) {
            this.hudMini.p1Container.classList.toggle('hud-player--active', GameState.currentPlayerIndex === 0);
            this.hudMini.p2Container.classList.toggle('hud-player--active', GameState.currentPlayerIndex === 1);
        }

        if (typeof PowerSystem !== 'undefined') {
            PowerSystem.refreshHUDPowers('answering');
        }
    },

    /**
     * عرض معلومات السؤال (الموضوع، القيمة، الرهان)
     */
    _displayQuestionInfo() {
        const topicInfo = getTopicInfo(GameState.currentTopic);
        const value = GameState.getCurrentQuestionValue();
        const player = GameState.getCurrentPlayer();

        if (this.topicLabel) this.topicLabel.textContent = topicInfo.name;
        if (this.goldValueLabel) this.goldValueLabel.textContent = value;

        // شارة الرهان
        if (this.betBadge) {
            if (player.activeBet) {
                this.betBadge.classList.remove('hidden');
            } else {
                this.betBadge.classList.add('hidden');
            }
        }
    },

    /**
     * عرض السؤال والخيارات
     */
    _displayQuestion() {
        const q = this.currentQuestion;

        // نص السؤال
        if (this.questionText) {
            this.questionText.textContent = q.question;
        }

        // الخيارات
        this.optionButtons.forEach((btn, index) => {
            const textElement = btn.querySelector('.option-text');
            if (textElement && q.options[index] !== undefined) {
                textElement.textContent = q.options[index];
            }

            // إعادة تعيين الحالة
            btn.classList.remove(
                'option-btn--correct',
                'option-btn--wrong',
                'option-btn--disabled-power',
                'option-btn--selected'
            );
            btn.disabled = false;
        });

        // تطبيق تأثير "همسة الجنّ" (حذف خيار خاطئ تلقائياً)
        setTimeout(() => {
            RandomEventSystem.applyJinnEffect();
        }, 800);
    },


    /**
     * بدء المؤقت
     */
    _startTimer() {
        const duration = GameState.getCurrentQuestionTime();

        if (this.hudMini.timerContainer) {
            this.hudMini.timerContainer.classList.remove('hud-timer--warning', 'hud-timer--critical');
        }

        GameState.timer.start(duration, {
            onTick: (remaining, total) => this._onTimerTick(remaining, total),
            onWarning: () => this._onTimerWarning(),
            onCritical: () => this._onTimerCritical(),
            onComplete: () => this._onTimeUp()
        });
    },

    /**
     * كل ثانية - تحديث المؤقت
     */
    _onTimerTick(remaining, total) {
        if (this.hudMini.timer) {
            this.hudMini.timer.textContent = remaining;
        }

        if (this.hudMini.timerFill) {
            const percent = (remaining / total) * 100;
            this.hudMini.timerFill.style.width = `${percent}%`;
        }
    },

    /**
     * تحذير (10 ثوانٍ)
     */
    _onTimerWarning() {
        if (this.hudMini.timerContainer) {
            this.hudMini.timerContainer.classList.add('hud-timer--warning');
        }
        if (typeof AudioManager !== 'undefined') AudioManager.playTimeWarning();
    },

    /**
     * حرج (5 ثوانٍ)
     */
    _onTimerCritical() {
        if (this.hudMini.timerContainer) {
            this.hudMini.timerContainer.classList.remove('hud-timer--warning');
            this.hudMini.timerContainer.classList.add('hud-timer--critical');
        }
    },

    /**
     * انتهى الوقت
     */
    _onTimeUp() {
        this._stopTimer();
        this.isAnswered = true;

        if (typeof AudioManager !== 'undefined') AudioManager.playTimeUp();

        const currentPlayer = GameState.getCurrentPlayer();
        ScoreSystem.handleTimeUp(currentPlayer);
        NotificationManager.warning(CONFIG.MESSAGES.TIME_UP);

        setTimeout(() => {
            // إذا الوقت انتهى أثناء السرقة، انتهى السؤال مباشرة
            if (this.isStealMode) {
                this._finishQuestionAndRevealCorrect();
                return;
            }

            const stealStarted = this._offerSteal();

            if (!stealStarted) {
                this._finishQuestionAndRevealCorrect();
            }
        }, 700);
    },

    /**
     * معالجة إجابة اللاعب
     */
    _handleAnswer(selectedIndex) {
        if (!this.isAnswering) return;

        // توجيه لمعالج السرقة إذا كنا في وضع السرقة
        if (this.isStealMode && this._currentThief) {
            this._handleStealAnswer(selectedIndex, this._currentThief);
            return;
        }

        this.isAnswering = false;

        // إيقاف المؤقت
        GameState.timer.stop();

        const currentPlayer = GameState.getCurrentPlayer();
        const result = evaluateAnswer(selectedIndex);

        // إبراز الخيار المختار
        const selectedBtn = this.optionButtons[selectedIndex];
        selectedBtn.classList.add('option-btn--selected');

        setTimeout(() => {
            if (result.isCorrect) {
                this._handleCorrectAnswer(selectedIndex, currentPlayer);
            } else {
                this._handleWrongAnswer(selectedIndex, currentPlayer);
            }
        }, 500);
    },

    /**
     * معالجة إجابة صحيحة
     */
    _handleCorrectAnswer(selectedIndex, player) {
        const isBet = player.activeBet;

        // تطبيق النظام
        const report = ScoreSystem.handleCorrectAnswer(player, isBet);

        if (typeof AudioManager !== 'undefined') AudioManager.playCorrect();

        // إبراز الإجابة الصحيحة
        const correctBtn = this.optionButtons[selectedIndex];
        correctBtn.classList.add('option-btn--correct');

        // تعطيل باقي الخيارات
        this.optionButtons.forEach((btn, idx) => {
            if (idx !== selectedIndex) btn.disabled = true;
        });

        // Feedback بصري
        VFXSystem.showAnswerFeedback(true);
        VFXSystem.sparkleOn(correctBtn, 8);

        // نقاط عائمة
        VFXSystem.showFloatingScore({
            amount: report.goldEarned,
            targetElement: correctBtn
        });

        // إشعارات الستريك
        if (report.bonuses.length > 0) {
            report.bonuses.forEach(bonus => {
                if (bonus.type === 'streak' && bonus.streakLevel >= 3) {
                    setTimeout(() => {
                        NotificationManager.achievement(
                            `🔥 ستريك ${player.currentStreak}!`,
                            `+${bonus.amount} ذهب + ${bonus.hpAmount} قوت`
                        );
                    }, 800);
                }
                if (bonus.type === 'bet') {
                    setTimeout(() => {
                        NotificationManager.success(
                            `🎲 ربحت الرهان!`,
                            `+${bonus.amount} ذهب إضافي`
                        );
                    }, 600);
                }
            });
        }
        // تحديث HUD بعد تغيير النقاط
        this._updateHUDMini();

        // عرض الشرح
        setTimeout(() => {
            this._showExplanation(true, selectedIndex);
        }, CONFIG.EXPLANATION.SHOW_DELAY);
    },

    /**
     * معالجة إجابة خاطئة
     */
    _handleWrongAnswer(selectedIndex, player) {
        this.isAnswered = true;
        this._stopTimer();

        const isBet = player.activeBet;
        const report = ScoreSystem.handleWrongAnswer(player, isBet);

        // إبراز الإجابة الخاطئة
        const wrongBtn = this.optionButtons[selectedIndex];
        if (wrongBtn) {
            wrongBtn.classList.add('option-btn--wrong');
        }

        if (typeof AudioManager !== 'undefined') AudioManager.playWrong();

        // Feedback بصري
        VFXSystem.showAnswerFeedback(false);
        VFXSystem.shakeScreen('medium');

        // خسارة القوت
        VFXSystem.showFloatingScore({ amount: -report.hpLost, isHp: true });

        // نقاط سالبة لو رهان
        if (report.goldLost > 0) {
            VFXSystem.showFloatingScore({
                amount: -report.goldLost,
                targetElement: wrongBtn
            });
            setTimeout(() => {
                NotificationManager.error(
                    `🎲 خسرت الرهان!`,
                    `-${report.goldLost} ذهب`
                );
            }, 600);
        }

        // إشعار كسر الستريك
        if (report.streakBroken && report.oldStreak >= 3) {
            setTimeout(() => {
                NotificationManager.warning(
                    CONFIG.MESSAGES.STREAK_BROKEN,
                    `انكسرت سلسلة ${report.oldStreak}`
                );
            }, 800);
        }

        // تحديث HUD
        this._updateHUDMini();

        setTimeout(() => {
            // إذا كنا أصلًا بوضع السرقة، فلا توجد سرقة ثانية
            if (this.isStealMode) {
                this._finishQuestionAndRevealCorrect();
                return;
            }

            // جرّب تفعيل السرقة أولًا بدون كشف الإجابة الصحيحة
            const stealStarted = this._offerSteal();

            // إذا لم تبدأ السرقة، اكشف الصحيحة وأنهِ السؤال
            if (!stealStarted) {
                this._finishQuestionAndRevealCorrect();
            }
        }, 900);
    },

    /**
     * كشف الإجابة الصحيحة (للإجابة الخاطئة / انتهاء الوقت)
     */
    _revealCorrectAnswer() {
        const correctIndex = this.currentQuestion.correct;
        const correctBtn = this.optionButtons[correctIndex];
        if (correctBtn && !correctBtn.classList.contains('option-btn--correct')) {
            correctBtn.classList.add('option-btn--correct');
        }

        // تعطيل كل الخيارات
        this.optionButtons.forEach(btn => btn.disabled = true);
    },

    /**
     * إيقاف المؤقت
     */
    _stopTimer() {
        this.isAnswering = false;
        GameState.timer.stop();
    },

    /**
     * إنهاء السؤال وكشف الإجابة الصحيحة ثم المتابعة
     */
    _finishQuestionAndRevealCorrect() {
        this._revealCorrectAnswer();

        setTimeout(() => {
            this._proceedAfterQuestion();
        }, 1400);
    },

    /**
     * عرض فرصة السرقة للخصم
     */
    _offerSteal() {
        // لا تعيد السرقة إذا كنا أصلًا في وضع السرقة
        if (this.isStealMode) {
            return false;
        }

        const originalPlayer = GameState.getCurrentPlayer();
        const opponent = GameState.getOpponent();

        if (!originalPlayer || !opponent) {
            return false;
        }

        const stealCheck = StealSystem.canSteal(originalPlayer, opponent);

        if (!stealCheck.canSteal) {
            return false;
        }

        // إذا كان هناك تأثير يمنع السرقة (إضافة من الطلب)
        if (originalPlayer.activeEffects?.stealPrevented) {
            NotificationManager.show?.({
                title: '🚫 لا يمكن السرقة',
                message: 'هذه الجولة محمية من السرقة',
                type: 'warning',
                icon: '🚫'
            });
            return false;
        }

        // السرقة ممكنة - نعرض اللافتة ونفعّل الخيارات
        this._showStealBanner(opponent);

        setTimeout(() => {
            this._activateStealMode(opponent);
        }, 2000);

        return true;
    },

    /**
     * عرض لافتة السرقة
     */
    _showStealBanner(thief) {
        if (!this.stealBanner) return;

        if (this.stealPlayerName) {
            this.stealPlayerName.textContent = thief.name;
        }
        this.stealBanner.classList.remove('hidden');

        setTimeout(() => {
            this.stealBanner.classList.add('hidden');
        }, 2000);
    },

    /**
     * إخفاء لافتة السرقة
     */
    _hideStealBanner() {
        if (this.stealBanner) {
            this.stealBanner.classList.add('hidden');
        }
    },

    /**
     * تفعيل وضع السرقة
     */
    _activateStealMode(thief) {
        GameState.isStealPhase = true;
        this.isStealMode = true;

        // تحديث HUD للإشارة إلى دور السارق
        const p1Container = document.getElementById('hud-p1-mini');
        const p2Container = document.getElementById('hud-p2-mini');
        if (p1Container && p2Container) {
            p1Container.classList.toggle('hud-player-mini--active', thief.id === 1);
            p2Container.classList.toggle('hud-player-mini--active', thief.id === 2);
        }

        // إزالة تمييز الإجابة الصحيحة مؤقتاً (إخفاءها)
        this.optionButtons.forEach(btn => {
            btn.classList.remove('option-btn--correct', 'option-btn--wrong', 'option-btn--selected');
            btn.disabled = false;
        });

        // تحديث المؤقت للسرقة
        const stealTime = CONFIG.TIMER.STEAL_SECONDS;
        if (this.hudMini.timerContainer) {
            this.hudMini.timerContainer.classList.remove('hud-timer--warning', 'hud-timer--critical');
        }

        // تخزين اللاعب السارق وتفعيل الإجابة
        this._currentThief = thief;
        this.isAnswering = true;

        // بدء مؤقت السرقة
        GameState.timer.start(stealTime, {
            onTick: (remaining, total) => this._onTimerTick(remaining, total),
            onWarning: () => this._onTimerWarning(),
            onCritical: () => this._onTimerCritical(),
            onComplete: () => this._onStealTimeUp(thief)
        });

        NotificationManager.warning(
            `⚡ ${CONFIG.MESSAGES.STEAL_AVAILABLE}`,
            `${thief.name}، الإجابة الصحيحة؟`
        );
    },

    /**
     * معالجة إجابة السرقة
     */
    _handleStealAnswer(selectedIndex, thief) {
        if (!this.isAnswering) return;
        this.isAnswering = false;

        // إنهاء وضع السرقة
        this.isStealMode = false;
        this._currentThief = null;
        GameState.isStealPhase = false;

        GameState.timer.stop();

        const result = evaluateStealAnswer(selectedIndex);
        const selectedBtn = this.optionButtons[selectedIndex];

        if (result.isCorrect) {
            // سرقة ناجحة
            const report = StealSystem.handleSuccessfulSteal(thief);

            selectedBtn.classList.add('option-btn--correct');
            this.optionButtons.forEach((btn, idx) => {
                if (idx !== selectedIndex) btn.disabled = true;
            });

            VFXSystem.showAnswerFeedback(true);
            VFXSystem.sparkleOn(selectedBtn, 10);

            VFXSystem.showFloatingScore({
                amount: report.goldEarned,
                label: '(سرقة)',
                targetElement: selectedBtn
            });

            setTimeout(() => {
                NotificationManager.success(
                    `⚡ ${CONFIG.MESSAGES.STEAL_SUCCESS}`,
                    `${thief.name}: +${report.goldEarned} ذهب`
                );
            }, 500);

            // عرض الشرح بعد تأخير
            setTimeout(() => {
                this._showExplanation(true, selectedIndex, true);
            }, CONFIG.EXPLANATION.SHOW_DELAY);

        } else {
            // سرقة فاشلة
            StealSystem.handleFailedSteal(thief);

            selectedBtn.classList.add('option-btn--wrong');
            VFXSystem.showAnswerFeedback(false);

            NotificationManager.warning(`${thief.name} فشل في السرقة`);

            // كشف الإجابة الصحيحة
            setTimeout(() => {
                this._revealCorrectAnswer();
            }, 800);

            // عرض الشرح
            setTimeout(() => {
                this._showExplanation(false, null, true);
            }, CONFIG.EXPLANATION.SHOW_DELAY + 800);
        }
    },

    /**
     * انتهاء وقت السرقة
     */
    _onStealTimeUp(thief) {
        if (!this.isAnswering) return;
        this.isAnswering = false;

        // إنهاء وضع السرقة
        this.isStealMode = false;
        this._currentThief = null;
        GameState.isStealPhase = false;

        StealSystem.handleFailedSteal(thief);
        NotificationManager.warning(`⏱️ انتهى وقت السرقة`);

        this._revealCorrectAnswer();

        setTimeout(() => {
            this._showExplanation(false, null, true);
        }, 1200);
    },

    /**
     * عرض مودال شرح الإجابة
     */
    _showExplanation(wasCorrect, selectedIndex, wasSteal = false) {
        if (!CONFIG.EXPLANATION.ENABLED) {
            // لو الشرح مُعطَّل، ننتقل مباشرة
            this._proceedAfterQuestion();
            return;
        }

        const modal = document.getElementById('modal-explanation');
        const icon = document.getElementById('explanation-result-icon');
        const title = document.getElementById('explanation-title');
        const answerText = document.getElementById('explanation-answer-text');
        const explanationText = document.getElementById('explanation-text');

        if (!modal) {
            this._proceedAfterQuestion();
            return;
        }

        // تحديد حالة الإجابة (صح/خطأ)
        if (wasCorrect) {
            if (icon) {
                icon.textContent = '✓';
                icon.className = 'explanation-icon correct';
            }
            if (title) {
                title.textContent = wasSteal ? 'سرقة ناجحة!' : 'إجابة صحيحة!';
            }
        } else {
            if (icon) {
                icon.textContent = '✗';
                icon.className = 'explanation-icon wrong';
            }
            if (title) {
                title.textContent = wasSteal ? 'سرقة فاشلة' : 'إجابة خاطئة';
            }
        }

        // الإجابة الصحيحة
        if (answerText) {
            answerText.textContent = this.currentQuestion.options[this.currentQuestion.correct];
        }

        // الشرح
        if (explanationText) {
            explanationText.textContent = this.currentQuestion.explanation || 'لا يوجد شرح متاح.';
        }

        // فتح المودال
        ModalManager.open('explanation');

        // تسجيل أن الإغلاق سينتقل تلقائياً
        this._waitingForExplanationClose = true;
    },

    /**
     * معالجة إغلاق مودال الشرح
     */
    handleExplanationClose() {
        ModalManager.close();

        if (this._waitingForExplanationClose) {
            this._waitingForExplanationClose = false;
            this._proceedAfterQuestion();
        }
    },

    /**
     * الانتقال بعد انتهاء السؤال الحالي
     */
    _proceedAfterQuestion() {
        // تأخير قصير للراحة البصرية
        setTimeout(() => {
            const result = TurnFlowSystem.advanceAfterQuestion();

            switch (result) {
                case 'nextplayer':
                    TurnFlowSystem.proceedToNextPlayer();
                    break;

                case 'nextround':
                    TurnFlowSystem.startNextRound();
                    break;

                case 'levelend':
                    TurnFlowSystem.handleLevelEnd();
                    break;

                case 'gameover':
                    ScreenManager.show('story').then(() => {
                        StoryScreen.show('defeat');
                    });
                    break;

                default:
                    console.warn('حالة غير متوقعة بعد السؤال:', result);
                    ScreenManager.show('topics');
            }
        }, 500);
    }
};


// ==========================================================================
// شاشة صندوق المكافآت (Loot Screen)
// ==========================================================================
const LootScreen = {
    chestElement: null,
    lightBurst: null,
    tapHint: null,
    rewardsContainer: null,
    actionsContainer: null,
    titleElement: null,
    subtitleElement: null,

    rewards: null,
    isOpened: false,
    isInitialized: false,

    init() {
        if (this.isInitialized) return;

        this.chestElement = document.getElementById('loot-chest');
        this.lightBurst = document.getElementById('loot-light-burst');
        this.tapHint = document.getElementById('loot-tap-hint');
        this.rewardsContainer = document.getElementById('loot-rewards');
        this.actionsContainer = document.getElementById('loot-actions');
        this.titleElement = document.getElementById('loot-title');
        this.subtitleElement = document.getElementById('loot-subtitle');

        // مستمع النقر على الصندوق
        const chestContainer = document.getElementById('loot-chest-container');
        if (chestContainer) {
            chestContainer.addEventListener('click', () => this._openChest());
        }

        this.isInitialized = true;

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log('%c🎁 LootScreen جاهزة', 'color: #3DB5C7;');
        }
    },

    /**
     * تفعيل الشاشة
     */
    activate() {
        this.init();
        this.isOpened = false;

        // توليد المكافآت
        this.rewards = LootSystem.generateRewards();

        // تحديث العنوان
        const level = GameState.getCurrentLevel();
        if (this.titleElement) {
            this.titleElement.textContent = `🏁 اكتمل: ${level.name}`;
        }
        if (this.subtitleElement) {
            this.subtitleElement.textContent = 'صندوق المكافآت بانتظاركما!';
        }

        // إعادة تعيين الحالة البصرية
        this._resetVisuals();

        // بدء اهتزاز الصندوق
        if (this.chestElement) {
            this.chestElement.innerHTML = '<img src="assets/images/ui/loot_box_closed.png" id="loot-chest-img" class="loot-chest-img">';
            this.chestElement.classList.add('loot-chest--shaking');
        }

        // إظهار التلميح
        if (this.tapHint) {
            this.tapHint.classList.remove('hidden');
        }

        // إخفاء المكافآت والأزرار
        if (this.rewardsContainer) {
            this.rewardsContainer.classList.remove('loot-rewards--visible');
        }
        if (this.actionsContainer) {
            this.actionsContainer.classList.remove('loot-actions--visible');
        }
    },

    /**
     * إعادة تعيين الحالة البصرية
     */
    _resetVisuals() {
        if (this.chestElement) {
            this.chestElement.classList.remove(
                'loot-chest--shaking',
                'loot-chest--opening',
                'loot-chest--opened'
            );
        }
        if (this.lightBurst) {
            this.lightBurst.classList.remove('loot-light-burst--active');
        }
        if (this.rewardsContainer) {
            this.rewardsContainer.innerHTML = '';
        }
    },

    /**
     * فتح الصندوق
     */
    _openChest() {
        if (this.isOpened) return;
        this.isOpened = true;

        // إخفاء التلميح
        if (this.tapHint) {
            this.tapHint.classList.add('hidden');
        }

        // أنيميشن الفتح
        if (this.chestElement) {
            this.chestElement.classList.remove('loot-chest--shaking');
            this.chestElement.classList.add('loot-chest--opening');
        }

        // شعاع ضوئي بعد تأخير
        setTimeout(() => {
            if (this.lightBurst) {
                this.lightBurst.classList.add('loot-light-burst--active');
            }

            if (this.chestElement) {
                this.chestElement.classList.remove('loot-chest--opening');
                this.chestElement.classList.add('loot-chest--opened');
                const chestImg = document.getElementById('loot-chest-img');
                if (chestImg) chestImg.src = 'assets/images/ui/loot_box_open.png';
            }

            // هز الشاشة
            VFXSystem.shakeScreen('light');
        }, 800);

        // عرض المكافآت
        setTimeout(() => {
            this._displayRewards();
        }, 1800);

        // تطبيق المكافآت
        setTimeout(() => {
            LootSystem.applyRewards(this.rewards);
        }, 2000);

        // عرض زر المتابعة
        setTimeout(() => {
            if (this.actionsContainer) {
                this.actionsContainer.classList.add('loot-actions--visible');
            }
        }, 3000);
    },

    /**
     * عرض بطاقات المكافآت
     */
    _displayRewards() {
        if (!this.rewardsContainer || !this.rewards) return;

        this.rewardsContainer.innerHTML = '';

        // بطاقة اللاعب 1
        const card1 = this._createPlayerRewardCard(
            GameState.players[0],
            this.rewards.p1,
            'p1'
        );

        // بطاقة اللاعب 2
        const card2 = this._createPlayerRewardCard(
            GameState.players[1],
            this.rewards.p2,
            'p2'
        );

        this.rewardsContainer.appendChild(card1);
        this.rewardsContainer.appendChild(card2);

        // إظهار بأنيميشن
        this.rewardsContainer.classList.add('loot-rewards--visible');
    },

    /**
     * إنشاء بطاقة مكافأة لاعب
     */
    _createPlayerRewardCard(player, reward, playerClass) {
        const card = document.createElement('div');
        card.className = `loot-player-card loot-player-card--${playerClass}`;

        // اسم اللاعب
        const nameEl = document.createElement('div');
        nameEl.className = 'loot-player-name';
        nameEl.textContent = player.name;
        card.appendChild(nameEl);

        // مكافأة القوت
        const hpItem = document.createElement('div');
        hpItem.className = 'loot-reward-item';
        hpItem.innerHTML = `
            <span class="loot-reward-icon">❤️</span>
            <div class="loot-reward-text">
                <strong>+${reward.hp} قوت</strong>
                <span>طعام وشراب من الجزيرة</span>
            </div>
        `;
        card.appendChild(hpItem);

        // مكافأة القدرات
        reward.powers.forEach(power => {
            const powerItem = document.createElement('div');
            powerItem.className = 'loot-reward-item';
            const iconSrc = PowerSystem.POWER_IMAGE_ICONS[power.id];
            powerItem.innerHTML = `
                <span class="loot-reward-icon">${iconSrc ? `<img src="${iconSrc}" class="loot-power-icon">` : PowerSystem.getIcon(power.id)}</span>
                <div class="loot-reward-text">
                    <strong>${power.name}</strong>
                    <span>${power.description}</span>
                </div>
            `;
            card.appendChild(powerItem);
        });

        return card;
    },

    /**
     * معالجة زر المتابعة
     */
    handleContinue() {
        if (GameState.isLastLevel()) {
            // آخر مستوى - نهاية اللعبة
            GameState.endGame();
            const winner = GameState.winner;
            const endType = winner ? 'victory' : 'tie';

            ScreenManager.show('story').then(() => {
                StoryScreen.show(endType);
            });
        } else {
            // الانتقال للمستوى التالي
            advanceToNextLevel();
            resetLevelCounters();

            const newLevelKey = GameState.getCurrentLevelKey();
            ScreenManager.show('story').then(() => {
                StoryScreen.show(newLevelKey);
            });
        }
    }
};


// ==========================================================================
// شاشة النهاية (End Screen)
// ==========================================================================
const EndScreen = {
    bgElement: null,
    contentElement: null,
    isInitialized: false,

    init() {
        if (this.isInitialized) return;

        this.bgElement = document.getElementById('end-bg');
        this.contentElement = document.getElementById('end-content');

        this.isInitialized = true;

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log('%c🏆 EndScreen جاهزة', 'color: #3DB5C7;');
        }
    },

    activate() {
        this.init();

        const winner = GameState.winner;
        const [p1, p2] = GameState.players;
        const isTie = !winner;

        // تحديث الخلفية
        this._updateBackground(isTie);

        // بناء المحتوى
        this._buildContent(p1, p2, winner, isTie);
    },

    /**
     * تحديث الخلفية حسب النتيجة
     */
    _updateBackground(isTie) {
        if (!this.bgElement) return;

        this.bgElement.classList.remove('end-bg--victory', 'end-bg--tie', 'end-bg--defeat');

        if (isTie) {
            this.bgElement.classList.add('end-bg--tie');
        } else {
            this.bgElement.classList.add('end-bg--victory');
        }
    },

    /**
     * بناء محتوى الشاشة
     */
    _buildContent(p1, p2, winner, isTie) {
        if (!this.contentElement) return;

        this.contentElement.innerHTML = '';

        // التاج والعنوان
        this._buildHeader(winner, isTie);

        // بطاقات اللاعبين
        this._buildPlayerCards(p1, p2, winner, isTie);

        // الإنجازات
        this._buildAchievements(p1, p2);

        // أزرار
        this._buildActions();
    },

    /**
     * بناء العنوان والتاج
     */
    _buildHeader(winner, isTie) {
        // التاج
        const crown = document.createElement('div');
        crown.className = isTie ? 'end-crown end-crown--tie' : 'end-crown';
        crown.textContent = isTie ? '⚔️' : '👑';
        this.contentElement.appendChild(crown);

        // العنوان
        const title = document.createElement('h1');
        title.className = isTie ? 'end-title end-title--tie' : 'end-title';

        if (isTie) {
            title.textContent = 'تعادل السباع!';
        } else {
            title.textContent = `${winner.name} بطل الجزيرة!`;
        }
        this.contentElement.appendChild(title);

        // العنوان الفرعي
        const subtitle = document.createElement('p');
        subtitle.className = 'end-subtitle';

        if (isTie) {
            subtitle.textContent = 'كلا الفارسَين أثبتا جدارتهما بالتساوي';
        } else {
            const loser = GameState.players.find(p => p.id !== winner.id);
            const diff = winner.gold - loser.gold;
            subtitle.textContent = `تفوّق بـ ${diff} قطعة ذهبية`;
        }
        this.contentElement.appendChild(subtitle);
    },

    /**
     * بناء بطاقات اللاعبين
     */
    _buildPlayerCards(p1, p2, winner, isTie) {
        const container = document.createElement('div');
        container.className = 'end-players';

        // ترتيب: الفائز أولاً
        let first = p1;
        let second = p2;
        if (winner && winner.id === p2.id) {
            first = p2;
            second = p1;
        }

        container.appendChild(this._createPlayerCard(first, winner, isTie, true));
        container.appendChild(this._createPlayerCard(second, winner, isTie, false));

        this.contentElement.appendChild(container);
    },

    /**
     * إنشاء بطاقة لاعب
     */
    _createPlayerCard(player, winner, isTie, isFirst) {
        const card = document.createElement('div');
        card.className = 'end-player-card';
        card.style.position = 'relative';

        if (isTie) {
            card.classList.add('end-player-card--tie');
        } else if (winner && winner.id === player.id) {
            card.classList.add('end-player-card--winner');
        } else {
            card.classList.add('end-player-card--loser');
        }

        // رأس البطاقة
        const header = document.createElement('div');
        header.className = 'end-card-header';

        const name = document.createElement('div');
        name.className = 'end-player-name';
        name.textContent = player.name;

        const result = document.createElement('span');
        if (isTie) {
            result.className = 'end-player-result end-player-result--tie';
            result.textContent = 'تعادل';
        } else if (winner && winner.id === player.id) {
            result.className = 'end-player-result end-player-result--winner';
            result.textContent = '🏆 الفائز';
        } else {
            result.className = 'end-player-result end-player-result--loser';
            result.textContent = 'المنافس';
        }

        header.appendChild(name);
        header.appendChild(result);
        card.appendChild(header);

        // النتيجة الكبيرة (الذهب)
        const goldDisplay = document.createElement('div');
        goldDisplay.className = 'end-gold-display';
        goldDisplay.innerHTML = `
            <span class="end-gold-icon">💰</span>
            <span class="end-gold-value">${player.gold}</span>
        `;
        card.appendChild(goldDisplay);

        // الإحصائيات
        const stats = document.createElement('div');
        stats.className = 'end-stats';

        const statsData = [
            { icon: '✅', label: 'إجابات صحيحة', value: player.stats.correctAnswers },
            { icon: '❌', label: 'إجابات خاطئة', value: player.stats.wrongAnswers },
            { icon: '🔥', label: 'أعلى ستريك', value: player.maxStreak },
            { icon: '❤️', label: 'القوت المتبقي', value: player.hp },
            { icon: '⚡', label: 'سرقات ناجحة', value: player.stats.successfulSteals },
            { icon: '🎲', label: 'رهانات فائزة', value: player.stats.betsWon },
            { icon: '⚔️', label: 'قدرات مُستخدمة', value: player.stats.powersUsed },
            { icon: '⭐', label: 'مستويات مثالية', value: player.stats.perfectLevels }
        ];

        statsData.forEach(stat => {
            const statEl = document.createElement('div');
            statEl.className = 'end-stat';
            statEl.innerHTML = `
                <span class="end-stat-icon">${stat.icon}</span>
                <span class="end-stat-label">${stat.label}</span>
                <span class="end-stat-value">${stat.value}</span>
            `;
            stats.appendChild(statEl);
        });

        card.appendChild(stats);

        return card;
    },

    /**
     * بناء قسم الإنجازات
     */
    _buildAchievements(p1, p2) {
        // جمع كل الإنجازات المفتوحة
        const allUnlocked = [];

        p1.unlockedAchievements.forEach(achId => {
            const ach = ACHIEVEMENTS.find(a => a.id === achId);
            if (ach) allUnlocked.push({ ...ach, playerName: p1.name });
        });

        p2.unlockedAchievements.forEach(achId => {
            const ach = ACHIEVEMENTS.find(a => a.id === achId);
            if (ach) allUnlocked.push({ ...ach, playerName: p2.name });
        });

        if (allUnlocked.length === 0) return;

        const section = document.createElement('div');
        section.className = 'end-achievements';

        const title = document.createElement('h3');
        title.className = 'end-achievements-title';
        title.textContent = `🏅 الإنجازات المفتوحة (${allUnlocked.length})`;
        section.appendChild(title);

        const grid = document.createElement('div');
        grid.className = 'end-achievements-grid';

        allUnlocked.forEach(ach => {
            const achEl = document.createElement('div');
            achEl.className = 'end-achievement';
            achEl.innerHTML = `
                <span class="end-achievement-icon">🏆</span>
                <div class="end-achievement-info">
                    <div class="end-achievement-name">${ach.name}</div>
                    <div class="end-achievement-player">${ach.playerName} - ${ach.description}</div>
                </div>
            `;
            grid.appendChild(achEl);
        });

        section.appendChild(grid);
        this.contentElement.appendChild(section);
    },

    /**
     * بناء أزرار النهاية
     */
    _buildActions() {
        const actions = document.createElement('div');
        actions.className = 'end-actions';

        actions.innerHTML = `
            <button class="btn btn--wood btn--large" data-action="play-again">
                <span class="btn-text">🔄 لعب مرة أخرى</span>
            </button>
            <button class="btn btn--red btn--large" data-action="back-to-main">
                <span class="btn-text">🏠 القائمة الرئيسية</span>
            </button>
        `;

        this.contentElement.appendChild(actions);
    }
};



// ==========================================================================
// 5. تسجيل الشاشات في ScreenManager
// ==========================================================================
// دالة مساعدة: تُستدعى بعد الانتقال لشاشة معيّنة لتفعيل منطقها
function activateScreenLogic(screenId) {
    const screens = {
        splash: SplashScreen,
        players: PlayersScreen,
        story: StoryScreen,
        topics: TopicsScreen,
        question: QuestionScreen,
        loot: LootScreen,
        end: EndScreen
    };

    const screen = screens[screenId];
    if (screen && typeof screen.activate === 'function') {
        screen.activate();
    }
}


// ==========================================================================
// 6. تحديث ScreenManager ليستدعي منطق كل شاشة
// ==========================================================================
// نوسّع ScreenManager.show لتفعيل منطق الشاشة بعد الانتقال
if (typeof ScreenManager !== 'undefined') {
    const originalShow = ScreenManager.show.bind(ScreenManager);
    ScreenManager.show = async function (screenId) {
        await originalShow(screenId);
        // تشغيل الموسيقى المناسبة
        if (typeof AudioManager !== 'undefined') {
            AudioManager.playMusicForScreen(screenId);
        }
    };
}



// ==========================================================================
// 7. تحديث EventHandlers.handle لإضافة أفعال الشاشات
// ==========================================================================
// نوسّع EventHandlers لدعم أفعال القصة والمزيد
if (typeof EventHandlers !== 'undefined') {
    const originalHandle = EventHandlers.handle.bind(EventHandlers);

    EventHandlers.handle = function (action, element, event) {
        // معالجة الأفعال المتعلقة بالشاشات
        switch (action) {
            // ---------- القصة ----------
            case 'continue-story':
                StoryScreen.handleContinue();
                return;

            case 'confirm-players':
                const names = PlayersScreen.getNames();
                this._handlePlayersWithStoryTransition(names.p1, names.p2);
                return;

            // ---------- الرهان الأعمى ----------
            case 'activate-bet':
                TopicsScreen.toggleBet();
                return;

            case 'confirm-bet':
                TopicsScreen.confirmBet();
                return;

            case 'cancel-bet':
                TopicsScreen.cancelBet();
                return;
            // ---------- المتجر ----------
            case 'open-shop':
                ShopScreen.open();
                return;

            // ---------- القدرات ----------
            case 'power-select-topic':
                if (element && element.dataset.powerId && element.dataset.topicKey) {
                    PowerSystem.handleTopicSelectedForPower(
                        element.dataset.powerId,
                        element.dataset.topicKey
                    );
                }
                return;

            // ---------- مودال الشرح ----------
            case 'close-explanation':
                QuestionScreen.handleExplanationClose();
                return;
            // ---------- مودال الحدث العشوائي ----------
            case 'close-event':
                TopicsScreen.handleEventClose();
                return;
            // ---------- صندوق المكافآت ----------
            case 'loot-continue':
                LootScreen.handleContinue();
                return;

        }

        // الباقي يُوجَّه للمعالج الأصلي
        originalHandle(action, element, event);
    };

    /**
     * تأكيد الأسماء + الانتقال لشاشة القصة
     */
    EventHandlers._handlePlayersWithStoryTransition = function (p1Name, p2Name) {
        // التحقق
        if (!p1Name || !p2Name) {
            NotificationManager.error(CONFIG.MESSAGES.EMPTY_PLAYER_NAME);
            return;
        }

        if (p1Name.length < 2 || p2Name.length < 2) {
            NotificationManager.error(CONFIG.MESSAGES.NAME_TOO_SHORT);
            return;
        }

        if (p1Name === p2Name) {
            NotificationManager.error(CONFIG.MESSAGES.SAME_PLAYER_NAMES);
            return;
        }

        // بدء اللعبة
        startNewGame(p1Name, p2Name);

        // الانتقال لشاشة القصة
        ScreenManager.show('story').then(() => {
            // بدء القصة المقدماتية
            StoryScreen.show('intro');
        });
    };
}


// ==========================================================================
// 8. التحقق من التحميل
// ==========================================================================
if (typeof CONFIG !== 'undefined' && CONFIG.DEV.LOG_EVENTS) {
    console.log(
        '%c🎭 screens.js جاهز - 7 شاشات مُفعّلة (splash, players, story, topics, shop, question, loot)',
        'color: #C89660; font-weight: bold; font-size: 13px;'
    );
}

