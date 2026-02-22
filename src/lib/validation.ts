export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function requireString(
  value: unknown,
  field: string,
  options: { minLength?: number; maxLength?: number } = {}
): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new ValidationError(`${field} is required`);
  }
  const trimmed = value.trim();
  if (options.minLength !== undefined && trimmed.length < options.minLength) {
    throw new ValidationError(`${field} must be at least ${options.minLength} characters`);
  }
  if (options.maxLength !== undefined && trimmed.length > options.maxLength) {
    throw new ValidationError(`${field} must be at most ${options.maxLength} characters`);
  }
  return trimmed;
}

export function requireNumber(
  value: unknown,
  field: string,
  options: { min?: number; max?: number } = {}
): number {
  const num = typeof value === 'string' ? parseFloat(value) : Number(value);
  if (isNaN(num)) {
    throw new ValidationError(`${field} must be a valid number`);
  }
  if (options.min !== undefined && num < options.min) {
    throw new ValidationError(`${field} must be at least ${options.min}`);
  }
  if (options.max !== undefined && num > options.max) {
    throw new ValidationError(`${field} must be at most ${options.max}`);
  }
  return num;
}
