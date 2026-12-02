import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = Number(process.env.PORT) || 4000;

async function startServer() {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log(`Nexus API running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start Nexus API:", error);
    process.exit(1);
  }
}

startServer();