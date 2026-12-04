import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

describe("Keystone Node API Gateway (Contract & Mobile Readiness)", () => {
  const app = createApp();

  it("exposes OpenAPI 3.1 spec and mobile app bootstrap config", async () => {
    const openapiRes = await request(app).get("/api/v1/openapi.json");
    expect(openapiRes.status).toBe(200);
    expect(openapiRes.body.openapi).toBe("3.1.0");
    expect(openapiRes.body.paths["/properties"]).toBeDefined();

    const configRes = await request(app)
      .get("/api/v1/app/config")
      .set("X-Client-Platform", "ios")
      .set("X-App-Version", "1.0.0");

    expect(configRes.status).toBe(200);
    expect(configRes.body.success).toBe(true);
    expect(configRes.body.meta.platform).toBe("ios");
    expect(configRes.body.data.designTokens.lightPrimary).toBe("#00362A");
    expect(configRes.body.data.mobileCompatibility.android.packageId).toBe(
      "com.keystone.property",
    );
  });

  it("computes EMI and area conversion with unified response envelope", async () => {
    const emiRes = await request(app)
      .post("/api/v1/tools/emi")
      .set("X-Client-Platform", "android")
      .send({
        principal: 500000,
        annualInterestRate: 6.25,
        tenureYears: 30,
        propertyValue: 625000,
      });

    expect(emiRes.status).toBe(200);
    expect(emiRes.body.success).toBe(true);
    expect(emiRes.body.meta.platform).toBe("android");
    expect(emiRes.body.data.monthlyEmi).toBeGreaterThan(3000);

    const areaRes = await request(app)
      .post("/api/v1/tools/area-convert")
      .send({ value: 2140, fromUnit: "sqft" });

    expect(areaRes.status).toBe(200);
    expect(areaRes.body.data.conversions.sqm).toBeCloseTo(198.8125, 2);
  });

  it("enforces Bearer JWT authentication on protected endpoints", async () => {
    const adminRes = await request(app).get("/api/v1/admin/overview");
    expect(adminRes.status).toBe(401);
    expect(adminRes.body.success).toBe(false);
    expect(adminRes.body.error.code).toBe("UNAUTHORIZED");

    const favRes = await request(app).get("/api/v1/favorites");
    expect(favRes.status).toBe(401);
    expect(favRes.body.error.code).toBe("UNAUTHORIZED");
  });
});
