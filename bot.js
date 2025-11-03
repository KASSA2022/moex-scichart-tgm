// bot.js — минимальный бот с кнопкой WebApp
import { Telegraf, Markup } from "telegraf";

// 1) Получи токен у @BotFather (/newbot)
const BOT_TOKEN = "6463175316:AAGu3zqQjMvXHNXbdzf6MJ9pKMp8GRDpBJw";

// 2) Укажи HTTPS URL твоего сайта (например с Render)
const WEBAPP_URL = "https://<appname>.onrender.com/"; // ← заменишь после публикации

const bot = new Telegraf(BOT_TOKEN);

bot.start(ctx => {
  return ctx.reply(
    "Открой мини-приложение со свечным графиком 📈",
    Markup.keyboard([ Markup.button.webApp("SBER Candles", WEBAPP_URL) ])
      .resize()
  );
});

bot.launch();
console.log("Bot started. Press Ctrl+C to stop.");
