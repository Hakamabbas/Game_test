/**
 * ==========================================================================
 * سباع الجزيرة - نظام الصوت
 * ==========================================================================
 * يحتوي على:
 *   - AudioManager: إدارة الموسيقى والمؤثرات
 *   - التحكم بمستوى الصوت
 *   - التبديل بين الموسيقى حسب الشاشة
 *   - مؤثرات صوتية للأحداث المختلفة
 * ==========================================================================
 */


// ==========================================================================
// 1. نظام إدارة الصوت (Audio Manager)
// ==========================================================================
const AudioManager = {

    // حالة الصوت
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.4,
    sfxVolume: 0.6,

    // مراجع الصوت
    currentMusic: null,
    currentMusicKey: null,
    musicFading: false,

    // تخزين مؤقت للملفات المحمّلة
    _cache: {},
    _loaded: false,

    // مسارات الملفات الصوتية
    MUSIC: {
        splash: 'assets/audio/music/music_splash.mp3',
        story: 'assets/audio/music/music_story.mp3',
        beach: 'assets/audio/music/music_beach.mp3',
        forest: 'assets/audio/music/music_forest.mp3',
        volcano: 'assets/audio/music/music_volcano.mp3',
        shop: 'assets/audio/music/music_shop.mp3',
        victory: 'assets/audio/music/music_victory.mp3',
        defeat: 'assets/audio/music/music_defeat.mp3'
    },

    SFX: {
        // أزرار وتفاعل
        click: 'assets/audio/sfx/sfx_click.wav',
        hover: 'assets/audio/sfx/sfx_hover.mp3',

        // إجابات
        correct: 'assets/audio/sfx/sfx_correct.wav',
        wrong: 'assets/audio/sfx/sfx_wrong.mp3',
        timeWarning: 'assets/audio/sfx/sfx_time_warning.wav',
        timeUp: 'assets/audio/sfx/sfx_time_up.mp3',

        // نقاط وذهب
        goldEarn: 'assets/audio/sfx/sfx_gold_earn.mp3',
        goldLose: 'assets/audio/sfx/sfx_gold_lose.mp3',
        streakUp: 'assets/audio/sfx/sfx_streak.mp3',
        streakBreak: 'assets/audio/sfx/sfx_streak_break.mp3',

        // سرقة
        stealAttempt: 'assets/audio/sfx/sfx_steal_attempt.mp3',
        stealSuccess: 'assets/audio/sfx/sfx_steal_success.mp3',
        stealFail: 'assets/audio/sfx/sfx_steal_fail.mp3',

        // قدرات
        powerSword: 'assets/audio/sfx/sfx_power_sword.mp3',
        powerShield: 'assets/audio/sfx/sfx_power_shield.mp3',
        powerMagic: 'assets/audio/sfx/sfx_power_magic.mp3',
        powerPurchase: 'assets/audio/sfx/sfx_power_purchase.mp3',

        // أحداث
        eventPositive: 'assets/audio/sfx/sfx_event_positive.mp3',
        eventNegative: 'assets/audio/sfx/sfx_event_negative.mp3',
        eventNeutral: 'assets/audio/sfx/sfx_event_neutral.mp3',

        // صندوق
        chestShake: 'assets/audio/sfx/sfx_chest_shake.mp3',
        chestOpen: 'assets/audio/sfx/sfx_chest_open.mp3',
        reward: 'assets/audio/sfx/sfx_reward.mp3',

        // نهاية
        victory: 'assets/audio/sfx/sfx_victory.mp3',
        achievement: 'assets/audio/sfx/sfx_achievement.mp3',

        // عام
        levelComplete: 'assets/audio/sfx/sfx_level_complete.mp3',
        notification: 'assets/audio/sfx/sfx_notification.mp3',
        modalOpen: 'assets/audio/sfx/sfx_modal_open.mp3',
        modalClose: 'assets/audio/sfx/sfx_modal_close.mp3',
        typewriter: 'assets/audio/sfx/sfx_typewriter.mp3',
        hexagonHover: 'assets/audio/sfx/sfx_hexagon_hover.mp3',
        hexagonSelect: 'assets/audio/sfx/sfx_hexagon_select.mp3'
    },

    // =================================================================
    // التهيئة
    // =================================================================

    /**
     * تهيئة نظام الصوت
     */
    init() {
        // قراءة الإعدادات المحفوظة
        this._loadSettings();

        // تحديث أزرار الواجهة
        this._updateUIButtons();

        // تسجيل مستمع أول تفاعل (لفتح AudioContext)
        this._setupFirstInteraction();

        this._loaded = true;

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(
                `%c🔊 AudioManager جاهز - الموسيقى: ${this.musicEnabled ? 'مفعّلة' : 'معطّلة'} | المؤثرات: ${this.sfxEnabled ? 'مفعّلة' : 'معطّلة'}`,
                'color: #E8A33D;'
            );
        }
    },

    /**
     * تسجيل مستمع أول تفاعل
     * المتصفحات تمنع تشغيل الصوت قبل أول نقرة
     */
    _setupFirstInteraction() {
        const unlockAudio = () => {
            // إنشاء AudioContext صامت لفتح القفل
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            ctx.resume().then(() => {
                ctx.close();
                if (CONFIG.DEV.LOG_EVENTS) {
                    console.log('🔓 AudioContext مفتوح');
                }
            });

            // إزالة المستمع بعد أول تفاعل
            document.removeEventListener('click', unlockAudio);
            document.removeEventListener('keydown', unlockAudio);
        };

        document.addEventListener('click', unlockAudio, { once: true });
        document.addEventListener('keydown', unlockAudio, { once: true });
    },

    // =================================================================
    // الموسيقى (Music)
    // =================================================================

    /**
     * تشغيل موسيقى خلفية
     * @param {string} key - مفتاح الموسيقى (splash, beach, forest, etc.)
     * @param {boolean} fade - هل نستخدم تلاشي؟
     */
    playMusic(key, fade = true) {
        if (!this.musicEnabled) return;
        if (this.currentMusicKey === key && this.currentMusic && !this.currentMusic.paused) return;

        const path = this.MUSIC[key];
        if (!path) {
            if (CONFIG.DEV.LOG_EVENTS) {
                console.warn(`⚠️ موسيقى غير موجودة: ${key}`);
            }
            return;
        }

        // إيقاف الموسيقى الحالية
        if (this.currentMusic) {
            if (fade) {
                this._fadeOutMusic(() => {
                    this._startNewMusic(key, path, fade);
                });
                return;
            } else {
                this.currentMusic.pause();
                this.currentMusic.currentTime = 0;
            }
        }

        this._startNewMusic(key, path, fade);
    },

    /**
     * بدء موسيقى جديدة
     */
    _startNewMusic(key, path, fade) {
        const audio = this._getOrCreateAudio(path, true);
        audio.loop = true;
        audio.volume = fade ? 0 : this.musicVolume;

        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                this.currentMusic = audio;
                this.currentMusicKey = key;

                if (fade) {
                    this._fadeInMusic(audio);
                }
            }).catch(err => {
                if (CONFIG.DEV.LOG_EVENTS) {
                    console.warn(`⚠️ لم يتم تشغيل الموسيقى: ${key}`);
                }
            });
        }
    },

    /**
     * إيقاف الموسيقى
     */
    stopMusic(fade = true) {
        if (!this.currentMusic) return;

        if (fade) {
            this._fadeOutMusic(() => {
                if (this.currentMusic) {
                    this.currentMusic.pause();
                    this.currentMusic.currentTime = 0;
                    this.currentMusic = null;
                    this.currentMusicKey = null;
                }
            });
        } else {
            this.currentMusic.pause();
            this.currentMusic.currentTime = 0;
            this.currentMusic = null;
            this.currentMusicKey = null;
        }
    },

    /**
     * إيقاف مؤقت
     */
    pauseMusic() {
        if (this.currentMusic && !this.currentMusic.paused) {
            this.currentMusic.pause();
        }
    },

    /**
     * استئناف الموسيقى
     */
    resumeMusic() {
        if (this.musicEnabled && this.currentMusic && this.currentMusic.paused) {
            this.currentMusic.play().catch(() => { });
        }
    },

    /**
     * تلاشي تدريجي للدخول
     */
    _fadeInMusic(audio) {
        if (this.musicFading) return;
        this.musicFading = true;

        audio.volume = 0;
        const targetVolume = this.musicVolume;
        const step = targetVolume / 20;
        let current = 0;

        const fadeInterval = setInterval(() => {
            current += step;
            if (current >= targetVolume) {
                audio.volume = targetVolume;
                clearInterval(fadeInterval);
                this.musicFading = false;
            } else {
                audio.volume = current;
            }
        }, 50);
    },

    /**
     * تلاشي تدريجي للخروج
     */
    _fadeOutMusic(callback) {
        if (!this.currentMusic || this.musicFading) {
            if (callback) callback();
            return;
        }

        this.musicFading = true;
        const audio = this.currentMusic;
        const step = audio.volume / 20;

        const fadeInterval = setInterval(() => {
            if (audio.volume - step <= 0) {
                audio.volume = 0;
                clearInterval(fadeInterval);
                this.musicFading = false;
                if (callback) callback();
            } else {
                audio.volume -= step;
            }
        }, 50);
    },

    // =================================================================
    // المؤثرات الصوتية (SFX)
    // =================================================================

    /**
     * تشغيل مؤثر صوتي
     * @param {string} key - مفتاح المؤثر
     * @param {number} volumeOverride - مستوى صوت مخصص (اختياري)
     */
    playSFX(key, volumeOverride = null) {
        if (!this.sfxEnabled) return;

        const path = this.SFX[key];
        if (!path) {
            if (CONFIG.DEV.LOG_EVENTS) {
                console.warn(`⚠️ مؤثر صوتي غير موجود: ${key}`);
            }
            return;
        }

        const audio = this._getOrCreateAudio(path, false);
        audio.volume = volumeOverride !== null ? volumeOverride : this.sfxVolume;
        audio.currentTime = 0;

        audio.play().catch(() => {
            // تجاهل الخطأ (المتصفح قد يمنع)
        });
    },

    // =================================================================
    // اختصارات سريعة
    // =================================================================

    /** أصوات الأزرار */
    playClick() { this.playSFX('click'); },
    playHover() { this.playSFX('hover', 0.3); },

    /** أصوات الإجابة */
    playCorrect() { this.playSFX('correct'); },
    playWrong() { this.playSFX('wrong'); },
    playTimeWarning() { this.playSFX('timeWarning', 0.5); },
    playTimeUp() { this.playSFX('timeUp'); },

    /** أصوات النقاط */
    playGoldEarn() { this.playSFX('goldEarn'); },
    playGoldLose() { this.playSFX('goldLose'); },
    playStreakUp() { this.playSFX('streakUp'); },
    playStreakBreak() { this.playSFX('streakBreak'); },

    /** أصوات السرقة */
    playStealAttempt() { this.playSFX('stealAttempt'); },
    playStealSuccess() { this.playSFX('stealSuccess'); },
    playStealFail() { this.playSFX('stealFail'); },

    /** أصوات القدرات */
    playPowerSword() { this.playSFX('powerSword'); },
    playPowerShield() { this.playSFX('powerShield'); },
    playPowerMagic() { this.playSFX('powerMagic'); },
    playPowerPurchase() { this.playSFX('powerPurchase'); },

    /** أصوات الأحداث */
    playEventSound(severity) {
        switch (severity) {
            case 'positive': this.playSFX('eventPositive'); break;
            case 'negative': this.playSFX('eventNegative'); break;
            default: this.playSFX('eventNeutral'); break;
        }
    },

    /** أصوات الصندوق */
    playChestShake() { this.playSFX('chestShake'); },
    playChestOpen() { this.playSFX('chestOpen'); },
    playReward() { this.playSFX('reward'); },

    /** أصوات النهاية */
    playVictory() { this.playSFX('victory'); },
    playAchievement() { this.playSFX('achievement'); },

    /** أصوات عامة */
    playLevelComplete() { this.playSFX('levelComplete'); },
    playNotification() { this.playSFX('notification', 0.4); },
    playModalOpen() { this.playSFX('modalOpen', 0.4); },
    playModalClose() { this.playSFX('modalClose', 0.3); },
    playTypewriter() { this.playSFX('typewriter', 0.2); },
    playHexagonHover() { this.playSFX('hexagonHover', 0.3); },
    playHexagonSelect() { this.playSFX('hexagonSelect'); },

    // =================================================================
    // تبديل الموسيقى حسب الشاشة
    // =================================================================

    /**
     * تشغيل الموسيقى المناسبة للشاشة
     * @param {string} screenId
     */
    playMusicForScreen(screenId) {
        const levelKey = GameState ? GameState.getCurrentLevelKey() : 'beach';

        switch (screenId) {
            case 'splash':
                this.playMusic('splash');
                break;
            case 'players':
                // نفس موسيقى الـ splash
                break;
            case 'story':
                this.playMusic('story');
                break;
            case 'topics':
            case 'question':
                this.playMusic(levelKey);
                break;
            case 'loot':
                this.playMusic('victory');
                break;
            case 'end':
                const winner = GameState ? GameState.winner : null;
                this.playMusic(winner ? 'victory' : 'defeat');
                break;
        }
    },

    // =================================================================
    // التحكم بالإعدادات
    // =================================================================

    /**
     * تبديل الموسيقى (تشغيل/إيقاف)
     */
    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;

        if (this.musicEnabled) {
            // إعادة تشغيل الموسيقى حسب الشاشة الحالية
            const currentScreen = GameState ? GameState.currentScreen : 'splash';
            this.playMusicForScreen(currentScreen);
        } else {
            this.stopMusic(false);
        }

        this._saveSettings();
        this._updateUIButtons();

        return this.musicEnabled;
    },

    /**
     * تبديل المؤثرات الصوتية (تشغيل/إيقاف)
     */
    toggleSFX() {
        this.sfxEnabled = !this.sfxEnabled;

        this._saveSettings();
        this._updateUIButtons();

        return this.sfxEnabled;
    },

    /**
     * تعيين مستوى صوت الموسيقى
     * @param {number} volume - 0.0 إلى 1.0
     */
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.currentMusic) {
            this.currentMusic.volume = this.musicVolume;
        }
        this._saveSettings();
    },

    /**
     * تعيين مستوى صوت المؤثرات
     * @param {number} volume - 0.0 إلى 1.0
     */
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
        this._saveSettings();
    },

    // =================================================================
    // دوال مساعدة
    // =================================================================

    /**
     * الحصول على أو إنشاء عنصر صوتي
     */
    _getOrCreateAudio(path, isMusic) {
        if (this._cache[path]) {
            if (!isMusic) {
                // للمؤثرات: ننشئ نسخة جديدة لتشغيل متعدد
                return this._cache[path].cloneNode();
            }
            return this._cache[path];
        }

        const audio = new Audio(path);
        audio.preload = isMusic ? 'auto' : 'none';

        // معالجة الأخطاء بصمت
        audio.addEventListener('error', () => {
            if (CONFIG.DEV.LOG_EVENTS) {
                console.warn(`⚠️ ملف صوتي غير متوفر: ${path}`);
            }
        });

        this._cache[path] = audio;
        return audio;
    },

    /**
     * تحميل مسبق للملفات المهمة
     */
    preload() {
        // تحميل المؤثرات المهمة
        const criticalSFX = ['click', 'correct', 'wrong', 'goldEarn', 'timeWarning'];
        criticalSFX.forEach(key => {
            if (this.SFX[key]) {
                const audio = new Audio();
                audio.preload = 'auto';
                audio.src = this.SFX[key];
                this._cache[this.SFX[key]] = audio;
            }
        });

        if (CONFIG.DEV.LOG_EVENTS) {
            console.log(`🔊 تم تحميل ${criticalSFX.length} مؤثرات مسبقاً`);
        }
    },

    /**
     * حفظ الإعدادات في localStorage
     */
    _saveSettings() {
        try {
            localStorage.setItem('sj_audio', JSON.stringify({
                musicEnabled: this.musicEnabled,
                sfxEnabled: this.sfxEnabled,
                musicVolume: this.musicVolume,
                sfxVolume: this.sfxVolume
            }));
        } catch (e) {
            // تجاهل أخطاء localStorage
        }
    },

    /**
     * قراءة الإعدادات من localStorage
     */
    _loadSettings() {
        try {
            const saved = localStorage.getItem('sj_audio');
            if (saved) {
                const settings = JSON.parse(saved);
                this.musicEnabled = settings.musicEnabled !== false;
                this.sfxEnabled = settings.sfxEnabled !== false;
                this.musicVolume = settings.musicVolume || 0.4;
                this.sfxVolume = settings.sfxVolume || 0.6;
            }
        } catch (e) {
            // تجاهل
        }
    },

    /**
     * تحديث أزرار الصوت في الواجهة
     */
    _updateUIButtons() {
        const musicBtn = document.querySelector('[data-action="toggle-music"]');
        const sfxBtn = document.querySelector('[data-action="toggle-sfx"]');

        if (musicBtn) {
            musicBtn.textContent = this.musicEnabled ? '🎵' : '🔇';
            musicBtn.title = this.musicEnabled ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى';
        }

        if (sfxBtn) {
            sfxBtn.textContent = this.sfxEnabled ? '🔊' : '🔈';
            sfxBtn.title = this.sfxEnabled ? 'إيقاف المؤثرات' : 'تشغيل المؤثرات';
        }
    }
};


// ==========================================================================
// 2. رسالة تأكيد التحميل
// ==========================================================================
if (typeof CONFIG !== 'undefined' && CONFIG.DEV.LOG_EVENTS) {
    console.log(
        '%c🔊 audio.js جاهز - AudioManager محمّل',
        'color: #E8A33D; font-weight: bold; font-size: 13px;'
    );
}
