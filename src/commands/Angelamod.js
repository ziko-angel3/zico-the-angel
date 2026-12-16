
/**
 * ANGELA ENTERTAINMENT MOD
 * Version: 1.0
 * Developer: ZIKO
 */

"use strict";

const commands = {
    love: {
        run: (a) => {
            const percent = Math.floor(Math.random() * 101);
            return `❤ نسبة الحب بين ${a || "أنت وشريكك"} هي ${percent}%`;
        }
    },

    ship: {
        run: (a) => {
            const percent = Math.floor(Math.random() * 101);
            return `💞 نسبة التوافق بين ${a || "الشخصين"} هي ${percent}%`;
        }
    },

    kiss: {
        run: (a) => `💋 أرسل ${a || "لك"} قبلة افتراضية.`
    },

    hug: {
        run: (a) => `🤗 أرسل ${a || "لك"} عناقاً افتراضياً.`
    },

    joke: {
        run: () => pick([
            "لماذا الكمبيوتر لا يحب البرد؟ لأنه يخاف من تجمد النظام 😂",
            "واحد ذهب إلى الطبيب وقال له: أنسى كثيراً، فقال الطبيب: منذ متى؟ قال: منذ متى ماذا؟ 😂",
            "لماذا الكتاب حزين؟ لأن لديه مشاكل كثيرة بين السطور."
        ])
    },

    fact: {
        run: () => pick([
            "الأخطبوط لديه ثلاثة قلوب.",
            "العسل الطبيعي يمكن أن يبقى صالحاً لفترات طويلة جداً.",
            "الشمس نجم وليست كوكباً.",
            "القمر يبتعد تدريجياً عن الأرض."
        ])
    },

    "8ball": {
        run: () => pick([
            "نعم بالتأكيد.",
            "لا أعتقد ذلك.",
            "ربما!",
            "الوقت سيكشف الحقيقة.",
            "الإجابة غير واضحة حالياً.",
            "بالتأكيد!"
        ])
    },

    riddle: {
        run: () => {
            const riddles = [
                ["ما الشيء الذي يمشي بلا أرجل؟", "الوقت"],
                ["ما الشيء الذي كلما أخذت منه كبر؟", "الحفرة"],
                ["له أسنان ولا يعض، ما هو؟", "المشط"],
                ["ما الشيء الذي يكتب ولا يقرأ؟", "القلم"]
            ];
            const r = pick(riddles);
            return `🧩 لغز ANGELA:\n${r[0]}\n\nاستخدم /answer لمعرفة الإجابة.`;
        }
    },

    truth: {
        run: () => pick([
            "ما أكثر موقف محرج تعرضت له؟",
            "ما أكبر حلم تريد تحقيقه؟",
            "هل سبق أن كذبت لتخرج من موقف محرج؟",
            "ما أكثر صفة تحبها في نفسك؟",
            "من أكثر شخص تثق به؟"
        ])
    },

    dare: {
        run: () => pick([
            "اكتب جملة مضحكة في المجموعة.",
            "صف شخصيتك بثلاث كلمات.",
            "قل نكتة للجميع.",
            "اكتب اسم أنمي تحبه.",
            "تحدث بالفصحى لمدة خمس دقائق."
        ])
    },

    roast: {
        run: (a) => `${a || "أنت"}، حتى الظل أحياناً يبتعد عنك من شدة الكسل 😂`
    },

    coin: {
        run: () => Math.random() < 0.5 ? "🪙 الصورة" : "🪙 الكتابة"
    }
};

let lastRiddle = null;

function pick(array) {
    return array[Math.floor(Math.random() * array.length)];
}

module.exports = {
    config: {
        name: "Angelamod",
        version: "1.0.0",
        author: "ZIKO",
        description: "ANGELA Entertainment System",
        category: "Entertainment"
    },

    onStart: async function ({ api, event, args }) {
        const input = args || [];
        const command = (input[0] || "").toLowerCase();

        if (command === "help") {
            return api.sendMessage(
                "✦ ANGELA ENTERTAINMENT ✦\n\n" +
                Object.keys(commands).map(c => "/" + c).join("\n") +
                "\n/answer - إجابة اللغز\n\nDeveloper: ZIKO",
                event.threadID,
                event.messageID
            );
        }

        if (command === "answer") {
            return api.sendMessage(
                lastRiddle || "لا يوجد لغز حالي.",
                event.threadID,
                event.messageID
            );
        }

        const selected = commands[command];

        if (!selected) {
            return api.sendMessage(
                "الأمر غير موجود. استخدم /help",
                event.threadID,
                event.messageID
            );
        }

        const target = input.slice(1).join(" ");

        const result = selected.run(target);

        if (command === "riddle") {
            const riddles = [
                ["ما الشيء الذي يمشي بلا أرجل؟", "الوقت"],
                ["ما الشيء الذي كلما أخذت منه كبر؟", "الحفرة"],
                ["له أسنان ولا يعض، ما هو؟", "المشط"],
                ["ما الشيء الذي يكتب ولا يقرأ؟", "القلم"]
            ];
            lastRiddle = riddles.find(r => result.includes(r[0]))?.[1] || null;
        }

        return api.sendMessage(
            `✦ ANGELA ✦\n\n${result}\n\nDeveloper: ZIKO`,
            event.threadID,
            event.messageID
        );
    }
};
