import { ZodType } from "zod";
import { AppError } from "./AppError";

// Checks form data against a set of rules.
// If something is wrong, returns a friendly message for each field.
export function validate<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const field = String(issue.path[0] ?? "form");
      if (!errors[field]) errors[field] = issue.message;
    }
    throw new AppError(400, "Please fix the highlighted fields.", errors);
  }
  return result.data;
}
