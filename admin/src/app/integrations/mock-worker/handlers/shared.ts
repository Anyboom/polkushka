/** HTTP-хелперы обработчиков: ответы и валидирующее чтение тела (valibot). */
import { HttpResponse } from "msw/http";
import type { JsonBodyType } from "msw";
import * as v from "valibot";

export type Json = Record<string, unknown>;

export const ok = (data: unknown, status = 200): Response =>
  HttpResponse.json(data as JsonBodyType, { status });
export const notFound = (error: string): Response => ok({ error }, 404);
export const badRequest = (error: string): Response => ok({ error }, 400);
export const unauthorized = (error: string): Response => ok({ error }, 401);
export const forbidden = (error: string): Response => ok({ error }, 403);
export const noContent = (): Response => new HttpResponse(null, { status: 204 });

/** Читаемое сообщение о нарушении схемы: «поле: текст» через «; » */
function issuesMessage(issues: v.InferIssue<v.GenericSchema>): string {
  const path = issues.path?.map((item) => String(item.key)).join(".") ?? "";
  return path ? `${path}: ${issues.message}` : issues.message;
}

interface BodyResult<T> {
  ok: true;
  data: T;
}

interface BodyError {
  ok: false;
  error: string;
}

/**
 * Читает JSON-тело запроса и валидирует схемой valibot. Битое/пустое тело
 * трактуется как {} (частичные схемы это допускают, обязательные поля — нет).
 */
export async function readBody<S extends v.GenericSchema>(
  request: Request,
  schema: S,
): Promise<BodyResult<v.InferOutput<S>> | BodyError> {
  let raw: unknown = {};
  try {
    const parsed: unknown = await request.json();
    if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) raw = parsed;
  } catch {
    // пустое или битое тело — валидируем пустой объект
  }
  const result = v.safeParse(schema, raw);
  if (result.success) return { ok: true, data: result.output };
  return { ok: false, error: result.issues.map(issuesMessage).join("; ") };
}
