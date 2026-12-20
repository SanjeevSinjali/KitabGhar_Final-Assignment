// An error that carries an HTTP status code (400, 401, 404...)
// and, for forms, a message for each field.
export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: Record<string, string>
  ) {
    super(message);
  }
}
