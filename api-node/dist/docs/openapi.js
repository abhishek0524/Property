export const openApiSpec = {
    openapi: "3.1.0",
    info: {
        title: "Keystone Property Platform API",
        version: "1.0.0",
        description: "Unified REST API for Web, Admin Console, Native iOS (Swift Codable), and Native Android (Kotlin Retrofit). Backed by MongoDB, Node.js, and Python FastAPI analytics.",
    },
    servers: [{ url: "/api/v1", description: "Version 1 API Gateway" }],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
            },
        },
    },
    paths: {
        "/health": { get: { summary: "Check Node, MongoDB, and Python service health", responses: { "200": { description: "Health status" } } } },
        "/app/config": { get: { summary: "Mobile & web bootstrap config + Keystone design tokens", responses: { "200": { description: "Bootstrap config" } } } },
        "/auth/register": { post: { summary: "Register consumer, owner, agent, or builder", responses: { "201": { description: "User + JWT tokens" } } } },
        "/auth/login": { post: { summary: "Login and obtain Bearer JWT access & refresh tokens", responses: { "200": { description: "User + JWT tokens" } } } },
        "/auth/refresh": { post: { summary: "Refresh JWT access token", responses: { "200": { description: "New token pair" } } } },
        "/auth/me": { get: { summary: "Get authenticated profile", security: [{ bearerAuth: [] }], responses: { "200": { description: "User profile" } } } },
        "/properties": {
            get: { summary: "Search & filter approved properties (Buy, Rent, New Launch, Commercial, PG)", responses: { "200": { description: "Paginated listings" } } },
            post: { summary: "Post a new listing (automatically screened by Python service)", security: [{ bearerAuth: [] }], responses: { "201": { description: "Created listing + screening score" } } },
        },
        "/properties/{id}": {
            get: { summary: "Get full property dossier by ID or slug", responses: { "200": { description: "Property detail" } } },
            patch: { summary: "Update listing", security: [{ bearerAuth: [] }], responses: { "200": { description: "Updated listing" } } },
            delete: { summary: "Delete listing", security: [{ bearerAuth: [] }], responses: { "200": { description: "Deleted ID" } } },
        },
        "/favorites": { get: { summary: "List user saved homes", security: [{ bearerAuth: [] }], responses: { "200": { description: "Saved homes" } } } },
        "/favorites/{propertyId}/toggle": { post: { summary: "Toggle favorite property", security: [{ bearerAuth: [] }], responses: { "200": { description: "Updated favorite state" } } } },
        "/inquiries": {
            get: { summary: "List sent or received property inquiries", security: [{ bearerAuth: [] }], responses: { "200": { description: "Inquiries list" } } },
            post: { summary: "Submit inquiry / contact lister", responses: { "201": { description: "Created inquiry" } } },
        },
        "/tours": {
            get: { summary: "List scheduled property tours", security: [{ bearerAuth: [] }], responses: { "200": { description: "Tours list" } } },
            post: { summary: "Schedule in-person or video tour", responses: { "201": { description: "Created tour" } } },
        },
        "/insights/market-trends": { get: { summary: "Locality price/sqft & market trends from Python + MongoDB", responses: { "200": { description: "Trends report" } } } },
        "/valuation/estimate": { post: { summary: "Estimate property market value & rental yield via Python service", responses: { "200": { description: "Valuation estimate" } } } },
        "/tools/emi": { post: { summary: "Calculate mortgage EMI & stamp duty via Python service", responses: { "200": { description: "EMI breakdown" } } } },
        "/tools/area-convert": { post: { summary: "Convert property area units (sq ft, sq m, acre, marla, kanal, bigha)", responses: { "200": { description: "Converted values" } } } },
        "/devices/register": { post: { summary: "Register native iOS/Android push token", responses: { "201": { description: "Registered device" } } } },
        "/uploads/images": { post: { summary: "Upload property photos via multipart/form-data", security: [{ bearerAuth: [] }], responses: { "201": { description: "Uploaded URLs" } } } },
        "/admin/overview": { get: { summary: "Admin KPI summary + Python aggregations", security: [{ bearerAuth: [] }], responses: { "200": { description: "Overview KPIs" } } } },
        "/admin/properties/{id}/moderation": { patch: { summary: "Approve, flag, reject, verify, or feature a listing", security: [{ bearerAuth: [] }], responses: { "200": { description: "Moderated property" } } } },
    },
};
