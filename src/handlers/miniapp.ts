import { Bot } from "@grammy/core";

export function miniApp(bot: Bot) {
  bot.on("message:web_app_data", async (ctx) => {
    const data = ctx.message.web_app_data;
    if (!data) return;

    try {
      const parsed = JSON.parse(data.data);
      console.log("Datos de la mini app:", parsed);
      await ctx.reply("✅ Datos recibidos correctamente");
    } catch (error) {
      console.error("Error parseando datos:", error);
    }
  });
}
