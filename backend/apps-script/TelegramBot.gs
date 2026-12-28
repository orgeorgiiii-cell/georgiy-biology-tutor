/**
 * UPGEN Telegram bot — safe starter for Google Apps Script.
 *
 * Setup (performed by an adult account owner):
 * 1. Add Script Properties: TELEGRAM_BOT_TOKEN and ADMIN_TELEGRAM_IDS.
 *    ADMIN_TELEGRAM_IDS is a comma-separated list of numeric Telegram user IDs.
 * 2. Deploy this Apps Script project as a Web App (execute as owner; access: anyone).
 * 3. Run setTelegramWebhook() from the Apps Script editor.
 *
 * Never put the token in source code or GitHub. Do not collect student/guardian
 * personal data until an adult has completed the privacy and consent setup.
 */

const UPGEN_BOT = {
  apiBase: 'https://api.telegram.org/bot',
  propertyToken: 'TELEGRAM_BOT_TOKEN',
  propertyAdmins: 'ADMIN_TELEGRAM_IDS'
};

function doPost(e) {
  try {
    const update = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (update.message) handleUpgenMessage_(update.message);
    if (update.callback_query) handleUpgenCallback_(update.callback_query);
    return ContentService.createTextOutput('ok');
  } catch (err) {
    console.error('UPGEN webhook error: ' + err.message);
    return ContentService.createTextOutput('ok');
  }
}

function setTelegramWebhook() {
  const url = ScriptApp.getService().getUrl();
  if (!url) throw new Error('Сначала разверните Apps Script как Web App.');
  const result = telegramApi_('setWebhook', { url: url });
  Logger.log(JSON.stringify(result));
  return result;
}

function removeTelegramWebhook() {
  return telegramApi_('deleteWebhook', {});
}

function handleUpgenMessage_(message) {
  const chatId = message.chat && message.chat.id;
  const text = String(message.text || '').trim();
  if (!chatId) return;

  if (text === '/start') {
    sendUpgenRoleMenu_(chatId);
    return;
  }

  if (text === '/help') {
    sendUpgenText_(chatId, 'Выберите роль в меню /start. Если вы преподаватель, отправьте заявку через соответствующий раздел.');
    return;
  }

  sendUpgenText_(chatId, 'Чтобы открыть главное меню, отправьте /start.');
}

function sendUpgenRoleMenu_(chatId) {
  sendUpgenText_(chatId,
    'Добро пожаловать в UPGEN! Выберите, кто вы:',
    { inline_keyboard: [
      [{ text: '🎓 Ученик', callback_data: 'role:student' }],
      [{ text: '👨‍👩‍👧 Родитель', callback_data: 'role:parent' }],
      [{ text: '📚 Преподаватель', callback_data: 'role:teacher' }]
    ]}
  );
}

function handleUpgenCallback_(query) {
  const chatId = query.message && query.message.chat && query.message.chat.id;
  const data = String(query.data || '');
  if (!chatId) return;
  telegramApi_('answerCallbackQuery', { callback_query_id: query.id });

  if (data === 'role:student') {
    sendUpgenText_(chatId, 'Кабинет ученика будет доступен после подтверждённой привязки аккаунта. Пока не отправляйте сюда личные данные.');
  } else if (data === 'role:parent') {
    sendUpgenText_(chatId, 'Кабинет родителя будет доступен после подтверждения полномочий и безопасной привязки ребёнка. Пока не отправляйте сюда личные данные.');
  } else if (data === 'role:teacher') {
    sendUpgenText_(chatId, 'Анкета преподавателя будет подключена после настройки закрытого доступа директора. Не отправляйте сюда документы или персональные данные на этом этапе.');
  } else if (data.indexOf('admin:') === 0) {
    if (!isUpgenAdmin_(query.from && query.from.id)) {
      sendUpgenText_(chatId, 'Доступ закрыт.');
      return;
    }
    sendUpgenText_(chatId, 'Панель директора: следующий этап — подключение закрытых заявок и расписания.');
  }
}

function isUpgenAdmin_(telegramUserId) {
  const raw = PropertiesService.getScriptProperties().getProperty(UPGEN_BOT.propertyAdmins) || '';
  const ids = raw.split(',').map(function (v) { return v.trim(); }).filter(Boolean);
  return ids.indexOf(String(telegramUserId)) !== -1;
}

function sendUpgenText_(chatId, text, inlineKeyboard) {
  const payload = { chat_id: chatId, text: text };
  if (inlineKeyboard) payload.reply_markup = inlineKeyboard;
  return telegramApi_('sendMessage', payload);
}

function telegramApi_(method, payload) {
  const token = PropertiesService.getScriptProperties().getProperty(UPGEN_BOT.propertyToken);
  if (!token) throw new Error('Не задан Script Property TELEGRAM_BOT_TOKEN.');
  const response = UrlFetchApp.fetch(UPGEN_BOT.apiBase + token + '/' + method, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
  const result = JSON.parse(response.getContentText() || '{}');
  if (!result.ok) throw new Error('Telegram API error: ' + (result.description || 'unknown'));
  return result;
}
