
/**
 * ANGELA GROUP NAME
 * Developer: ZIKO
 * Command: /nm
 */

"use strict";

module.exports = {
    config: {
        name: "nm",
        version: "1.0.0",
        author: "ZIKO",
        description: "Change group name",
        category: "Group"
    },

    onStart: async function ({ api, event, args }) {
        const { threadID, messageID } = event;

        const newName = args.join(" ").trim();

        if (!newName) {
            return api.sendMessage(
                "✦ ANGELA | ZIKO ✦\n\nالاستخدام:\n/nm الاسم الجديد",
                threadID,
                messageID
            );
        }

        try {
            await new Promise((resolve, reject) => {
                api.setTitle(newName, threadID, (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });

            return api.sendMessage(
                `✦ ANGELA ✦\n\nتم تغيير اسم المجموعة بنجاح.\n\nالاسم الجديد: ${newName}\n\nDeveloper: ZIKO`,
                threadID,
                messageID
            );

        } catch (error) {
            console.error("[ANGELA NM]", error);

            return api.sendMessage(
                "تعذر تغيير اسم المجموعة. تأكد من صلاحيات البوت.",
                threadID,
                messageID
            );
        }
    }
};
