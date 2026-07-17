import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const DEFAULT_CATEGORIES = [
  { name: "Saúde", color: "#ef4444", icon: "heart-pulse" },
  { name: "Lazer", color: "#8b5cf6", icon: "party-popper" },
  { name: "iFood", color: "#f97316", icon: "utensils" },
  { name: "Saídas", color: "#eab308", icon: "beer" },
  { name: "Mercado", color: "#22c55e", icon: "shopping-cart" },
  { name: "Transporte", color: "#3b82f6", icon: "car" },
  { name: "Moradia", color: "#06b6d4", icon: "home" },
  { name: "Outros", color: "#6b7280", icon: "more-horizontal" },
];

async function main() {
  for (const category of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
