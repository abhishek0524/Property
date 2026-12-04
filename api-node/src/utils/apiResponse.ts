import type { Response, Request } from "express";

export interface ApiEnvelopeMeta {
  requestId: string;
  timestamp: string;
  platform?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
  };
  [key: string]: unknown;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  status = 200,
  extraMeta?: Partial<ApiEnvelopeMeta>,
): Response {
  const req = res.req as Request & { requestId?: string; clientPlatform?: string };
  const meta: ApiEnvelopeMeta = {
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

export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: unknown,
): Response {
  const req = res.req as Request & { requestId?: string; clientPlatform?: string };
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
