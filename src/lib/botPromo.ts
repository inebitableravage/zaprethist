// The December promo broadcast (−50% until 15 Dec). Sent by the owner from their own chat with the bot:
// /promo_test sends the message to the owner only and says how many leads would get it; /promo_send sends it to
// everyone who got the guide, hasn't pressed /stop and hasn't blocked the bot. The «Акция» column marks who got it,
// so running /promo_send again only reaches the rest (each run sends what fits in ~20 s).
// The caption is block 2 of business/course_and_selling/course/promo_posts.md, word for word.
import { COL, MARK, STATUS, isOwner, openSheet, tg, type InlineKeyboard } from '@/lib/bot';
import { DRAFT_QUESTION, PAY_URL_BASIC, PAY_URL_PERSONAL, contactUrl, promoOn } from '@/lib/botTexts';

const PROMO_COL = 'Акция';
const PROMO_MARK = 'дек-50';
const IMAGE_URL = 'https://www.zaprethistory.ru/promo/tg_post.jpg';
const BATCH = 5;
const TIME_BUDGET_MS = 20_000; // Telegram re-sends a webhook update that takes too long, so each run stays short

export const PROMO_CAPTION = `Привет! У тебя уже есть мой бесплатный гайд. До 15 декабря включительно отдаю полный курс «ИИ-режиссёр» со скидкой 50%.

Курс приходит сразу после оплаты: это PDF на 61 страницу со скриншотами, пошаговыми уроками и чек-листами плюс доступ в чат учеников.

<b>Базовый: 1 990 ₽</b> (вместо 3 990 ₽)
Показываю, как я делаю каждый ролик, от раскадровки до публикации. Ты получаешь мои промпты для кадров и анимации, шаблоны карты стиля, а на вопросы отвечаю сам в чате учеников.

<b>Личный: 3 490 ₽</b> (вместо 6 990 ₽)
Всё из Базового, плюс я лично разбираю твои первые три ролика и даю обратную связь по сценарию, визуалу и монтажу. 30 дней отвечаю тебе вне очереди.

Вопросы по курсу или оплате пиши мне в личку: @inevitable_ravage

Если не хочешь получать сообщения, отправь /stop`;

const PROMO_KEYBOARD: InlineKeyboard = {
    inline_keyboard: [
        [{ text: 'Базовый · 1 990 ₽', url: PAY_URL_BASIC }],
        [{ text: 'Личный · 3 490 ₽', url: PAY_URL_PERSONAL }],
        [{ text: '💬 Написать мне', url: contactUrl(DRAFT_QUESTION) }],
    ],
};

type SendResult = { ok: boolean; error_code?: number; description?: string; result?: { photo?: { file_id: string }[] } };

// `photo` is the image address the first time, then the file id Telegram returned, so the image is uploaded once.
async function sendPromo(chatId: number | string, photo: string) {
    const res = (await tg('sendPhoto', {
        chat_id: chatId,
        photo,
        caption: PROMO_CAPTION,
        parse_mode: 'HTML',
        reply_markup: PROMO_KEYBOARD,
    })) as SendResult;
    const sizes = res.result?.photo;
    return { res, fileId: sizes?.length ? sizes[sizes.length - 1].file_id : undefined };
}

async function loadAudience() {
    const sheet = await openSheet();
    if (!sheet) throw new Error('no sheet');
    await sheet.loadHeaderRow();
    if (!sheet.headerValues.includes(PROMO_COL)) {
        const headers = [...sheet.headerValues, PROMO_COL];
        if (headers.length > sheet.columnCount) {
            await sheet.resize({ rowCount: sheet.rowCount, columnCount: headers.length });
        }
        await sheet.setHeaderRow(headers);
    }
    await sheet.loadCells();
    const col: Record<string, number> = {};
    for (let c = 0; c < sheet.columnCount; c++) {
        const header = String(sheet.getCell(0, c).value ?? '').trim();
        if (header) col[header] = c;
    }
    const read = (r: number, h: string) => (col[h] === undefined ? '' : String(sheet.getCell(r, col[h]).value ?? '').trim());
    const due: { row: number; chatId: string }[] = [];
    const seen = new Set<string>();
    for (let r = 1; r < sheet.rowCount; r++) {
        const chatId = read(r, COL.chatId);
        if (!chatId || seen.has(chatId) || isOwner(chatId)) continue;
        seen.add(chatId);
        const mailing = read(r, COL.mailing);
        if (read(r, COL.status) !== STATUS.gotGuide || mailing === MARK.stop || mailing === MARK.blocked) continue;
        if (read(r, PROMO_COL)) continue; // already got it (or blocked the bot on an earlier run)
        due.push({ row: r, chatId });
    }
    return { sheet, col, due };
}

export async function promoTest(ownerChatId: number) {
    if (!promoOn()) return 'Акция закончилась, рассылка выключена.';
    const { res } = await sendPromo(ownerChatId, IMAGE_URL);
    if (!res.ok) return `Тест не отправился: ${res.description || 'ошибка'}`;
    const { due } = await loadAudience();
    return `Это тест, ушёл только тебе. Получат при /promo_send: ${due.length} чел. (получили гайд, без /stop и блока).`;
}

export async function promoSend() {
    if (!promoOn()) return 'Акция закончилась, рассылка выключена.';
    const started = Date.now();
    const { sheet, col, due } = await loadAudience();
    let photo = IMAGE_URL;
    let sent = 0, blocked = 0, failed = 0, left = 0;
    for (let i = 0; i < due.length; i += BATCH) {
        if (Date.now() - started > TIME_BUDGET_MS) { left = due.length - i; break; }
        const batch = due.slice(i, i + BATCH);
        // The first message uploads the image; the rest reuse its file id.
        const results = [];
        if (photo === IMAGE_URL) {
            const first = await sendPromo(batch[0].chatId, photo).catch(() => ({ res: { ok: false } as SendResult, fileId: undefined }));
            if (first.fileId) photo = first.fileId;
            results.push(first.res, ...(await Promise.all(batch.slice(1).map((d) => sendPromo(d.chatId, photo).then((x) => x.res).catch(() => ({ ok: false }) as SendResult)))));
        } else {
            results.push(...(await Promise.all(batch.map((d) => sendPromo(d.chatId, photo).then((x) => x.res).catch(() => ({ ok: false }) as SendResult)))));
        }
        results.forEach((res, k) => {
            const d = batch[k];
            if (res.ok) {
                sheet.getCell(d.row, col[PROMO_COL]).value = PROMO_MARK;
                sent++;
            } else if (res.error_code === 403 || (res.error_code === 400 && /chat not found/i.test(res.description || ''))) {
                sheet.getCell(d.row, col[COL.mailing]).value = MARK.blocked;
                sheet.getCell(d.row, col[PROMO_COL]).value = MARK.blocked;
                blocked++;
            } else {
                failed++; // network error or rate limit: the next /promo_send tries again
            }
        });
        await sheet.saveUpdatedCells();
        await new Promise((r) => setTimeout(r, 1000)); // stays well under Telegram's limits
    }
    console.log('Promo broadcast:', JSON.stringify({ due: due.length, sent, blocked, failed, left }));
    const more = left || failed ? ` Осталось ${left + failed}: отправь /promo_send ещё раз.` : ' Все получили.';
    return `Рассылка: отправлено ${sent}, заблокировали бота ${blocked}, ошибок ${failed}.${more}`;
}
