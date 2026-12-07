export function normalizeRoleName(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, '-')
}
