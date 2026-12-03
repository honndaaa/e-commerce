import { getServerSession } from "next-auth";
import { extractApiErrorMessage } from "@/lib/api-errors";
import { authOptions } from "@/lib/auth";
import type { ApiErrorPayload } from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly payload?: ApiErrorPayload;

  constructor(message: string, status: number, payload?: ApiErrorPayload) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, "headers"> {
  headers?: Record<string, string>;
  auth?: boolean;
  token?: string;
}

function getApiBaseUrl(): string {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) {
    throw new ApiError("Server configuration error: API_URL is not set", 500);
  }
  return baseUrl.replace(/\/+$/, "");
}

export async function apiFetch<T>(
  endpoint: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const {
    auth = true,
    token: explicitToken,
    headers: customHeaders = {},
    cache,
    next,
    ...fetchInit
  } = options;

  const baseUrl = getApiBaseUrl();
  const normalizedPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}${normalizedPath}`;

  let token = explicitToken;
  if (auth && !token) {
    const session = await getServerSession(authOptions);
    token = session?.accessToken;
  }

  const headers: Record<string, string> = {
    ...customHeaders,
  };

  if (
    fetchInit.body !== undefined &&
    !(fetchInit.body instanceof FormData) &&
    !headers["Content-Type"]
  ) {
    headers["Content-Type"] = "application/json";
  }

  if (auth && token) {
    headers.token = token;
  }

  const resolvedCache =
    cache ?? (next ? undefined : auth && token ? "no-store" : undefined);

  const response = await fetch(url, {
    ...fetchInit,
    headers,
    ...(resolvedCache ? { cache: resolvedCache } : {}),
    ...(next ? { next } : {}),
  });

  const rawText = await response.text();
  let parsedBody: unknown = undefined;

  if (rawText) {
    try {
      parsedBody = JSON.parse(rawText) as unknown;
    } catch {
      parsedBody = undefined;
    }
  }

  if (!response.ok) {
    const payload =
      typeof parsedBody === "object" && parsedBody !== null
        ? (parsedBody as ApiErrorPayload)
        : undefined;
    const message = extractApiErrorMessage(
      payload,
      response.statusText || `Request failed with status ${response.status}`,
    );
    throw new ApiError(message, response.status, payload);
  }

  return parsedBody as T;
}
