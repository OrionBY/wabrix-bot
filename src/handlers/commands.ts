import { Bot } from "@grammy/core";
import { prisma } from "../bot.js";

export function commands(bot: Bot) {
  bot.command("start", async (ctx) => {
    const userId = ctx.from?.id;
    if (!userId) return;

    await prisma.user.upsert({
      where: { telegramId: BigInt(userId) },
      update: {
        username: ctx.from.username,
        firstName: ctx.from.first_name,
        lastName: ctx.from.last_name,
        languageCode: ctx.from.language_code,
      },
      create: {
        telegramId: BigInt(userId),
        username: ctx.from.username,
        firstName: ctx.from.first_name,
        lastName: ctx.from.last_name,
        languageCode: ctx.from.language_code,
      },
    });

    const frontendUrl = process.env.FRONTEND_URL || "https://t.me/ORIONBY2025_bot";
    
    await ctx.reply(
      "🎯 *¡Bienvenido a Orion Utility Bot!*\n\n" +
      "Gestiona tus tareas, hábitos y gana Stars ⭐\n\n" +
      "📱 Toca el botón de abajo para abrir la app:",
      {
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[
            {
              text: "🚀 Abrir App",
              web_app: { url: frontendUrl }
            }
          ]]
        },
      }
    );
  });

  bot.command("help", async (ctx) => {
    await ctx.reply(
      "📚 *Comandos disponibles:*\n\n" +
      "/start - Iniciar el bot\n" +
      "/stats - Ver tus estadísticas\n" +
      "/premium - Información sobre Premium\n" +
      "/help - Mostrar esta ayuda\n\n" +
      "💡 O usa el botón de menú para abrir la app completa.",
      { parse_mode: "Markdown" }
    );
  });

  bot.command("stats", async (ctx) => {
    const userId = ctx.from?.id;
    if (!userId) return;

    const user = await prisma.user.findUnique({
      where: { telegramId: BigInt(userId) },
      include: {
        tasks: true,
        habits: true,
        achievements: true,
      },
    });

    if (!user) {
      await ctx.reply("❌ No te encuentro. Usa /start primero.");
      return;
    }

    const completedTasks = user.tasks.filter(t => t.completed).length;
    const activeHabits = user.habits.filter(h => h.streak > 0).length;

    await ctx.reply(
      \📊 *Tus Estadísticas:*\n\n\ +
      \⭐ Stars: \\n\ +
      \👑 Premium: \\n\ +
      \✅ Tareas completadas: \/\\n\ +
      \🔥 Hábitos activos: \\n\ +
      \🏆 Logros: \\,
      { parse_mode: "Markdown" }
    );
  });

  bot.command("premium", async (ctx) => {
    await ctx.reply(
      "👑 *Orion Premium*\n\n" +
      "Beneficios:\n" +
      "✨ Tareas ilimitadas\n" +
      "📈 Estadísticas avanzadas\n" +
      "🎨 Temas personalizados\n" +
      "⏰ Recordatorios inteligentes\n\n" +
      "💰 *500 Stars/mes*\n\n" +
      "Usa /buypremium para activar.",
      { parse_mode: "Markdown" }
    );
  });
}
