const { Telegraf } = require('telegraf');

// Токен твоего бота
const bot = new Telegraf('8442962183:AAFQzVj2u8k76UbyQZmCOTEcaCVna37KmKo');

// Обработчик команды /start
bot.start((ctx) => {
  ctx.reply('🌟 Добро пожаловать в Energy Floww! 🌿\n\nНажми кнопку ниже, чтобы открыть приложение:', {
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: "💫 Открыть Energy Floww",
           web_app: {
  url: "https://energy-qd5yqvxhj-kobzeva4130-cmyks-projects.vercel.app"
}
          }
        ]
      ]
    }
  });
});

// Запуск бота
bot.launch();

console.log('✅ Бот запущен! Напиши ему в Telegram: /start');