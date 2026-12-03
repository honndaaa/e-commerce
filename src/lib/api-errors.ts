import type { ApiErrorItem, ApiErrorPayload } from "@/types/api";

const GENERIC_ERROR_WORDS = new Set(["fail", "failed", "error"]);

function readErrorItemMessage(item: unknown): string | undefined {
  if (typeof item === "string") {
    const trimmed = item.trim();
    return trimmed || undefined;
  }
  if (typeof item === "object" && item !== null) {
    const record = item as ApiErrorItem & { message?: unknown };
    if (typeof record.msg === "string" && record.msg.trim()) {
      return record.msg.trim();
    }
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message.trim();
    }
  }
  return undefined;
}

function extractNestedErrorsMessage(errors: unknown): string | undefined {
  if (!errors) return undefined;

  if (typeof errors === "string") {
    const trimmed = errors.trim();
    return trimmed || undefined;
  }

  if (Array.isArray(errors)) {
    for (const item of errors) {
      const msg = readErrorItemMessage(item);
      if (msg) return msg;
    }
    return undefined;
  }

  if (typeof errors === "object") {
    const directMsg = readErrorItemMessage(errors);
    if (directMsg) return directMsg;

    for (const value of Object.values(errors as Record<string, unknown>)) {
      const msg = readErrorItemMessage(value);
      if (msg) return msg;
    }
  }

  return undefined;
}

export function extractApiErrorMessage(
  payload: ApiErrorPayload | undefined,
  fallback: string,
): string {
  if (!payload) return fallback;

  const nestedMsg = extractNestedErrorsMessage(payload.errors);
  if (nestedMsg) return nestedMsg;

  const message =
    typeof payload.message === "string" ? payload.message.trim() : "";
  if (message && !GENERIC_ERROR_WORDS.has(message.toLowerCase())) {
    return message;
  }

  const statusMsg =
    typeof payload.statusMsg === "string" ? payload.statusMsg.trim() : "";
  if (statusMsg && !GENERIC_ERROR_WORDS.has(statusMsg.toLowerCase())) {
    return statusMsg;
  }

  return fallback;
}
