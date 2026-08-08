import { ZodError, ZodSchema } from "zod";

export function badRequest(message: string, details?: unknown) {
  return Response.json({ error: message, details }, { status: 400 });
}

export function notFound(message = "Not found") {
  return Response.json({ error: message }, { status: 404 });
}

export function conflict(message: string) {
  return Response.json({ error: message }, { status: 409 });
}

export async function parseBody<T>(
  request: Request,
  schema: ZodSchema<T>,
): Promise<{ data: T; error: null } | { data: null; error: Response }> {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return { data: null, error: badRequest("Invalid JSON body") };
  }
  try {
    return { data: schema.parse(json), error: null };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        data: null,
        error: badRequest("Validation failed", error.flatten()),
      };
    }
    throw error;
  }
}
