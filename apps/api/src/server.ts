import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { app } from "./app.js";

await connectDatabase();

app.listen(env.API_PORT, () => {
  console.log(`API listening on http://localhost:${env.API_PORT}`);
});
