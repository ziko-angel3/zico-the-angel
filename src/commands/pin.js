
/**
 * ANGELA PINTEREST SYSTEM
 * Developer: ZIKO
 * Command: /pin 8
 */

"use strict";

const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

const TEMP_DIR = path.join(__dirname, "cache");

module.exports = async function ({ api, event, args }) {
    const { threadID, messageID, senderID } = event;

    try {
        const count = Number(args[0]);

        if (!Number.isInteger(count) || count < 1 || count > 10) {
            return api.sendMessage(
                "الاستخدام الصحيح:\n/pin 8\n\nالحد الأقصى 10 صور.",
                threadID,
                messageID
            );
        }

        const query = args.slice(1).join(" ").trim();

        if (!query) {
            return api.sendMessage(
                "أرسل وصف الصور التي تريد البحث عنها.\nمثال: /pin 8 anime",
                threadID,
                messageID
            );
        }

        await fs.ensureDir(TEMP_DIR);

        api.sendMessage(
            `ANGELA | PINTEREST\nجاري البحث عن ${count} صور...\nZIKO`,
            threadID,
            messageID
        );

        // Pinterest search requires a configured image-search provider.
        // Replace this endpoint with your own authorized search API.
        const response = await axios.get(
            "YOUR_PINTEREST_SEARCH_API",
            {
                params: {
                    query,
                    limit: count
                },
                timeout: 15000
            }
        );

        const images = response.data.images || [];

        if (!images.length) {
            return api.sendMessage(
                "لم يتم العثور على صور.",
                threadID
            );
        }

        const attachments = [];

        for (let i = 0; i < Math.min(count, images.length); i++) {
            const image = images[i];

            if (!image.url || !/^https:\/\//i.test(image.url)) {
                continue;
            }

            const filePath = path.join(
                TEMP_DIR,
                `pin_${Date.now()}_${i}.jpg`
            );

            const download = await axios.get(image.url, {
                responseType: "arraybuffer",
                timeout: 15000
            });

            await fs.writeFile(filePath, download.data);
            attachments.push(fs.createReadStream(filePath));
        }

        if (!attachments.length) {
            return api.sendMessage(
                "تعذر تحميل الصور.",
                threadID
            );
        }

        api.sendMessage(
            {
                body: `ANGELA | ZIKO\nتم العثور على ${attachments.length} صور لـ ${query}`,
                attachment: attachments
            },
            threadID,
            async () => {
                attachments.forEach(stream => stream.destroy());
            },
            messageID
        );

    } catch (error) {
        console.error("[ANGELA PIN ERROR]", error);

        api.sendMessage(
            "حدث خطأ أثناء البحث عن الصور.",
            threadID,
            messageID
        );
    }
};
