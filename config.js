/**
 * ==========================================================================
 * سباع الجزيرة - ملف الإعدادات الرئيسي
 * ==========================================================================
 * يحتوي هذا الملف على جميع الإعدادات القابلة للتعديل في اللعبة.
 * لتعديل موازنة اللعبة (Balancing)، عدّل القيم من هنا فقط.
 * ==========================================================================
 */

const CONFIG = {

    // ======================================================================
    // معلومات اللعبة العامة
    // ======================================================================
GAME: {
    NAME: 'سباع الجزيرة',
    VERSION: '1.0.0',
    LANGUAGE: 'ar',
    TOTAL_LEVELS: 3,
    ROUNDS_PER_LEVEL: 5,
    TOPICS_COUNT: 7,
    OPTIONS_PER_QUESTION: 4,
    QUESTIONS_PER_LEVEL_PER_PLAYER: 5,
    TOTAL_QUESTIONS: 42,
    QUESTIONS_PER_TOPIC_PER_LEVEL: 2 // ⭐ جديد: سؤالان لكل موضوع في كل مستوى
},


    // ======================================================================
    // المستويات (Levels)
    // ======================================================================
    LEVELS: [
        {
            id: 1,
            key: 'beach',
            name: 'شاطئ المرسى',
            nameEn: 'Beach of the Harbor',
            icon: '🏖️',
            background: 'assets/images/backgrounds/bg_beach.jpg',
            musicTrack: 'assets/audio/music/music_beach.mp3',
            questionGoldValue: 10,      // قيمة السؤال بالذهب
            hpRewardOnComplete: 50,     // مكافأة إتمام المستوى بالقوت
            perfectBonusGold: 50,       // مكافأة إتمام كل الأسئلة صحيحة
            color: '#3DB5C7'
        },
        {
            id: 2,
            key: 'forest',
            name: 'غابة المتاهة',
            nameEn: 'Maze Forest',
            icon: '🌲',
            background: 'assets/images/backgrounds/bg_forest.jpg',
            musicTrack: 'assets/audio/music/music_forest.mp3',
            questionGoldValue: 20,
            hpRewardOnComplete: 75,
            perfectBonusGold: 100,
            color: '#2D5016'
        },
        {
            id: 3,
            key: 'volcano',
            name: 'بركان المجد',
            nameEn: 'Volcano of Glory',
            icon: '🌋',
            background: 'assets/images/backgrounds/bg_volcano.jpg',
            musicTrack: 'assets/audio/music/music_volcano.mp3',
            questionGoldValue: 35,
            hpRewardOnComplete: 100,
            perfectBonusGold: 150,
            color: '#C1292E'
        }
    ],

    // ======================================================================
    // المواضيع السبعة (Topics)
    // ملاحظة: أسماء مؤقتة (placeholders) - ستحددها لاحقاً
    // ======================================================================
    TOPICS: [
        { id: 1, key: 'topic1', name: 'الموضوع الأول' },
        { id: 2, key: 'topic2', name: 'الموضوع الثاني' },
        { id: 3, key: 'topic3', name: 'الموضوع الثالث' },
        { id: 4, key: 'topic4', name: 'الموضوع الرابع' },
        { id: 5, key: 'topic5', name: 'الموضوع الخامس' },
        { id: 6, key: 'topic6', name: 'الموضوع السادس' },
        { id: 7, key: 'topic7', name: 'الموضوع السابع' }
    ],

    // ======================================================================
    // إعدادات اللاعب (Player)
    // ======================================================================
    PLAYER: {
        STARTING_HP: 100,           // القوت الابتدائي
        STARTING_GOLD: 0,           // الذهب الابتدائي
        MAX_HP: 999,                // الحد الأقصى للقوت
        MAX_POWERS_INVENTORY: 10    // الحد الأقصى للقدرات المشتراة
    },

    // ======================================================================
    // إعدادات المؤقت (Timer)
    // ======================================================================
    TIMER: {
        DEFAULT_SECONDS: 60,        // الوقت الافتراضي للسؤال
        STEAL_SECONDS: 20,          // الوقت الممنوح للسرقة
        WARNING_THRESHOLD: 10,      // عدد الثواني التي يبدأ عندها التحذير
        CRITICAL_THRESHOLD: 5,      // عدد الثواني للحالة الحرجة
        TIME_BONUS: 15,             // ثواني إضافية من قدرة "رمل الساعة"
        TIME_REDUCTION: 30          // ثواني تُنقص من قدرة "عاصفة الصحراء"
    },

// ======================================================================
// إعدادات شرح الإجابة (Answer Explanation)
// ======================================================================
EXPLANATION: {
    ENABLED: true,                      // تفعيل/تعطيل ميزة الشرح
    SHOW_DELAY: 1200,                   // تأخير قبل ظهور الشرح (بعد كشف الإجابة)
    MIN_DISPLAY_TIME: 3000,             // الحد الأدنى لوقت العرض
    AUTO_CLOSE: false,                  // هل يُغلق تلقائياً أم بزر؟
    AUTO_CLOSE_DELAY: 6000              // لو AUTO_CLOSE=true، متى يُغلق
},

    // ======================================================================
    // نظام النقاط (Scoring)
    // ======================================================================
    SCORING: {
        // مكافآت السرقة
        STEAL_REWARD_RATIO: 0.5,    // نصف قيمة السؤال عند السرقة

        // مكافآت الستريك (Streak Bonuses)
        STREAK_3_GOLD: 15,          // مكافأة 3 إجابات متتالية (ذهب)
        STREAK_3_HP: 10,            // مكافأة 3 إجابات متتالية (قوت)
        STREAK_5_GOLD: 30,
        STREAK_5_HP: 20,
        STREAK_7_GOLD: 50,
        STREAK_7_HP: 40,

        // الرهان الأعمى
        BET_MULTIPLIER_WIN: 2,      // ضعف النقاط عند الفوز
        BET_MULTIPLIER_LOSE: 1,     // خسارة كامل النقاط

        // خسارة القوت عند الإجابة الخاطئة
        WRONG_ANSWER_HP_LOSS: 5,

        // مضاعفات خاصة من الأحداث
        DOUBLE_POINTS_MULTIPLIER: 2,
        HALF_POINTS_MULTIPLIER: 0.5
    },

    // ======================================================================
    // صندوق المكافآت (Loot Box)
    // ======================================================================
    LOOT_BOX: {
        MIN_HP_REWARD: 20,          // أقل كمية قوت في الصندوق
        MAX_HP_REWARD: 80,          // أكبر كمية قوت في الصندوق
        POWERS_COUNT: 2,            // عدد القدرات العشوائية في الصندوق
        ANIMATION_DURATION: 3000    // مدة الأنيميشن بالميلي ثانية
    },

    // ======================================================================
    // الأحداث العشوائية (Random Encounters)
    // ======================================================================
    EVENTS: {
        // الجولات التي تحدث فيها الأحداث
        // الجولات الكلية: مستوى1 (1-5), مستوى2 (6-10), مستوى3 (11-15)
        TRIGGER_ROUNDS: [3, 5, 7, 9, 12, 14],

        // إعدادات التأثيرات
        HP_LOSS_AMOUNT: 25,         // كمية القوت المفقودة
        HP_GAIN_AMOUNT: 30,         // كمية القوت المكتسبة
        EVENT_DISPLAY_DURATION: 3500 // مدة عرض الحدث على الشاشة
    },

    // ======================================================================
    // القدرات - التكاليف (Power Costs)
    // ======================================================================
    POWER_COSTS: {
        SWORD_SINGLE: 30,           // سيف الفصل - حذف إجابة
        SWORD_DOUBLE: 60,           // سيف الحق المزدوج - حذف إجابتين
        SANDGLASS: 15,              // رمل الساعة - زيادة الوقت
        SANDSTORM: 35,              // عاصفة الصحراء - إنقاص وقت الخصم
        CHAINS: 50,                 // قيد الأسير - اختيار موضوع الخصم
        FORBIDDEN_SEAL: 25,         // حرمة الديار - حظر موضوع للخصم
        KNIGHT_SHIELD: 40,          // درع الفارس - إلغاء هجمة
        SULTAN_SEAL: 35,            // ختم السلطان - منع السرقة
        EAGLE_EYE: 20,              // عين النسر - كشف الصعوبة
        FORTRESS: 55                // الحصن المنيع - درع تلقائي
    },

    // ======================================================================
    // الإنجازات (Achievements) - الشروط
    // ======================================================================
    ACHIEVEMENTS: {
        DESERT_KING_STREAK: 10,         // ملك الصحراء: 10 إجابات متتالية
        WISE_TRADER_PURCHASES: 5,       // التاجر الحكيم: شراء 5 قدرات
        THIEF_STEALS: 3,                // السارق الماهر: 3 سرقات ناجحة
        WARRIOR_POWERS_USED: 5,         // المحارب: استخدام 5 قدرات
        SURVIVOR_NO_HP_LOSS: true       // الناجي: لا خسارة قوت
    },

    // ======================================================================
    // إعدادات الواجهة (UI)
    // ======================================================================
    UI: {
        SCREEN_TRANSITION_DURATION: 600,   // مدة انتقال الشاشات (ms)
        NOTIFICATION_DURATION: 4000,       // مدة ظهور الإشعار
        STORY_TEXT_SPEED: 40,              // سرعة ظهور نص القصة (ms/حرف)
        ANSWER_REVEAL_DELAY: 1500,         // تأخير إظهار الإجابة الصحيحة
        LEVEL_INTRO_DURATION: 2500,        // مدة عرض اسم المستوى

        // ألوان اللاعبين
        PLAYER_1_COLOR: '#E8B84A',         // ذهبي
        PLAYER_2_COLOR: '#B84A39',         // أحمر طوبي

        // إحداثيات شبكة الـ Hexagons (7 سداسيات بشكل قرص عسل)
        HEXAGON_SIZE: 180,                 // حجم كل hexagon
        HEXAGON_GAP: 10                    // المسافة بين السداسيات
    },

    // ======================================================================
    // إعدادات الصوت (Audio)
    // ======================================================================
    AUDIO: {
        MUSIC_VOLUME: 0.4,          // مستوى الموسيقى (0-1)
        SFX_VOLUME: 0.7,            // مستوى المؤثرات (0-1)
        MUSIC_FADE_DURATION: 1000,  // مدة التلاشي بين الموسيقيات
        ENABLED_BY_DEFAULT: true
    },

    // ======================================================================
    // مفاتيح التخزين المحلي (LocalStorage Keys)
    // ======================================================================
    STORAGE_KEYS: {
        SETTINGS: 'sj_settings',
        LAST_GAME: 'sj_last_game'
    },

    // ======================================================================
    // رسائل النظام (System Messages)
    // ======================================================================
    MESSAGES: {
        EMPTY_PLAYER_NAME: 'يرجى إدخال اسم الفارس',
        SAME_PLAYER_NAMES: 'يجب أن يختلف اسما الفارسين',
        NAME_TOO_SHORT: 'يجب أن يكون الاسم حرفين على الأقل',

        BET_ALREADY_USED: 'لقد استخدمت الرهان الأعمى في هذا المستوى',
        NOT_ENOUGH_HP: 'ليس لديك ما يكفي من القوت',
        POWER_ALREADY_OWNED: 'تملك هذه القدرة بالفعل',
        TOPIC_ALREADY_USED: 'تم اختيار هذا الموضوع من قبل',
        TOPIC_LOCKED: 'هذا الموضوع محظور',

        STREAK_BROKEN: 'انقطعت السلسلة!',
        STEAL_AVAILABLE: 'فرصة السرقة!',
        STEAL_SUCCESS: 'سرقة ناجحة!',
        TIME_UP: 'انتهى الوقت!',

        LEVEL_COMPLETE: 'أحسنت! أتممت المستوى',
        PERFECT_LEVEL: 'رائع! مستوى مثالي!',
        GAME_OVER: 'انتهت المباراة'
    },

    // ======================================================================
    // خيارات التطوير (Developer Options)
    // ======================================================================
    DEV: {
        DEBUG_MODE: false,              // تفعيل وضع التصحيح
        SKIP_INTRO: false,              // تخطي شاشة البداية
        SKIP_STORY: false,              // تخطي القصة
        SHOW_CORRECT_ANSWER: false,     // إظهار الإجابة الصحيحة (للاختبار)
        FAST_TIMER: false,              // مؤقت سريع للاختبار
        UNLIMITED_HP: false,            // قوت غير محدود (للاختبار)
        LOG_EVENTS: true                // تسجيل الأحداث في الـ console
    }

};

// ==========================================================================
// تجميد الكائن لمنع التعديل العرضي أثناء التشغيل
// ==========================================================================
Object.freeze(CONFIG);
Object.freeze(CONFIG.GAME);
Object.freeze(CONFIG.PLAYER);
Object.freeze(CONFIG.TIMER);
Object.freeze(CONFIG.SCORING);
Object.freeze(CONFIG.LOOT_BOX);
Object.freeze(CONFIG.EVENTS);
Object.freeze(CONFIG.POWER_COSTS);
Object.freeze(CONFIG.ACHIEVEMENTS);
Object.freeze(CONFIG.UI);
Object.freeze(CONFIG.AUDIO);
Object.freeze(CONFIG.STORAGE_KEYS);
Object.freeze(CONFIG.MESSAGES);
Object.freeze(CONFIG.DEV);
Object.freeze(CONFIG.EXPLANATION);
CONFIG.LEVELS.forEach(level => Object.freeze(level));
CONFIG.TOPICS.forEach(topic => Object.freeze(topic));

// ==========================================================================
// رسالة تأكيد تحميل الملف (في وضع التطوير)
// ==========================================================================
if (CONFIG.DEV.LOG_EVENTS) {
    console.log(`%c🦁 ${CONFIG.GAME.NAME} v${CONFIG.GAME.VERSION} - Config Loaded`,
        'color: #E8B84A; font-weight: bold; font-size: 14px;');
}
