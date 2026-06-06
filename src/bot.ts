import { Bot, Context, session } from "@grammy/core";
import { BotError } from "@grammy/core/error";
import { commands } from "./handlers/commands.js";
import { miniApp } from "./handlers/miniapp.js";
import { payments } from "./handlers/payments.js";
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

const botToken = process.env.BOT_TOKEN;
if (!botToken) {
  throw new Error("BOT_TOKEN no está definido en .env");
}

const bot = new Bot(botToken);

bot.use(session({ initial: () => ({}) }));

bot.use(commands);
bot.use(miniApp);
bot.use(payments);

bot.catch((err) => {
  const ctx = err.ctx;
  console.error(\Error al manejar actualización \:\);
  console.error(err.error);
});

async function main() {
  await prisma.\();
  console.log("✅ Conectado a PostgreSQL");
  
  bot.start({
    allowed_updates: bot.allowedUpdates,
    onStart: (botInfo) => {
      console.log(\🤖 Bot iniciado: @\\);
      console.log(\ID: \\);
    },
  });
}

main().catch(console.error);

export default bot;
