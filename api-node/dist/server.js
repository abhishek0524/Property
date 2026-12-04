import mongoose from "mongoose";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
async function start() {
    await mongoose.connect(env.mongoUri);
    console.log(`[Keystone Node API] Connected to MongoDB at ${env.mongoUri}`);
    const app = createApp();
    app.listen(env.port, "127.0.0.1", () => {
        console.log(`[Keystone Node API] Listening on http://127.0.0.1:${env.port}`);
        console.log(`[Keystone Node API] OpenAPI Docs: http://127.0.0.1:${env.port}/api/v1/docs`);
    });
}
start().catch((err) => {
    console.error("[Keystone Node API] Failed to start:", err);
    process.exit(1);
});
