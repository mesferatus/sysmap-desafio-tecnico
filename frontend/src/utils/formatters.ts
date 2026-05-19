import type { Activity } from "@/api/types";

export function normalizeList<T>(payload: T[] | { data?: T[]; items?: T[]; results?: T[]; value?: T[] }) {
  if (Array.isArray(payload)) return payload;
  return payload.data ?? payload.items ?? payload.results ?? payload.value ?? [];
}

export function asset(path: string) {
  return `/assets/${path}`;
}

export function imageUrl(value?: string, fallback = "activity-card-photo.jpg") {
  const fallbackUrl = fallback.startsWith("/assets/") ? fallback : asset(fallback);

  if (!value) return fallbackUrl;
  if (value.startsWith("/assets/")) return value;
  if (value.startsWith("/")) return `http://localhost:3000${value}`;
  if (value.startsWith("http")) return value;
  return `http://localhost:3000/images/${value.replace(/^\/+/, "")}`;
}

export function normalizeKey(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const ACTIVITY_TYPE_IMAGES: Record<string, string> = {
  basquete: "type-basquete.jpg",
  caminhada: "type-caminhada.jpg",
  futebol: "type-futebol.jpg",
  volei: "type-volei.jpg",
  yoga: "activity-type-default.png",
};

export function activityTypeFallbackImage(name: string) {
  return asset(ACTIVITY_TYPE_IMAGES[normalizeKey(name)] ?? "activity-type-default.png");
}

const ACTIVITY_IMAGES: Record<string, string> = {
  basquete: "activity-card-photo.jpg",
  caminhada: "activity-card-photo.jpg",
  futebol: "activity-card-photo.jpg",
  volei: "activity-card-photo.jpg",
};

const ACTIVITY_SMALL_IMAGES: Record<string, string> = {
  basquete: "activity-card-small-photo.jpg",
  caminhada: "activity-card-small-photo.jpg",
  futebol: "activity-card-small-photo.jpg",
  volei: "activity-card-small-photo.jpg",
};

const ACTIVITY_ALIASES: Record<string, string> = {
  basketball: "basquete",
  basquete: "basquete",
  caminhada: "caminhada",
  corrida: "corrida",
  futebol: "futebol",
  soccer: "futebol",
  volei: "volei",
  voleibol: "volei",
  volleyball: "volei",
};

const ACTIVITY_DESCRIPTIONS: Record<string, string> = {
  basquete: "Encontro para jogar basquete, praticar arremessos e se divertir.",
  caminhada: "Caminhada leve ao ar livre para manter a rotina ativa.",
  corrida: "Treino coletivo de corrida para diferentes ritmos.",
  ciclismo: "Pedal em grupo com rota combinada e ponto de encontro.",
  futebol: "Partida ao ar livre para jogar em grupo e se movimentar.",
  musculacao: "Atividade em grupo voltada para força e condicionamento.",
  volei: "Jogo coletivo de vôlei para praticar e socializar.",
  yoga: "Prática em grupo para mobilidade, respiração e bem-estar.",
};

function isSeedDescription(value: string) {
  const normalized = normalizeKey(value);
  return /^atividade .+ de .+\.$/.test(normalized);
}

function activityKey(title: string, typeName?: string) {
  const source = normalizeKey(`${typeName ?? ""} ${title}`);
  return Object.entries(ACTIVITY_ALIASES).find(([alias]) => source.includes(alias))?.[1];
}

export function activityImage(title: string, typeName?: string, small = false) {
  const key = activityKey(title, typeName);
  const map = small ? ACTIVITY_SMALL_IMAGES : ACTIVITY_IMAGES;
  const fallback = small ? "activity-card-small-photo.jpg" : "activity-card-photo.jpg";

  return asset(key && map[key] ? map[key] : fallback);
}

export function activityFallbackImage(activity: Activity, small = false) {
  return activityImage(activity.title, activity.activityType?.name ?? activity.activityTypeId, small);
}

export function getActivityImage(activity: Activity, small = false) {
  return activityFallbackImage(activity, small);
}

export function cleanActivityTitle(title: string, typeName: string) {
  const value = title.trim();
  const normalized = normalizeKey(value);

  if (normalized === "exercises with jumping rope") {
    return `${typeName} ao ar livre`;
  }

  if (!value || normalized === "undefined") {
    return `${typeName} ao ar livre`;
  }

  return value;
}

export function cleanActivityDescription(description: string | undefined, typeName: string, title = "") {
  const value = description?.trim() ?? "";
  const normalized = normalizeKey(value);

  if (value && !isSeedDescription(value) && normalized !== "undefined") return value;

  const key = activityKey(title, typeName) ?? normalizeKey(typeName);
  return ACTIVITY_DESCRIPTIONS[key] ?? "Atividade ao ar livre para se movimentar, conhecer pessoas e manter a rotina ativa.";
}
