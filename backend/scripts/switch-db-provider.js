const fs = require("fs");
const path = require("path");

const schemaPath = path.join(__dirname, "../prisma/schema.prisma");

try {
  let schema = fs.readFileSync(schemaPath, "utf8");

  if (process.env.DATABASE_PROVIDER === "postgresql") {
    console.log("🔄 Switching Prisma provider to PostgreSQL...");
    schema = schema.replace('provider = "sqlite"', 'provider = "postgresql"');
    fs.writeFileSync(schemaPath, schema);
    console.log("✅ Prisma schema updated to use PostgreSQL.");
  } else {
    console.log(
      "ℹ️ DATABASE_PROVIDER is not postgresql. Keeping existing provider (likely sqlite).",
    );
  }
} catch (error) {
  console.error("❌ Error updating Prisma schema:", error);
  process.exit(1);
}
