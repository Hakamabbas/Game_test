/**
 * ==========================================================================
 * سباع الجزيرة - بيانات اللعبة
 * ==========================================================================
 * يحتوي هذا الملف على جميع البيانات الثابتة للعبة:
 *   - STORY: نصوص القصة (المقدمة، المستويات، النهاية)
 *   - POWERS: تعريف القدرات العشر (الأسلحة والتعويذات)
 *   - EVENTS: الأحداث العشوائية التسعة
 *   - ACHIEVEMENTS: الإنجازات الثمانية
 *   - RULES: نص قواعد اللعبة
 * ==========================================================================
 */

// ==========================================================================
// 1. نصوص القصة (Story)
// ==========================================================================
const STORY = {

    // مقدمة اللعبة - تُعرض قبل بدء المستوى الأول
    intro: {
        title: 'حكاية الفارسَين',
        text: `في زمنٍ بعيد، حين كانت الرياحُ تحكي أسرارها للبحّارة، أبحرَ فارسانِ شجاعانِ في سفينةٍ واحدة، تحملهما الأمواجُ نحو المجهول.

هاجت البحار، وتلاطمت الأمواج، فانكسرت سفينتُهما وتاها في خضمّ اليمّ الهائج. وبعد ليالٍ طوالٍ من الصراع مع الموج، لفظهما البحرُ على شاطئ جزيرةٍ غامضة، لا يعرفها أحدٌ من قبل...

جزيرةُ السباع.

هنا، حيث لا يبقى إلا الأقوى، وحيث يُكتبُ اسمُ البطلِ بماءٍ من ذهب، بدأت الحكاية...`
    },

    // قصة بداية كل مستوى
    levels: {
        beach: {
            title: 'شاطئ المرسى',
            text: `استفاق الفارسانِ على رمالٍ ذهبيةٍ ناعمة، تُداعبها أمواجٌ هادئة، وكأنّ البحر يعتذر عن قسوته بالأمس.

شاطئٌ ممتدٌّ تتناثر فيه أصدافُ اللؤلؤ وبقايا سفنٍ غابرة. هنا، على هذا المرسى، تبدأ أولى المحنِ...

فمن يُثبت جدارته، يستحقّ أن يمضي قُدُمًا. ومن يتعثّر، يبقى أسيرَ الرمال.

فاشحذا هممكما يا فتيان، فالطريقُ لا يزال طويلًا.`
        },

        forest: {
            title: 'غابة المتاهة',
            text: `بعد أن قهرا رمالَ الشاطئ، رفعَ الفارسانِ رؤوسهما نحو الأفق، فلاحت لهما غابةٌ كثيفةٌ تُخفي في أحضانها أسرارَ الجزيرة.

أشجارٌ عملاقةٌ تحجبُ ضوءَ الشمس، وهمساتٌ خفيّةٌ تتردّد بين الأغصان. دخلا الغابةَ بحثًا عن الماءِ والزادِ ومقوّماتِ الحياة، فوجدا أنّها متاهةٌ لا يخرج منها إلا من امتلك عقلًا راجحًا وقلبًا ثابتًا.

فحذارِ من ظلالها يا أبطال، فللغابةِ ألسنةٌ تحكي، وعيونٌ ترقُب...`
        },

        volcano: {
            title: 'بركان المجد',
            text: `خرجا من الغابةِ مُنهكَين، لكنّ شيئًا في الأفقِ البعيدِ كان يناديهما...

جبلٌ شامخٌ يلامسُ عنانَ السماء، تتصاعدُ من قمّتهِ أعمدةُ الدخانِ كأنّها تنادي أبطالَها. إنّه بركانُ المجد، حيث يُصهَرُ الضعفاءُ، ويُولَدُ الأبطال.

صعِدا في طريقٍ وعرٍ، تتساقطُ من حولهما الصخورُ المُشتعلة، وتهتزّ الأرضُ تحت أقدامهما.

هنا، عند فوّهةِ البركان، لن يعودَ إلا واحد... فإمّا أن يُكتَبَ اسمُكَ في سِجلّ الخالدين، وإمّا أن تبتلعَكَ النيران.

فهل أنتَ من سباعِ الجزيرة حقًّا؟`
        }
    },

    // نص النهاية (يظهر في شاشة النصر)
    endings: {
        victory: `وهكذا، وعلى قمّةِ البركان، رفعَ البطلُ سيفَهُ نحو السماء، فهدأت الرياح، وسكنَ البركان، وانشقّت الغيومُ عن شمسٍ ذهبية.

لقد وُلِدَ أسدُ الجزيرة... وستظلّ حكايتُهُ تُروى، جيلًا بعد جيل.`,

        tie: `أمرٌ عجيبٌ لم تشهدهُ الجزيرةُ من قبل! فارسانِ بقوّةٍ واحدة، وقلبَينِ لا يُقهران.

فاحتضنهما البركانُ كلَيهما، وكُتِبَ اسماهما معًا في سِجلّ السباع.

فليس كلُّ نزالٍ يحتاجُ إلى مهزوم...`,

        defeat: `وحين نفدَ الزادُ من جعبةِ الفارس، سقط منهكًا على صخور البركان، وابتلعتهُ النيران...

لكنّ الجزيرةَ لا تنسى من حاول. فاسمهُ سيبقى محفورًا على صخورها، شاهدًا على شجاعته.`
    },

    // رسائل انتقالية قصيرة
    transitions: {
        levelComplete: 'أحسنتما صنعًا! المستوى اكتمل...',
        perfectLevel: 'مستوى مثالي! أنتَ بطلٌ حقًّا!',
        streakAchieved: 'سلسلةٌ من الانتصارات!',
        streakBroken: 'انكسرت السلسلة... لا بأس، انهض وواصل!'
    }
};

// ==========================================================================
// 2. القدرات (Powers) - الأسلحة والتعويذات
// ==========================================================================
const POWERS = [
    {
        id: 'sword_single',
        name: 'سيف الفصل',
        nameEn: 'Blade of Division',
        category: 'weapon',              // weapon / spell / defense
        type: 'offensive',               // offensive / defensive / utility
        target: 'self',                  // self / opponent
        icon: 'assets/svg/powers/power_sword_single.svg',
        cost: CONFIG.POWER_COSTS.SWORD_SINGLE,
        description: 'يقطعُ أحدَ الخيارات الخاطئة من السؤال الحالي.',
        flavor: 'سيفٌ عربيٌّ حادّ، يفصلُ الحقَّ عن الباطل بضربةٍ واحدة.',
        effect: 'removeOneWrongOption',
        usageWindow: 'beforeAnswer',     // متى يمكن استخدامها
        reusable: true                    // هل يمكن شراؤها مرة أخرى بعد الاستخدام؟
    },
    {
        id: 'sword_double',
        name: 'سيف الحقّ المزدوج',
        nameEn: 'Twin Blades of Truth',
        category: 'weapon',
        type: 'offensive',
        target: 'self',
        icon: 'assets/svg/powers/power_sword_double.svg',
        cost: CONFIG.POWER_COSTS.SWORD_DOUBLE,
        description: 'يقطعُ خيارَين خاطئَين من السؤال الحالي.',
        flavor: 'سيفانِ متقاطعانِ، يُضيئانِ الطريقَ نحو الإجابة الصحيحة.',
        effect: 'removeTwoWrongOptions',
        usageWindow: 'beforeAnswer',
        reusable: true
    },
    {
        id: 'sandglass',
        name: 'رمل الساعة',
        nameEn: 'Sands of Time',
        category: 'spell',
        type: 'utility',
        target: 'self',
        icon: 'assets/svg/powers/power_sandglass.svg',
        cost: CONFIG.POWER_COSTS.SANDGLASS,
        description: `يُضيفُ ${CONFIG.TIMER.TIME_BONUS} ثانية إلى مؤقتك في السؤال الحالي.`,
        flavor: 'ساعةٌ رمليةٌ سحريّة، تُبطئ جريانَ الزمن لصاحبها.',
        effect: 'addTimeToSelf',
        effectValue: CONFIG.TIMER.TIME_BONUS,
        usageWindow: 'duringAnswer',
        reusable: true
    },
    {
        id: 'sandstorm',
        name: 'عاصفة الصحراء',
        nameEn: 'Desert Storm',
        category: 'spell',
        type: 'offensive',
        target: 'opponent',
        icon: 'assets/svg/powers/power_sandstorm.svg',
        cost: CONFIG.POWER_COSTS.SANDSTORM,
        description: `تُنقِصُ ${CONFIG.TIMER.TIME_REDUCTION} ثانية من مؤقت خصمك — فوريًا إن كان يجيب، أو في سؤاله القادم.`,
        flavor: 'عاصفةٌ رمليّةٌ تُعمي بصرَ العدوّ، وتسرقُ منه وقتَه الثمين.',
        effect: 'reduceTimeForOpponent',
        effectValue: CONFIG.TIMER.TIME_REDUCTION,
        usageWindow: 'beforeOpponentTurn',
        reusable: true
    },
    {
        id: 'chains',
        name: 'قيد الأسير',
        nameEn: 'Captive\'s Chains',
        category: 'weapon',
        type: 'offensive',
        target: 'opponent',
        icon: 'assets/svg/powers/power_chains.svg',
        cost: CONFIG.POWER_COSTS.CHAINS,
        description: 'أنتَ مَن يختارُ الموضوعَ لخصمك في جولته القادمة.',
        flavor: 'قيودٌ حديديّةٌ تُقيّدُ إرادةَ الخصم، فيجبُ عليه ما تختار.',
        effect: 'chooseTopicForOpponent',
        usageWindow: 'beforeOpponentTurn',
        reusable: true
    },
    {
        id: 'forbidden_seal',
        name: 'حرمة الديار',
        nameEn: 'Forbidden Seal',
        category: 'spell',
        type: 'offensive',
        target: 'opponent',
        icon: 'assets/svg/powers/power_seal.svg',
        cost: CONFIG.POWER_COSTS.FORBIDDEN_SEAL,
        description: 'تحظرُ موضوعًا على خصمك في جولته القادمة، فلا يستطيع اختياره.',
        flavor: 'ختمٌ عتيقٌ يُحرّمُ على الخصمِ سلوكَ طريقٍ بعينه.',
        effect: 'blockTopicForOpponent',
        usageWindow: 'beforeOpponentTurn',
        reusable: true
    },
    {
        id: 'knight_shield',
        name: 'درع الفارس',
        nameEn: 'Knight\'s Shield',
        category: 'defense',
        type: 'defensive',
        target: 'self',
        icon: 'assets/svg/powers/power_shield.svg',
        cost: CONFIG.POWER_COSTS.KNIGHT_SHIELD,
        description: 'يُلغي أثرَ آخر قدرةٍ هجوميّةٍ استخدمها خصمك ضدّك.',
        flavor: 'درعٌ مُزخرفٌ بنقوشٍ ذهبيّة، يصدّ ضرباتِ الخصومِ ويحميك.',
        effect: 'cancelOpponentAttack',
        usageWindow: 'reactive',
        reusable: true
    },
    {
        id: 'sultan_seal',
        name: 'ختم السلطان',
        nameEn: 'Sultan\'s Seal',
        category: 'defense',
        type: 'defensive',
        target: 'self',
        icon: 'assets/svg/powers/power_sultan_seal.svg',
        cost: CONFIG.POWER_COSTS.SULTAN_SEAL,
        description: 'يمنعُ خصمَكَ من سرقةِ سؤالك الحالي إن أخطأتَ فيه.',
        flavor: 'ختمٌ ملكيٌّ ذهبيّ، يحمي حقوقَ حامله من أعينِ السرّاق.',
        effect: 'preventSteal',
        usageWindow: 'duringAnswer',
        reusable: true
    },
];

// ==========================================================================
// 3. الأحداث العشوائية (Random Encounters)
// ==========================================================================
const EVENTS = [
    {
        id: 'ghosts',
        name: 'غزوة الأشباح',
        icon: 'assets/svg/events/event_ghosts.svg',
        description: `تهبُّ أشباحُ الجزيرةِ على الفارسَين فيفقدُ كلٌّ منهما ${CONFIG.EVENTS.HP_LOSS_AMOUNT} من قوته!`,
        flavor: 'همساتٌ باردةٌ تسري في العظام، وأرواحٌ تسرقُ الزادَ من جعبة الأبطال.',
        effect: 'bothLoseHp',
        effectValue: CONFIG.EVENTS.HP_LOSS_AMOUNT,
        severity: 'negative'
    },
    {
        id: 'treasure',
        name: 'كنز الجزيرة',
        icon: 'assets/svg/events/event_treasure.svg',
        description: `وجدَ الفارسانِ صندوقًا قديمًا، فحصلَ كلٌّ منهما على ${CONFIG.EVENTS.HP_GAIN_AMOUNT} من القوت!`,
        flavor: 'ضوءٌ ذهبيٌّ يتسلّلُ من بين الصخور، ينبئ بخيرٍ قادم.',
        effect: 'bothGainHp',
        effectValue: CONFIG.EVENTS.HP_GAIN_AMOUNT,
        severity: 'positive'
    },
    {
        id: 'fog',
        name: 'ضباب الصحراء',
        icon: 'assets/svg/events/event_fog.svg',
        description: 'ضبابٌ كثيفٌ يُغطّي الجزيرة، فيُقلَّصُ وقتُ الإجابةِ إلى النصف في هذه الجولة!',
        flavor: 'ضبابٌ يُضيعُ الطريق، فعلى الفارس أن يُسرعَ قبل أن يضلّ.',
        effect: 'halveTimer',
        effectValue: 0.5,
        severity: 'negative'
    },
    {
        id: 'jinn',
        name: 'همسة الجنّ',
        icon: 'assets/svg/events/event_jinn.svg',
        description: 'جنّيٌّ لطيفٌ يهمسُ في أذنِ الفارسَين، فيحذفُ إجابةً خاطئةً من سؤالَيهما!',
        flavor: 'دخانٌ أزرقُ يخرجُ من مصباحٍ قديم، ويقدّمُ عونًا غيرَ مُتوقَّع.',
        effect: 'removeOneWrongOptionForBoth',
        severity: 'positive'
    },
    {
        id: 'wolves',
        name: 'ليلة الذئاب',
        icon: 'assets/svg/events/event_wolves.svg',
        description: 'تحتَ ضوءِ القمر، تُصبحُ السرقةُ أكثرَ جرأة! نقاطُ السرقةِ تُضاعَف في هذه الجولة.',
        flavor: 'عُواءُ الذئابِ يُرعبُ الفرائس، ويُغري السرّاقَ بالمزيد.',
        effect: 'doubleStealReward',
        severity: 'neutral'
    },
    {
        id: 'eclipse',
        name: 'ظلّ الخسوف',
        icon: 'assets/svg/events/event_eclipse.svg',
        description: 'خسوفٌ غامضٌ يُلقي بظلّه، فتصبحُ نقاطُ السؤال نصفَ قيمتها في هذه الجولة!',
        flavor: 'السماءُ تحتجبُ، والنقاطُ تتضاءل تحت ظلّ القمر.',
        effect: 'halveQuestionPoints',
        effectValue: CONFIG.SCORING.HALF_POINTS_MULTIPLIER,
        severity: 'negative'
    },
    {
        id: 'southern_wind',
        name: 'نفحة الجنوب',
        icon: 'assets/svg/events/event_wind.svg',
        description: 'نسيمٌ عليلٌ يهبّ من الجنوب، فيمنحُ الفارسَين وقتًا إضافيًا في هذه الجولة!',
        flavor: 'ريحٌ مباركةٌ تحملُ روحَ الصحراء، وتهبُ المتعَبين نفسًا جديدًا.',
        effect: 'addTimeForBoth',
        effectValue: CONFIG.TIMER.TIME_BONUS,
        severity: 'positive'
    },
    {
        id: 'vortex',
        name: 'دوّامة القدر',
        icon: 'assets/svg/events/event_vortex.svg',
        description: 'دوّامةٌ سحريّةٌ تختارُ الموضوعَ نيابةً عن الفارسَين في هذه الجولة!',
        flavor: 'القدرُ يدورُ دورتَه، ولا خيارَ للفارس سوى قبولِ ما يأتي.',
        effect: 'randomTopicForBoth',
        severity: 'neutral'
    },
    {
        id: 'luck_blessing',
        name: 'بركة الحظّ',
        icon: 'assets/svg/events/event_luck.svg',
        description: 'بركةٌ ساطعةٌ تُنيرُ الجزيرة، فتتضاعفُ نقاطُ السؤال في هذه الجولة!',
        flavor: 'نجمةٌ ذهبيّةٌ تُرسلُ أشعّتها على الأبطال، فيضاعفُ اللهُ لهم أجرَهم.',
        effect: 'doubleQuestionPoints',
        effectValue: CONFIG.SCORING.DOUBLE_POINTS_MULTIPLIER,
        severity: 'positive'
    }
];

// ==========================================================================
// 4. الإنجازات (Achievements)
// ==========================================================================
const ACHIEVEMENTS = [
    {
        id: 'desert_king',
        name: 'ملك الصحراء',
        icon: 'assets/images/icons/ach_desert_king.png',
        description: `حقّق سلسلةً من ${CONFIG.ACHIEVEMENTS.DESERT_KING_STREAK} إجابات صحيحة متتالية.`,
        condition: 'streak',
        threshold: CONFIG.ACHIEVEMENTS.DESERT_KING_STREAK,
        rarity: 'legendary'
    },
    {
        id: 'wise_trader',
        name: 'التاجر الحكيم',
        icon: 'assets/images/icons/ach_wise_trader.png',
        description: `اشترِ ${CONFIG.ACHIEVEMENTS.WISE_TRADER_PURCHASES} قدرات من المتجر.`,
        condition: 'purchases',
        threshold: CONFIG.ACHIEVEMENTS.WISE_TRADER_PURCHASES,
        rarity: 'rare'
    },
    {
        id: 'lion_of_island',
        name: 'أسد الجزيرة',
        icon: 'assets/images/icons/ach_lion.png',
        description: 'أتمم مستوى كاملًا بإجابات صحيحة 100%.',
        condition: 'perfectLevel',
        threshold: 1,
        rarity: 'epic'
    },
    {
        id: 'skilled_thief',
        name: 'السارق الماهر',
        icon: 'assets/images/icons/ach_thief.png',
        description: `اسرق إجابة خصمك ${CONFIG.ACHIEVEMENTS.THIEF_STEALS} مرات.`,
        condition: 'steals',
        threshold: CONFIG.ACHIEVEMENTS.THIEF_STEALS,
        rarity: 'rare'
    },
    {
        id: 'brave_gambler',
        name: 'المقامر الشجاع',
        icon: 'assets/images/icons/ach_gambler.png',
        description: 'اربح رهانًا أعمى على سؤال صعب.',
        condition: 'betWin',
        threshold: 1,
        rarity: 'rare'
    },
    {
        id: 'survivor',
        name: 'الناجي',
        icon: 'assets/images/icons/ach_survivor.png',
        description: 'أنهِ اللعبة كاملةً دون أن تخسر قوتك تحت 50.',
        condition: 'minHp',
        threshold: 50,
        rarity: 'epic'
    },
    {
        id: 'warrior',
        name: 'المحارب',
        icon: 'assets/images/icons/ach_warrior.png',
        description: `استخدم ${CONFIG.ACHIEVEMENTS.WARRIOR_POWERS_USED} قدرات خلال المباراة.`,
        condition: 'powersUsed',
        threshold: CONFIG.ACHIEVEMENTS.WARRIOR_POWERS_USED,
        rarity: 'rare'
    },
    {
        id: 'absolute_champion',
        name: 'البطل المطلق',
        icon: 'assets/images/icons/ach_champion.png',
        description: 'اربح اللعبة وكُنْ أسدَ الجزيرة.',
        condition: 'winGame',
        threshold: 1,
        rarity: 'legendary'
    }
];

// ==========================================================================
// 5. قواعد اللعبة (Rules) - للعرض في المودال
// ==========================================================================
const RULES = {
    title: 'قواعد اللعبة',
    sections: [
        {
            heading: '🎯 الهدف',
            content: 'لعبة تنافسية بين فارسَين (لاعبَين) على نفس الشاشة. الفارس الذي يجمع أكبر قدر من الذهب في نهاية المستويات الثلاثة هو البطل المطلق.'
        },
        {
            heading: '🗺️ المستويات',
            content: 'ثلاثة مستويات بصعوبةٍ متصاعدة:\n• شاطئ المرسى (سهل) - 10 ذهب لكل سؤال\n• غابة المتاهة (متوسط) - 20 ذهب لكل سؤال\n• بركان المجد (صعب) - 35 ذهب لكل سؤال'
        },
        {
            heading: '🎲 الجولات',
            content: 'كل مستوى يحتوي على 5 جولات. في كل جولة يختار كل لاعب موضوعًا من بين 7 مواضيع ويجيب على سؤال فيه. المؤقت لكل سؤال هو دقيقة واحدة.'
        },
        {
            heading: '⚡ السرقة',
            content: 'إذا لم يعرف اللاعب صاحب السؤال الإجابة، يحصل الخصم على فرصة السرقة. الإجابة الصحيحة تمنحه نصف نقاط السؤال.'
        },
        {
            heading: '🎲 الرهان الأعمى',
            content: 'قبل اختيار الموضوع، يمكن تفعيل الرهان لمضاعفة النقاط عند الإجابة الصحيحة، أو خسارة مقدارها عند الخطأ. يمكن استخدامه مرة واحدة فقط في كل مستوى.'
        },
        {
            heading: '🔥 سلسلة الإجابات (الستريك)',
            content: '3 إجابات صحيحة متتالية = نقاط إضافية + قوت.\n5 إجابات متتالية = مكافأة أكبر.\n7 إجابات = لقب "أسد الجزيرة".'
        },
        {
            heading: '⚔️ القدرات',
            content: 'يمكن شراء الأسلحة والتعويذات باستخدام القوت. هناك 8 قدرات متنوعة: هجومية، دفاعية، وأخرى للدعم.'
        },
        {
            heading: '📦 صندوق المكافآت',
            content: 'في نهاية كل مستوى، يحصل كل فارس على صندوق يحتوي على قوت عشوائي وقدرتين عشوائيتين.'
        },
        {
            heading: '🎭 الأحداث العشوائية',
            content: 'في جولات عشوائية أثناء المباراة تحدث أحداث مفاجئة تُغيّر مجرى اللعب: خسارة قوت، مضاعفة نقاط، تقليل الوقت، وغيرها.'
        },
        {
            heading: '⚠️ تحذير',
            content: 'إذا نفد القوت من جعبة أحد الفارسَين، يخسر المباراة نهائيًا.'
        },
        {
            heading: '🔒 قاعدة مهمة',
            content: 'لا يمكن للاعب اختيار نفس الموضوع مرتين في المستوى الواحد. في نهاية كل مستوى، يكون كل لاعب قد اختار 5 مواضيع من أصل 7.'
        }
    ]
};

// ==========================================================================
// 6. دوال مساعدة للوصول إلى البيانات
// ==========================================================================

/**
 * الحصول على تعريف قدرة بواسطة ID
 * @param {string} powerId
 * @returns {Object|null}
 */
function getPowerById(powerId) {
    return POWERS.find(p => p.id === powerId) || null;
}

/**
 * الحصول على القدرات حسب نوعها
 * @param {string} type - offensive / defensive / utility
 * @returns {Array}
 */
function getPowersByType(type) {
    return POWERS.filter(p => p.type === type);
}

/**
 * الحصول على قدرة عشوائية (للصندوق)
 * @param {Array<string>} exclude - قدرات لاستبعادها
 * @returns {Object}
 */
function getRandomPower(exclude = []) {
    const available = POWERS.filter(p => !exclude.includes(p.id));
    if (available.length === 0) return POWERS[0];
    return available[Math.floor(Math.random() * available.length)];
}

/**
 * الحصول على حدث عشوائي
 * @param {Array} excludeIds - معرّفات الأحداث المستبعدة (لمنع التكرار)
 * @returns {Object|null}
 */
function getRandomEvent(excludeIds = []) {
    const available = EVENTS.filter(e => !excludeIds.includes(e.id));

    if (available.length === 0) return null;

    return available[Math.floor(Math.random() * available.length)];
}

/**
 * الحصول على قدرة عشوائية (للصندوق)
 * @param {Array} excludeIds - معرّفات القدرات المستبعدة
 * @returns {Object} القدرة المختارة
 */
function getRandomPower(excludeIds = []) {
    const available = POWERS.filter(p => !excludeIds.includes(p.id));

    if (available.length === 0) {
        // لو كل القدرات مستبعدة، نختار من الكل
        return POWERS[Math.floor(Math.random() * POWERS.length)];
    }

    return available[Math.floor(Math.random() * available.length)];
}

/**
 * الحصول على حدث بواسطة ID
 * @param {string} eventId
 * @returns {Object|null}
 */
function getEventById(eventId) {
    return EVENTS.find(e => e.id === eventId) || null;
}

/**
 * الحصول على إنجاز بواسطة ID
 * @param {string} achievementId
 * @returns {Object|null}
 */
function getAchievementById(achievementId) {
    return ACHIEVEMENTS.find(a => a.id === achievementId) || null;
}

/**
 * الحصول على قصة مستوى معيّن
 * @param {string} levelKey - beach / forest / volcano
 * @returns {Object}
 */
function getLevelStory(levelKey) {
    return STORY.levels[levelKey] || { title: '', text: '' };
}

// ==========================================================================
// تجميد البيانات لمنع التعديل العرضي
// ==========================================================================
Object.freeze(STORY);
Object.freeze(STORY.intro);
Object.freeze(STORY.levels);
Object.keys(STORY.levels).forEach(key => Object.freeze(STORY.levels[key]));
Object.freeze(STORY.endings);
Object.freeze(STORY.transitions);

Object.freeze(POWERS);
POWERS.forEach(p => Object.freeze(p));

Object.freeze(EVENTS);
EVENTS.forEach(e => Object.freeze(e));

Object.freeze(ACHIEVEMENTS);
ACHIEVEMENTS.forEach(a => Object.freeze(a));

Object.freeze(RULES);
RULES.sections.forEach(s => Object.freeze(s));

// ==========================================================================
// التحقق التلقائي من البيانات (في وضع التطوير)
// ==========================================================================
if (typeof CONFIG !== 'undefined' && CONFIG.DEV.LOG_EVENTS) {
    console.log(
        `%c📖 بيانات اللعبة جاهزة - ${POWERS.length} قدرة | ${EVENTS.length} حدث | ${ACHIEVEMENTS.length} إنجاز`,
        'color: #C89660; font-weight: bold; font-size: 13px;'
    );
}
