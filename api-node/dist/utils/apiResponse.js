export function sendSuccess(res, data, status = 200, extraMeta) {
    const req = res.req;
    const meta = {
        requestId: req?.requestId ?? "req_unknown",
        timestamp: new Date().toISOString(),
        ...(req?.clientPlatform ? { platform: req.clientPlatform } : {}),
        ...extraMeta,
    };
    return res.status(status).json({
        success: true,
        data,
        meta,
    });
}
export function sendError(res, status, code, message, details) {
    const req = res.req;
    return res.status(status).json({
        success: false,
        error: {
            code,
            message,
            ...(details !== undefined ? { details } : {}),
        },
        meta: {
            requestId: req?.requestId ?? "req_unknown",
            timestamp: new Date().toISOString(),
            ...(req?.clientPlatform ? { platform: req.clientPlatform } : {}),
        },
    });
}
