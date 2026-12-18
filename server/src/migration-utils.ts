export function isMigrationFile(filename: string): boolean {
  return /^\d+_.*\.sql$/.test(filename)
}
