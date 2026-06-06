import { Bot } from "@grammy/core";
import { prisma } from "../bot.js";

export function payments(bot: Bot) {
  bot.command("buystars", async (ctx) => {
    await ctx.reply(
      "⭐ *Comprar Stars*\n\n" +
      "Selecciona la cantidad:\n\n" +
      "100 Stars - $0.99\n" +
      "500 Stars - $3.99\n" +
      "1000 Stars - $6.99",
      {
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [
            [{ text: "⭐ 100 Stars", callback_data: "buy_100" }],
            [{ text: "⭐ 500 Stars", callback_data: "buy_500" }],
            [{ text: "⭐ 1000 Stars", callback_data: "buy_1000" }],
          ],
        },
      }
    );
  });

  bot.on("callback_query:data", async (ctx) => {
    const data = ctx.callbackQuery.data;
    if (!data?.startsWith("buy_")) return;

    const amount = parseInt(data.split("_")[1]);
    const userId = ctx.from?.id;
    
    if (!userId) {
      await ctx.answerCallbackQuery({ text: "Error de usuario" });
      return;
    }

    await prisma.user.update({
      where: { telegramId: BigInt(userId) },
      data: { starsBalance: { increment: amount } },
    });

    await prisma.transaction.create({
      data: {
        userId: BigInt(userId),
        type: "EARN_TASK",
        amount: amount,
        description: \Compra de \ Stars\,
      },
    });

    await ctx.answerCallbackQuery({ text: \✅ ¡Recibiste \ Stars!\ });
    await ctx.editMessageText(\✅ ¡Compra exitosa! Recibiste \ Stars.\);
  });

  bot.command("buypremium", async (ctx) => {
    const userId = ctx.from?.id;
    if (!userId) return;

    const user = await prisma.user.findUnique({
      where: { telegramId: BigInt(userId) },
    });

    if (!user) {
      await ctx.reply("❌ Usa /start primero");
      return;
    }

    if (user.starsBalance < 500) {
      await ctx.reply(
        \❌ Necesitas 500 Stars para Premium.\n\ +
        \Tienes: \ Stars\n\n\ +
        "Usa /buystars para comprar más."
      );
      return;
    }

    await prisma.user.update({
      where: { telegramId: BigInt(userId) },
      data: {
        starsBalance: { decrement: 500 },
        isPremium: true,
      },
    });

    await prisma.transaction.create({
      data: {
        userId: BigInt(userId),
        type: "SPEND_PREMIUM",
        amount: 500,
        description: "Suscripción Premium mensual",
      },
    });

    await ctx.reply("👑 ¡Ahora eres Premium! Disfruta de todas las features.");
  });
}
