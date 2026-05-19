export function isWithin30Min(iso: string, now = Date.now()): boolean {
  const diff = new Date(iso).getTime() - now;
  return diff >= 0 && diff <= 30 * 60 * 1000;
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
