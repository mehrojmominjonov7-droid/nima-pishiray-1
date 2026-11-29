export interface WorldMeal {
  id: string;
  name: string;
  photo: string;
  category: string | null;
  area: string | null;
  ingredients: string[];
  steps: string[];
  youtubeId: string | null;
}

type RawMeal = Record<string, string | null | undefined>;

interface MealDbResponse {
  meals: RawMeal[] | null;
}

const BASE_URL = "https://www.themealdb.com/api/json/v1/1/search.php";
const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");

export const ytId = (url: string | null | undefined): string | null => {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
};

const clean = (v: string | null | undefined): string => (v ?? "").trim();

const toWorldMeal = (raw: RawMeal): WorldMeal | null => {
  const name = clean(raw.strMeal);
  const photo = clean(raw.strMealThumb);
  if (!raw.idMeal || !name || !photo) return null;

  const ingredients: string[] = [];
  for (let i = 1; i <= 20; i++) {
    const ing = clean(raw[`strIngredient${i}`]);
    if (!ing) continue;
    const measure = clean(raw[`strMeasure${i}`]);
    ingredients.push(measure ? `${measure} ${ing}` : ing);
  }

  const steps = clean(raw.strInstructions)
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s && !/^step\s*\d+$/i.test(s));

  return {
    id: String(raw.idMeal),
    name,
    photo,
    category: clean(raw.strCategory) || null,
    area: clean(raw.strArea) || null,
    ingredients,
    steps,
    youtubeId: ytId(raw.strYoutube),
  };
};

export async function loadWorldMeals(): Promise<WorldMeal[]> {
  const results = await Promise.allSettled(
    LETTERS.map(async (letter) => {
      const res = await fetch(`${BASE_URL}?f=${letter}`);
      if (!res.ok) throw new Error("bad response");
      const data = (await res.json()) as MealDbResponse;
      return data.meals ?? [];
    })
  );

  const map = new Map<string, WorldMeal>();
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    for (const raw of result.value) {
      const meal = toWorldMeal(raw);
      if (meal && !map.has(meal.id)) map.set(meal.id, meal);
    }
  }

  if (map.size === 0) throw new Error("no meals");
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}
