
/**
 * ANGELA V1 — /angel
 * Developer: ZIKO
 * Messenger Bot
 */

"use strict";

const sessions = new Map();

const DEVELOPER_ID = "PUT_ZIKO_FACEBOOK_ID_HERE";
const INACTIVITY_LIMIT = 16 * 60 * 1000;
const MIN_INTERVAL = 30;

function stopSession(threadID) {
    const session = sessions.get(threadID);
    if (!session) return;

    clearTimeout(session.sendTimer);
    clearTimeout(session.inactivityTimer);
    sessions.delete(threadID);
}

function scheduleInactivity(api, threadID, botID) {
    const session = sessions.get(threadID);
    if (!session) return;

    clearTimeout(session.inactivityTimer);

    session.inactivityTimer = setTimeout(() => {
        const current = sessions.get(threadID);
        if (!current) return;

        api.sendMessage(
            "تم تطريشك بفارق 16 دقيقة من ر. بمك زيكو المرة القادمة لا تحددا زعيمك 🤣🤣🤣",
            threadID,
            () => {
                api.removeUserFromGroup(botID, threadID);
                stopSession(threadID);
            }
        );
    }, INACTIVITY_LIMIT);
}

function scheduleSend(api, threadID) {
    const session = sessions.get(threadID);
    if (!session) return;

    const seconds = session.intervals[
        Math.floor(Math.random() * session.intervals.length)
    ];

    session.sendTimer = setTimeout(() => {
        const current = sessions.get(threadID);
        if (!current) return;

        if (Date.now() - current.lastHumanMessage >= INACTIVITY_LIMIT) {
            return;
        }

        const message =
            current.text +
            "\n\n⏱️ الفاصل: " + seconds + " ثانية";

        api.sendMessage(
            message,
            threadID,
            (err) => {
                if (!sessions.has(threadID)) return;
                scheduleSend(api, threadID);
            },
            current.latestMessageID || undefined
        );

    }, seconds * 1000);
}

module.exports = function handleAngel(api, event, config) {
    const { threadID, senderID, body, messageID } = event;
    const botID = config.botID;

    if (!threadID || !senderID || !body) return false;

    let session = sessions.get(threadID);

    // Ignore bot messages
    if (senderID === botID) return false;

    // Update latest human message
    if (session && senderID !== DEVELOPER_ID) {
        session.latestMessageID = messageID;
        session.lastHumanMessage = Date.now();
        scheduleInactivity(api, threadID, botID);
    }

    // Stop command
    if (body.trim() === "/angel off") {
        if (senderID !== DEVELOPER_ID) return true;

        stopSession(threadID);
        api.sendMessage("ANGELA SYSTEM OFF | ZIKO", threadID);
        return true;
    }

    // Start command
    if (body.startsWith("/angel ")) {
        if (senderID !== DEVELOPER_ID) return true;

        const args = body.trim().split(/\s+/);

        if (args[1]?.toLowerCase() !== "ziko") {
            api.sendMessage("صيغة الأمر غير صحيحة.", threadID);
            return true;
        }

        const intervals = args.slice(2).map(Number);

        if (
            intervals.length === 0 ||
            intervals.some(n =>
                !Number.isInteger(n) ||
                n < MIN_INTERVAL ||
                n > 3600
            )
        ) {
            api.sendMessage(
                "حدد فواصل زمنية صحيحة ابتداءً من 30 ثانية.",
                threadID
            );
            return true;
        }

        stopSession(threadID);

        sessions.set(threadID, {
            intervals,
            text: null,
            waitingForText: true,
            latestMessageID: messageID,
            lastHumanMessage: Date.now(),
            sendTimer: null,
            inactivityTimer: null
        });

        api.sendMessage(
            "ANGELA | ZIKO\nأرسل الآن الرسالة التي تريد تشغيلها.",
            threadID
        );

        return true;
    }

    // Capture developer's message
    if (session && session.waitingForText) {
        if (senderID !== DEVELOPER_ID) return false;

        session.text = body;
        session.waitingForText = false;
        session.lastHumanMessage = Date.now();

        scheduleInactivity(api, threadID, botID);
        scheduleSend(api, threadID);

        api.sendMessage(
            "ANGELA SYSTEM ACTIVATED\nDeveloper: ZIKO",
            threadID
        );

        return true;
    }

    return false;
};
