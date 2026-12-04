import { resolve } from "node:path";
export const env = {
    port: Number(process.env.PORT ?? 4000),
    mongoUri: process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017/keystone_property",
    pythonApiUrl: process.env.PYTHON_API_URL ?? "http://127.0.0.1:8000",
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET ?? "keystone-dev-access-secret-2026",
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET ?? "keystone-dev-refresh-secret-2026",
    jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? "2h",
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? "30d",
    uploadDir: resolve(process.env.UPLOAD_DIR ?? "./uploads"),
    corsOrigins: process.env.CORS_ORIGINS ?? "*",
};
