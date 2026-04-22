export type ValidationResult = {
  ok: boolean
  message?: string
}

export function validateEmail(email: string): ValidationResult {
  const trimmed = email.trim()
  if (!trimmed) return { ok: false, message: "Email is required." }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { ok: false, message: "Enter a valid email address." }
  }
  return { ok: true }
}

export function validatePassword(password: string): ValidationResult {
  if (password.length < 6) {
    return { ok: false, message: "Password must be at least 6 characters." }
  }
  return { ok: true }
}

export function validatePhone(phone: string): ValidationResult {
  const trimmed = phone.trim()
  if (!trimmed) return { ok: true }
  if (!/^[+]?[\d\s()-]{8,16}$/.test(trimmed)) {
    return { ok: false, message: "Enter a valid phone number." }
  }
  return { ok: true }
}

export function validateUploadFile(file: File, allowedTypes: string[], maxBytes: number): ValidationResult {
  if (!allowedTypes.includes(file.type)) {
    return { ok: false, message: "Unsupported file type." }
  }
  if (file.size > maxBytes) {
    return { ok: false, message: "File is too large." }
  }
  return { ok: true }
}
