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
    category: translateCategory(clean(raw.strCategory) || null),
    area: translateArea(clean(raw.strArea) || null),
    ingredients,
    steps,
    youtubeId: ytId(raw.strYoutube),
  };
};

const AREA_UZ: Record<string, string> = {
  American: "Amerika",
  British: "Buyuk Britaniya",
  Canadian: "Kanada",
  Chinese: "Xitoy",
  Croatian: "Xorvatiya",
  Dutch: "Niderlandiya",
  Egyptian: "Misr",
  Filipino: "Filippin",
  French: "Fransiya",
  Greek: "Gretsiya",
  Indian: "Hindiston",
  Irish: "Irlandiya",
  Italian: "Italiya",
  Jamaican: "Yamayka",
  Japanese: "Yaponiya",
  Kenyan: "Keniya",
  Malaysian: "Malayziya",
  Mexican: "Meksika",
  Moroccan: "Marokash",
  Polish: "Polsha",
  Portuguese: "Portugaliya",
  Russian: "Rossiya",
  Spanish: "Ispaniya",
  Thai: "Tailand",
  Tunisian: "Tunis",
  Turkish: "Turkiya",
  Ukrainian: "Ukraina",
  Unknown: "Noma'lum",
  Vietnamese: "Vyetnam",
};

const CATEGORY_UZ: Record<string, string> = {
  Beef: "Mol go'shti",
  Breakfast: "Nonushta",
  Chicken: "Tovuq go'shti",
  Dessert: "Shirinlik",
  Goat: "Echki go'shti",
  Lamb: "Qo'y go'shti",
  Miscellaneous: "Turli taomlar",
  Pasta: "Makaron",
  Pork: "Cho'chqa go'shti",
  Seafood: "Dengiz mahsulotlari",
  Side: "Garnir",
  Starter: "Ishtaha ochar",
  Vegan: "Vegan",
  Vegetarian: "Vegetarian",
};

const translateArea = (v: string | null): string | null => (v ? AREA_UZ[v] ?? v : null);
const translateCategory = (v: string | null): string | null => (v ? CATEGORY_UZ[v] ?? v : null);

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
