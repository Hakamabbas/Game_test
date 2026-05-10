/**
 * ==========================================================================
 * سباع الجزيرة - نقطة البداية
 * ==========================================================================
 */

// ==========================================================================
// 1. مدير الشاشات (Screen Manager)
// ==========================================================================
const ScreenManager = {
    currentScreen: null,
    screens: {},

    init() {
        const screenElements = document.querySelectorAll('.screen');
        screenElements.forEach(el => {
            const id = el.id.replace('screen-', '');
            this.screens[id] = el;

            // تحديد الشاشة النشطة حالياً
            if (el.classList.contains('screen--active')) {
                this.currentScreen = el;
                GameState.currentScreen = id;
            }
        });

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`%c📺 تم تسجيل ${Object.keys(this.screens).length} شاشات`, 'color: #3DB5C7;');
        }
    },

    async show(screenId) {
        const nextScreen = this.screens[screenId];

        if (!nextScreen) {
            console.error(`❌ شاشة غير موجودة: ${screenId}`);
            return;
        }

        // إخفاء الشاشة الحالية
        if (this.currentScreen) {
            await this._fadeOut(this.currentScreen);
        }

        // إظهار الشاشة الجديدة
        nextScreen.classList.add('screen--active');
        this.currentScreen = nextScreen;
        GameState.currentScreen = screenId;

        // تفعيل منطق الشاشة الجديدة
        this._activateScreen(screenId);

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`%c📺 الانتقال إلى: ${screenId}`, 'color: #3DB5C7;');
        }
    },

    _fadeOut(screen) {
        return new Promise(resolve => {
            screen.style.opacity = '0';
            screen.style.pointerEvents = 'none';
            setTimeout(() => {
                screen.classList.remove('screen--active');
                screen.style.opacity = '';
                screen.style.pointerEvents = '';
                resolve();
            }, CONFIG.UI.SCREEN_TRANSITION_DURATION || 300);
        });
    },

    _activateScreen(screenId) {
        switch (screenId) {
            case 'splash':
                if (typeof SplashScreen !== 'undefined') SplashScreen.activate();
                if (typeof AudioManager !== 'undefined') AudioManager.playMusicForScreen('splash');
                break;
            case 'players':
                if (typeof PlayersScreen !== 'undefined') PlayersScreen.activate();
                break;
            case 'story':
                // StoryScreen.show() يُستدعى من الخارج بعد الانتقال
                if (typeof AudioManager !== 'undefined') AudioManager.playMusicForScreen('story');
                break;
            case 'topics':
                if (typeof TopicsScreen !== 'undefined') TopicsScreen.activate();
                break;
            case 'question':
                if (typeof QuestionScreen !== 'undefined') QuestionScreen.activate();
                break;
            case 'loot':
                if (typeof LootScreen !== 'undefined') LootScreen.activate();
                break;
            case 'end':
                if (typeof EndScreen !== 'undefined') EndScreen.activate();
                if (typeof AudioManager !== 'undefined') AudioManager.playMusicForScreen('end');
                break;
        }
    },

    getCurrent() {
        return GameState.currentScreen;
    }
};


// ==========================================================================
// 2. مدير المودالات (Modal Manager)
// ==========================================================================
const ModalManager = {
    activeModal: null,

    open(modalId) {
        const modal = document.getElementById(`modal-${modalId}`);
        if (!modal) {
            console.error(`❌ مودال غير موجود: ${modalId}`);
            return;
        }

        if (this.activeModal) this.close();

        modal.classList.add('modal--active');
        this.activeModal = modal;

        if (GameState.timer && GameState.timer.isRunning) {
            GameState.timer.pause();
        }

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`%c🪟 فتح المودال: ${modalId}`, 'color: #B84A39;');
        }
    },

    close() {
        if (!this.activeModal) return;

        this.activeModal.classList.remove('modal--active');
        this.activeModal = null;

        if (GameState.timer && GameState.timer.isPaused) {
            GameState.timer.resume();
        }
    },

    isOpen() {
        return this.activeModal !== null;
    }
};


// ==========================================================================
// 3. مدير الإشعارات (Notification Manager)
// ==========================================================================
const NotificationManager = {
    container: null,

    init() {
        this.container = document.getElementById('notifications-container');
    },

    show({ title, message, type = 'success', icon = '⚡', duration = CONFIG.UI.NOTIFICATION_DURATION }) {
        if (!this.container) return;

        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;

        notification.innerHTML = `
            <span class="notification-icon">${icon}</span>
            <div class="notification-content">
                ${title ? `<div class="notification-title">${title}</div>` : ''}
                ${message ? `<div class="notification-message">${message}</div>` : ''}
            </div>
        `;

        this.container.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, duration);
    },

    success(title, message = '') {
        this.show({ title, message, type: 'success', icon: '✓' });
    },

    warning(title, message = '') {
        this.show({ title, message, type: 'warning', icon: '⚠️' });
    },

    error(title, message = '') {
        this.show({ title, message, type: 'error', icon: '✕' });
    },

    achievement(title, message = '') {
        this.show({ title, message, type: 'achievement', icon: '🏆', duration: 5000 });
    }
};


// ==========================================================================
// 4. معالج الأحداث المركزي (Event Dispatcher)
// ==========================================================================
const EventHandlers = {

    init() {
        // مستمع الأزرار المركزي
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;

            const action = btn.dataset.action;
            if (CONFIG.DEV.LOG_EVENTS) {
                console.log('🔘 تم الضغط على:', action);
            }
            this.handle(action, btn, e);
        });

        // إغلاق المودال بـ Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && ModalManager.isOpen()) {
                ModalManager.close();
            }
        });

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log('%c🎯 مستمعو الأحداث جاهزون', 'color: #6B8E3D;');
        }
    },

    handle(action, element, event) {
        switch (action) {

            // ---------- قائمة البداية ----------
            case 'start-game':
            case 'start-adventure':
                ScreenManager.show('players');
                break;

            case 'show-rules':
                this.showRules();
                ModalManager.open('rules');
                break;

            case 'show-credits':
                NotificationManager.show({
                    title: 'سباع الجزيرة',
                    message: `النسخة ${CONFIG.GAME.VERSION}`,
                    type: 'achievement',
                    icon: '🦁'
                });
                break;

            // ---------- إدخال الأسماء ----------
            case 'back-to-splash':
                ScreenManager.show('splash');
                break;

            case 'confirm-players':
                this.handlePlayersConfirmed();
                break;

            // ---------- القصة ----------
            case 'continue-story':
                if (typeof StoryScreen !== 'undefined') {
                    StoryScreen.handleContinue();
                }
                break;

            case 'skip-story':
                if (typeof StoryScreen !== 'undefined') {
                    StoryScreen.skipTypewriter();
                }
                break;

            // ---------- المودالات ----------
case 'close-modal':
    ModalManager.close();
    break;

case 'close-event':
    if (typeof TopicsScreen !== 'undefined' && typeof TopicsScreen.handleEventClose === 'function') {
        TopicsScreen.handleEventClose();
    } else {
        ModalManager.close();
    }
    break;

case 'close-explanation':
    if (typeof QuestionScreen !== 'undefined' && typeof QuestionScreen.handleExplanationClose === 'function') {
        QuestionScreen.handleExplanationClose();
    } else {
        ModalManager.close();
    }
    break;


            case 'cancel-bet':
                ModalManager.close();
                break;

            case 'confirm-bet':
                ModalManager.close();
                if (typeof TopicsScreen !== 'undefined') {
                    const player = GameState.getCurrentPlayer();
                    player.activateBet(GameState.getCurrentLevelKey());
                    TopicsScreen._updateBetButton();
                    TopicsScreen._updateInstruction();
                }
                break;

            case 'activate-bet':
                if (typeof TopicsScreen !== 'undefined') TopicsScreen.toggleBet();
                break;

            case 'open-shop':
                if (typeof ShopScreen !== 'undefined') ShopScreen.open();
                else ModalManager.open('shop');
                break;

            // ---------- لوت بوكس ----------
            case 'loot-continue':
            case 'continue-from-loot':
                if (typeof LootScreen !== 'undefined') LootScreen.handleContinue();
                break;

            // ---------- شاشة النهاية ----------
            case 'play-again':
            case 'back-to-main':
                window.location.reload();
                break;

            // ---------- الصوت ----------
            case 'toggle-music':
                if (typeof AudioManager !== 'undefined') {
                    const musicOn = AudioManager.toggleMusic();
                    NotificationManager.show({
                        title: musicOn ? 'تم تفعيل الموسيقى' : 'تم إيقاف الموسيقى',
                        type: 'success',
                        icon: musicOn ? '🎵' : '🔇'
                    });
                }
                break;

            case 'toggle-sfx':
                if (typeof AudioManager !== 'undefined') {
                    const sfxOn = AudioManager.toggleSFX();
                    NotificationManager.show({
                        title: sfxOn ? 'تم تفعيل المؤثرات' : 'تم إيقاف المؤثرات',
                        type: 'success',
                        icon: sfxOn ? '🔊' : '🔈'
                    });
                }
                break;

            // ---------- أفعال تُعالج في screens.js ----------
            default:
                if (typeof ScreensEventHandler !== 'undefined') {
                    ScreensEventHandler.handle(action, element, event);
                } else if (CONFIG.DEV.LOG_EVENTS) {
                    console.warn(`⚠️ فعل غير معالج: ${action}`);
                }
                break;
        }
    },

    showRules() {
        const rulesBody = document.getElementById('rules-body');
        if (!rulesBody) return;

        const sectionsHtml = RULES.sections.map(section => `
            <div class="rules-section">
                <h3 class="rules-heading">${section.heading}</h3>
                <p class="rules-content">${section.content.replace(/\n/g, '<br>')}</p>
            </div>
        `).join('');

        rulesBody.innerHTML = sectionsHtml;
    },

    handlePlayersConfirmed() {
        const p1Input = document.getElementById('player1-name');
        const p2Input = document.getElementById('player2-name');

        const p1Name = p1Input ? p1Input.value.trim() : '';
        const p2Name = p2Input ? p2Input.value.trim() : '';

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

        NotificationManager.success(
            `مرحباً ${p1Name} و ${p2Name}!`,
            'استعدّا لمغامرة جزيرة السباع'
        );

        // الانتقال لشاشة القصة
        setTimeout(() => {
            ScreenManager.show('story').then(() => {
                if (typeof StoryScreen !== 'undefined') {
                    StoryScreen.show('intro');
                }
            });
        }, 1000);
    }
};


// ==========================================================================
// 5. مهيّئ اللعبة الرئيسي (Game Initializer)
// ==========================================================================
const GameInitializer = {

    validateDependencies() {
        const checks = [
            { name: 'CONFIG',        obj: typeof CONFIG !== 'undefined' },
            { name: 'QUESTIONS',     obj: typeof QUESTIONS !== 'undefined' },
            { name: 'QUESTION_TOPICS', obj: typeof QUESTION_TOPICS !== 'undefined' },
            { name: 'STORY',         obj: typeof STORY !== 'undefined' },
            { name: 'POWERS',        obj: typeof POWERS !== 'undefined' },
            { name: 'EVENTS',        obj: typeof EVENTS !== 'undefined' },
            { name: 'ACHIEVEMENTS',  obj: typeof ACHIEVEMENTS !== 'undefined' },
            { name: 'RULES',         obj: typeof RULES !== 'undefined' },
            { name: 'Player',        obj: typeof Player !== 'undefined' },
            { name: 'Timer',         obj: typeof Timer !== 'undefined' },
            { name: 'GameState',     obj: typeof GameState !== 'undefined' }
        ];

        const missing = checks.filter(c => !c.obj);

        if (missing.length > 0) {
            console.error('❌ ملفات مفقودة:', missing.map(m => m.name).join(', '));
            return false;
        }

        return true;
    },

    async init() {
        console.log(
            `%c🦁 ${CONFIG.GAME.NAME} v${CONFIG.GAME.VERSION}`,
            'color: #E8B84A; font-weight: bold; font-size: 20px;'
        );

        if (!this.validateDependencies()) {
            alert('خطأ في تحميل اللعبة. يرجى تحديث الصفحة.');
            return;
        }

        // تهيئة المدراء
        ScreenManager.init();
        NotificationManager.init();
        EventHandlers.init();

        // تهيئة الصوت
        if (typeof AudioManager !== 'undefined') {
            AudioManager.init();
            AudioManager.preload();
        }

        // تهيئة المؤقت
        GameState.timer = new Timer();

        // محاكاة تحميل الأصول
        await this._simulateLoading();

        // الانتقال للشاشة الأولى
        if (CONFIG.DEV.SKIP_INTRO) {
            ScreenManager.show('players');
        } else {
            ScreenManager.show('splash');
        }

        console.log('%c✅ اللعبة جاهزة!', 'color: #6B8E3D; font-weight: bold; font-size: 14px;');
    },

    _simulateLoading() {
        return new Promise(resolve => {
            setTimeout(resolve, 800);
        });
    }
};


// ==========================================================================
// 6. معالج الأخطاء العامة
// ==========================================================================
window.addEventListener('error', (e) => {
    console.error('❌ خطأ في اللعبة:', e.error);
    if (CONFIG && CONFIG.DEV && CONFIG.DEV.DEBUG_MODE) {
        alert(`خطأ: ${e.message}`);
    }
});


// ==========================================================================
// 7. بدء اللعبة
// ==========================================================================
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => GameInitializer.init());
} else {
    GameInitializer.init();
}


// ==========================================================================
// 8. تصدير للـ Console (للتصحيح)
// ==========================================================================
if (typeof window !== 'undefined') {
    window.SJGame = {
        config: CONFIG,
        state: GameState,
        screens: ScreenManager,
        modals: ModalManager,
        notifications: NotificationManager,
        version: CONFIG.GAME.VERSION
    };
}
