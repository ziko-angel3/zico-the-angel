
/**
 * ANGELA UPTIME SYSTEM
 * Developer: ZIKO
 */

"use strict";

const startTime = Date.now();

function formatTime(ms) {
    const seconds = Math.floor(ms / 1000) % 60;
    const minutes = Math.floor(ms / 60000) % 60;
    const hours = Math.floor(ms / 3600000) % 24;
    const days = Math.floor(ms / 86400000);

    return `${days} يوم | ${hours} ساعة | ${minutes} دقيقة | ${seconds} ثانية`;
}

module.exports = {
    config: {
        name: "uptime",
        version: "1.0.0",
        author: "ZIKO",
        description: "ANGELA Bot Uptime",
        category: "System"
    },

    onStart: async function ({ api, event }) {
        const uptime = Date.now() - startTime;

        const message =
            "✦ 𝗔𝗡𝗚𝗘𝗟𝗔 𝗦𝗬𝗦𝗧𝗘𝗠 ✦\n\n" +
            "Status: ONLINE\n" +
            "Developer: ZIKO\n" +
            "Running Time: " + formatTime(uptime) + "\n" +
            "Started At: " + new Date(startTime).toLocaleString("en-GB") + "\n\n" +
            "ANGELA IS ACTIVE.";

        return api.sendMessage(
            message,
            event.threadID,
            event.messageID
        );
    }
};
