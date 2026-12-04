import { TokenStorage } from "./TokenStorage";

export interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
  meta: {
    requestId: string;
    timestamp: string;
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
    };
  };
}

export interface ApiErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { language?: string } = {},
): Promise<ApiSuccessEnvelope<T>> {
  const token = TokenStorage.getAccessToken();
  const headers: Record<string, string> = {
    "X-Client-Platform": "web",
    "X-App-Version": "1.0.0",
    "Accept-Language": options.language ?? "en",
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const payload = (await response.json()) as ApiSuccessEnvelope<T> | ApiErrorEnvelope;
  if (!response.ok || !payload.success) {
    const errPayload = payload as ApiErrorEnvelope;
    throw new ApiClientError(
      errPayload?.error?.message ?? "Request failed",
      response.status,
      errPayload?.error?.code ?? "UNKNOWN_ERROR",
    );
  }

  return payload;
}
