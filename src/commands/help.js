
/**
 * ANGELA HELP SYSTEM
 * Developer: ZIKO
 */

"use strict";

module.exports = {
    config: {
        name: "help",
        version: "1.0.0",
        author: "ZIKO",
        description: "ANGELA Commands List",
        category: "System"
    },

    onStart: async function ({ api, event }) {

        const message =
`╔════════════════════╗
       𝗔𝗡𝗚𝗘𝗟𝗔 𝗦𝗬𝗦𝗧𝗘𝗠
╚════════════════════╝

✦ GROUP COMMANDS
/nm [name] - تغيير اسم المجموعة

✦ ENTERTAINMENT
/love - نسبة الحب
/ship - نسبة التوافق
/kiss - قبلة افتراضية
/hug - عناق افتراضي
/joke - نكتة
/fact - معلومة
/8ball - سؤال عشوائي
/riddle - لغز
/answer - جواب اللغز
/truth - صراحة
/dare - تحدي
/roast - سخرية
/coin - رمي عملة

✦ SYSTEM
/uptime - مدة تشغيل البوت
/help - قائمة الأوامر

✦ ANGELA AUTO SYSTEM
/angel ziko [30 60 90] - تشغيل النظام
/angel off - إيقاف النظام

━━━━━━━━━━━━━━━━━━━━
Developer: ZIKO
BOT: ANGELA
STATUS: ONLINE
━━━━━━━━━━━━━━━━━━━━`;

        return api.sendMessage(
            message,
            event.threadID,
            event.messageID
        );
    }
};
