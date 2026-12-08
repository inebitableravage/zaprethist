// Every message the Telegram bot sends, in one place, so the wording can be edited without touching the logic.
// Since 2026-12-08 the prices follow Tribute (the December promo); the site's Pricing.tsx still shows the old offer.
import type { InlineKeyboard } from './bot';

// The guide goes out as a PDF file: the site doesn't open from Russia, so no message links to it.
// Telegram's servers download the file from this address once and then reuse their own copy.
export const GUIDE_FILE_URL = process.env.GUIDE_FILE_URL || 'https://www.zaprethistory.ru/guide/Zapretnaya_Istoriya_gaid.pdf';
export const CONTACT_URL = 'https://t.me/inevitable_ravage';

// Opens the chat with the author with the first message already typed, so the person only has to press Send.
export function contactUrl(draft: string) {
    return `${CONTACT_URL}?text=${encodeURIComponent(draft)}`;
}
export const DRAFT_QUESTION = 'Привет! У меня вопрос по курсу «ИИ-режиссёр».';
export const CHANNEL_LINK = process.env.TELEGRAM_CHANNEL_URL || 'https://t.me/zaprethist';

// Checkout on Tribute (2026-12-08): the course subscriptions' Telegram links, which offer card, СБП and crypto (Walt)
// on one page. The prices themselves are set in Tribute; the ones below only have to match them.
export const PAY_URL_BASIC = 'https://t.me/tribute/app?startapp=s1fjC';
export const PAY_URL_PERSONAL = 'https://t.me/tribute/app?startapp=s1fjF';

export type TierKey = 'basic' | 'personal';

// The −50% promo runs until 15 December 23:59 МСК. After that the bot shows the full prices by itself;
// Tribute's prices are changed back by hand on 16 December.
const PROMO_END = Date.parse('2026-12-15T20:59:59Z');
export const promoOn = () => Date.now() <= PROMO_END;
export const PROMO_UNTIL = '15 декабря';
const PRICES: Record<TierKey, { full: string; promo: string }> = {
    basic: { full: '3 990 ₽', promo: '1 990 ₽' },
    personal: { full: '6 990 ₽', promo: '3 490 ₽' },
};
export const price = (k: TierKey) => (promoOn() ? PRICES[k].promo : PRICES[k].full);
// «1 990 ₽ (вместо 3 990 ₽)» during the promo, plain «3 990 ₽» after it
export const priceLine = (k: TierKey) => (promoOn() ? `${PRICES[k].promo} (вместо ${PRICES[k].full})` : PRICES[k].full);

// The user's own tier texts, word for word.
const BASIC_TEXT = 'Показываю, как я делаю каждый ролик, от раскадровки до публикации. Ты получаешь мои промпты для кадров и анимации, шаблоны карты стиля, а на вопросы отвечаю сам в чате учеников.';
const PERSONAL_TEXT = 'Всё из Базового, плюс я лично разбираю твои первые три ролика и даю обратную связь по сценарию, визуалу и монтажу. 30 дней отвечаю тебе вне очереди.';

export const WELCOME =
    'Привет! Бесплатный гайд уже ждёт тебя здесь.\n\n' +
    'Подпишись на мой Telegram-канал «Запретная История», а потом нажми «Проверить подписку». Сразу после этого пришлю файл сюда в чат.';

export const NOT_SUBSCRIBED =
    'Пока не вижу подписку. Подпишись на канал и нажми «Проверить подписку» ещё раз.';

export const GUIDE_SENT =
    'Готово, держи гайд! Внутри весь путь ролика по шагам и цифры моего канала.\n\n' +
    'Если хочешь посмотреть программу курса «ИИ-режиссёр», цены или частые вопросы, открой меню ниже.';

export const STOPPED = 'Хорошо, больше писать не буду.';

const STOP_LINE = '\n\nЕсли не хочешь получать сообщения, отправь /stop';

// Sent once at 18h to someone who pressed Start but never passed the subscription check:
// unlocks the PDF anyway ("Soft Gate") so those leads still enter the 3-step course follow-up sequence.
export const REMINDER =
    'Вижу, до подписки руки не дошли, поэтому присылаю гайд просто так, чтобы файл не потерялся. Внутри весь путь ролика по шагам и мои цифры.\n\n' +
    'Если захочешь следить за новыми роликами и разборами, канал открыт: ' + CHANNEL_LINK;

// The answer to anything typed into the bot that isn't a command. The message itself is forwarded to the owner.
export const TYPED_REPLY =
    'На вопросы отвечаю в личке: @inevitable_ravage. Нажми кнопку ниже, твоё сообщение уже будет в поле ввода.\n\n' +
    'Программа курса, тарифы и бесплатный гайд тоже ниже.';

export type FollowUp = { key: string; afterHours: number; readonly text: string; buttons?: InlineKeyboard['inline_keyboard'] };

// The follow-ups after the guide, in order. `afterHours` counts from the moment the guide was sent. The job
// runs once a day, so each threshold sits a few hours under the round number of days (18 h = "the next day").
export const FOLLOW_UPS: FollowUp[] = [
    {
        key: '1',
        afterHours: 18,
        text:
            'Успел посмотреть гайд?\n\n' +
            'Если ещё нет, начни со второго раздела, «Путь одного кадра»: там видно, как строчка сценария превращается в готовую сцену. Читается за пару минут.\n\n' +
            'Если появятся вопросы, пиши мне в личку: @inevitable_ravage. Отвечаю сам.' +
            STOP_LINE,
        buttons: [[{ text: '📚 Посмотреть курс и тарифы', callback_data: 'store:open_new' }]],
    },
    {
        key: '2',
        afterHours: 66,
        // a getter, so the promo line appears and disappears with the promo dates
        get text() {
            return (
                'Главный вопрос после гайда: как начать делать такие ролики самому.\n\n' +
                'На курсе «ИИ-режиссёр» я показываю весь свой процесс по шагам, от раскадровки до публикации, и отдаю свои промпты и шаблоны карты стиля. Всё в одном PDF, приходит сразу после оплаты.' +
                (promoOn() ? `\n\nДо ${PROMO_UNTIL} курс со скидкой 50%: Базовый ${price('basic')} вместо ${PRICES.basic.full}.` : '') +
                STOP_LINE
            );
        },
        buttons: [
            [{ text: '📚 Программа и тарифы', callback_data: 'store:open_new' }],
            [{ text: '💬 Написать мне', url: contactUrl(DRAFT_QUESTION) }],
        ],
    },
    {
        key: '3',
        afterHours: 162,
        get text() {
            return (
                'Это последнее сообщение от меня, больше беспокоить не буду.\n\n' +
                'В гайде я разобрал, как устроен ролик. На курсе «ИИ-режиссёр» показываю, как делаю каждый ролик от раскадровки до публикации, и даю свои промпты и шаблоны.\n\n' +
                `Тариф Базовый стоит ${priceLine('basic')}. В Личном за ${priceLine('personal')} я лично разбираю твои первые три ролика по сценарию, визуалу и монтажу и 30 дней отвечаю вне очереди.\n\n` +
                'Вопросы и оплата: @inevitable_ravage'
            );
        },
        buttons: [
            [{ text: '💳 Открыть программу и тарифы', callback_data: 'store:open_new' }],
            [{ text: '💬 Написать мне', url: contactUrl(DRAFT_QUESTION) }],
        ],
    },
];

// Interactive store screens (no "—", spoken Russian, matches site copy).
export const STORE_MAIN_TEXT =
    '<b>Курс «ИИ-режиссёр» · Запретная История</b>\n\n' +
    'Здесь можно спокойно изучить всё о курсе: программу по модулям, цифры канала и тарифы.\n\n' +
    'Выбирай раздел ниже:';

export const STORE_PROGRAM_INTRO =
    '<b>Программа курса «ИИ-режиссёр»</b>\n\n' +
    'Шесть модулей от сервисов до публикации. Пошаговые уроки со скриншотами, промптами и моими настройками в одном PDF на 61 страницу.\n\n' +
    'Нажми на любой модуль, чтобы посмотреть подробнее:';

export const STORE_MODULES = [
    {
        num: '00',
        short: '00 · Сервисы',
        title: 'Модуль 00. Сервисы',
        desc: 'Какие сервисы нужны для таких роликов и как их подключить: картинки, анимация, озвучка и монтаж.',
        result: 'Все сервисы подключены',
    },
    {
        num: '01',
        short: '01 · Стиль и кадры',
        title: 'Модуль 01. Стиль и кадры',
        desc: 'Ключевой модуль курса. Раскадровка сценария, настройка визуального стиля и сборка карты стиля, с которой герой остаётся одним и тем же человеком во всех кадрах.',
        result: 'Все кадры ролика в одном стиле',
    },
    {
        num: '02',
        short: '02 · Анимация',
        title: 'Модуль 02. Анимация',
        desc: 'Как оживить статичный кадр: промпт движения, длина клипа, расход кредитов. Что делать, если в кадре поплыло лицо или сервис отказал.',
        result: 'Клип на каждую сцену',
    },
    {
        num: '03',
        short: '03 · Озвучка',
        title: 'Модуль 03. Озвучка',
        desc: 'Голос рассказчика, который узнают с первых слов: как его собрать, мои настройки и как держать темп.',
        result: 'Готовая дорожка с голосом',
    },
    {
        num: '04',
        short: '04 · Монтаж и звук',
        title: 'Модуль 04. Монтаж, звук и субтитры',
        desc: 'Сборка видеоряда под голос в любом редакторе, живой звук, субтитры и плашка с местом и датой. Финальная проверка ролика перед выкладкой.',
        result: 'Собранный ролик',
    },
    {
        num: '05',
        short: '05 · Обложка и выкладка',
        title: 'Модуль 05. Обложка и публикация',
        desc: 'Обложка, на которую нажимают, тексты под роликом и сама публикация в Instagram, TikTok и Shorts.',
        result: 'Ролик опубликован',
    },
] as const;

export const STORE_RESULTS_TEXT =
    '<b>Цифры прошлого канала (с нуля, 11 роликов)</b>\n\n' +
    '• Больше <b>16 млн</b> просмотров за 11 роликов\n' +
    '• <b>65 000+</b> подписчиков с нуля\n' +
    '• <b>TikTok:</b> 10,5 млн просмотров (в среднем 953 тыс. на ролик; хиты: 3,3 млн, 2,9 млн, 1,1 млн)\n' +
    '• <b>Instagram:</b> 5,9 млн просмотров (в среднем 538 тыс. на ролик; хиты: 1,6 млн, 1,2 млн, 1,2 млн)';

export function pricingIntro() {
    return (
        '<b>Тарифы</b>\n\n' +
        (promoOn() ? `До ${PROMO_UNTIL} включительно скидка 50%.\n\n` : '') +
        `• <b>Базовый · ${price('basic')}</b>${promoOn() ? ` (вместо ${PRICES.basic.full})` : ''}\n` + BASIC_TEXT + '\n\n' +
        `• <b>Личный · ${price('personal')}</b>${promoOn() ? ` (вместо ${PRICES.personal.full})` : ''}\n` + PERSONAL_TEXT + '\n\n' +
        'Нажми на тариф, чтобы открыть подробности и оплату:'
    );
}

const PAY_LINE = '\n\nОплата картой, через СБП или криптой.';

// `draft` is the message already typed for the person when a tier's button opens the chat with the author.
export function storeTiers(): Record<TierKey, { name: string; price: string; text: string; payUrl: string; draft: string }> {
    return {
        basic: {
            name: 'Базовый',
            price: price('basic'),
            payUrl: PAY_URL_BASIC,
            draft: 'Привет! У меня вопрос по курсу «ИИ-режиссёр», тариф Базовый.',
            text:
                `<b>Курс «ИИ-режиссёр» · Базовый · ${priceLine('basic')}</b>\n` +
                '<i>Сделать самому</i>\n\n' +
                'Показываю, как я делаю каждый ролик, от раскадровки до публикации. PDF на 61 страницу приходит сразу после оплаты.\n\n' +
                'Что внутри:\n' +
                '• 6 модулей: сервисы, стиль и карта стиля, анимация, озвучка, монтаж и звук, обложка и публикация\n' +
                '• Мои промпты для раскадровки, кадров и анимации\n' +
                '• Шаблоны карты стиля и чек-листы\n' +
                '• Чат учеников, отвечаю сам\n' +
                '• 3 месяца обновлений' +
                PAY_LINE,
        },
        personal: {
            name: 'Личный',
            price: price('personal'),
            payUrl: PAY_URL_PERSONAL,
            draft: 'Привет! У меня вопрос по курсу «ИИ-режиссёр», тариф Личный.',
            text:
                `<b>Курс «ИИ-режиссёр» · Личный · ${priceLine('personal')}</b>\n` +
                '<i>Сделать со мной</i>\n\n' +
                'Всё из тарифа Базовый, плюс работа со мной напрямую:\n' +
                '• Лично разбираю твои первые три ролика\n' +
                '• Даю обратную связь по сценарию, визуалу и монтажу\n' +
                '• 30 дней отвечаю тебе в личке вне очереди' +
                PAY_LINE,
        },
    };
}

export const STORE_FAQ: { short: string; q: string; a: string }[] = [
    {
        short: '💻 Нужен ли ПК?',
        q: 'Нужен ли ПК?',
        a: 'Нет. Всё генерируется в облаке, поэтому можно делать ролики и с обычного ноутбука, и с телефона.',
    },
    {
        short: '⏱ Сколько времени на ролик?',
        q: 'Сколько времени до первого ролика?',
        a: 'Первый ролик можно собрать за один вечер, если идти по урокам по порядку. Дальше быстрее: у меня ролик занимает 1–2 часа.',
    },
    {
        short: '🔰 Без опыта получится?',
        q: 'У меня нет опыта в монтаже и нейросетях. Получится?',
        a: 'Да. Курс рассчитан на новичков: все уроки написаны простым языком, со скриншотами каждого шага и готовыми промптами. Если что-то непонятно, пиши в чат учеников, я отвечаю сам.',
    },
    {
        short: '🔄 Курс не устареет?',
        q: 'Нейросети быстро меняются. Курс не устареет?',
        a: 'В курс входят 3 месяца обновлений. Когда инструмент меняется, я переписываю урок и ставлю дату.',
    },
    {
        short: '📄 Отличие от гайда?',
        q: 'Чем курс отличается от бесплатного гайда?',
        a: 'В гайде я разбираю устройство ролика и частые ошибки новичков. На курсе даю саму практику: конкретные сервисы, рабочие промпты, мои настройки и приёмы.',
    },
];
