import { useEffect, useMemo, useState } from "react";
import { Search, Refrigerator, ShoppingCart, UtensilsCrossed, Globe, X, Play, Clock, Flame, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { loadWorldMeals, type WorldMeal } from "@/lib/mealdb";
import oshPalov from "../assets/osh_palov_fdbbf8ca_0.png";
import somsa from "../assets/somsa_871c0820_0.png";
import lagman from "../assets/lagman_aa4d568d_0.png";
import shorva from "../assets/shorva_f3543a05_0.png";
import mastava from "../assets/mastava_60fc32e1_0.png";
import chuchvara from "../assets/chuchvara_04ac108e_0.png";
import qatlama from "../assets/qatlama_0277dce3_0.png";
import omlet from "../assets/omlet_02d6fcaa_0.png";

type Tab = "recipes" | "world" | "fridge" | "shopping";

type DishType = "Suyuq ovqat" | "Quyuq ovqat" | "Xamirli ovqat" | "Salat" | "Desert";

const DISH_TYPES: DishType[] = ["Suyuq ovqat", "Quyuq ovqat", "Xamirli ovqat", "Salat", "Desert"];

interface Recipe {
  id: number;
  name: string;
  photo: string;
  time: number;
  kcal: number;
  ingredients: string[];
  steps: string[];
  youtubeId: string;
}

interface DishView {
  key: string;
  name: string;
  photo: string;
  youtubeId: string | null;
  ingredients: string[];
  steps: string[];
  shoppingItems: string[];
}


const FRIDGE = [
  "Guruch", "Go'sht", "Tovuq", "Sabzi", "Piyoz", "Kartoshka", "Un", "Tuxum", "Yog'", "Pomidor",
  "Sut", "Qatiq", "Sariyog'", "Pishloq", "Sarimsoq", "Bodring", "Karam", "Baqlajon", "Bulg'or qalampiri",
  "Ko'kat", "Loviyo", "No'xat", "Makaron", "Shakar", "Ziravorlar",
];

const RECIPES: Recipe[] = [
  {
    id: 1,
    name: "Osh (Palov)",
    photo: oshPalov,
    time: 90,
    kcal: 620,
    ingredients: ["Guruch", "Go'sht", "Sabzi", "Piyoz", "Yog'"],
    steps: [
      "Yog'da piyozni oltin rang berguncha qovuring.",
      "Go'shtni qo'shib 10 daqiqa qovuring.",
      "Sabzi va guruchni solib suv quying, 40 daqiqa pishiring.",
    ],
    youtubeId: "g96eovcrauA",
  },
  {
    id: 2,
    name: "Somsa",
    photo: somsa,
    time: 60,
    kcal: 480,
    ingredients: ["Un", "Go'sht", "Piyoz", "Yog'"],
    steps: [
      "Xamirni qorib 30 daqiqa dam bering.",
      "Go'sht va piyozdan qiyma tayyorlang.",
      "Xamirga o'rab, pechda qizarguncha pishiring.",
    ],
    youtubeId: "uNiYzFbDHmw",
  },
  {
    id: 3,
    name: "Lag'mon",
    photo: lagman,
    time: 60,
    kcal: 540,
    ingredients: ["Un", "Go'sht", "Sabzi", "Piyoz", "Pomidor"],
    steps: [
      "Xamirdan cho'zma lag'mon tayyorlang.",
      "Go'sht va sabzavotlarni qovurib sous qiling.",
      "Lag'monni qaynatib sous bilan tortiqing.",
    ],
    youtubeId: "UgSPdU4kVaY",
  },
  {
    id: 4,
    name: "Sho'rva",
    photo: shorva,
    time: 75,
    kcal: 310,
    ingredients: ["Go'sht", "Kartoshka", "Sabzi", "Piyoz"],
    steps: [
      "Go'shtni suvda qaynatib ko'pikini oling.",
      "Sabzi va piyozni qo'shing.",
      "Kartoshkani solib 20 daqiqa pishiring.",
    ],
    youtubeId: "3Yrr9PjTQiw",
  },
  {
    id: 5,
    name: "Mastava",
    photo: mastava,
    time: 60,
    kcal: 380,
    ingredients: ["Guruch", "Go'sht", "Pomidor", "Sabzi", "Piyoz"],
    steps: [
      "Go'sht va piyozni qovuring.",
      "Pomidor va sabzini qo'shib suv quying.",
      "Guruchni solib qaynaguncha pishiring.",
    ],
    youtubeId: "RptagvReKi8",
  },
  {
    id: 6,
    name: "Chuchvara",
    photo: chuchvara,
    time: 70,
    kcal: 450,
    ingredients: ["Un", "Go'sht", "Piyoz", "Tuxum"],
    steps: [
      "Xamirni yupqa qilib yoying.",
      "Go'shtli qiymani kichik-kichik o'rab oling.",
      "Suvda 8 daqiqa qaynating.",
    ],
    youtubeId: "G5G5Vuo-CK4",
  },
  {
    id: 7,
    name: "Qatlama",
    photo: qatlama,
    time: 45,
    kcal: 400,
    ingredients: ["Un", "Tuxum", "Yog'", "Sut"],
    steps: [
      "Unni tuxum va sut bilan qorib xamir tayyorlang.",
      "Xamirni yupqa yoyib yog' bilan qatlang.",
      "Tovada ikki tomonini pishiring.",
    ],
    youtubeId: "GYM6rvJ8yxg",
  },
  {
    id: 8,
    name: "Tuxumli omlet",
    photo: omlet,
    time: 15,
    kcal: 250,
    ingredients: ["Tuxum", "Pomidor", "Piyoz", "Yog'"],
    steps: [
      "Piyoz va pomidorni mayda to'g'rang.",
      "Tuxumni sabzavotlar bilan aralashtiring.",
      "Yog'li tovada pishiring.",
    ],
    youtubeId: "6UydVnwcpkE",
  },
];

export default function Index() {
  const [tab, setTab] = useState<Tab>("recipes");
  const [search, setSearch] = useState("");
  const [onlyFridge, setOnlyFridge] = useState(false);
  const [fridge, setFridge] = useState<string[]>([]);
  const [shopping, setShopping] = useState<string[]>([]);
  const [openDish, setOpenDish] = useState<DishView | null>(null);

  const [worldSearch, setWorldSearch] = useState("");
  const [worldMeals, setWorldMeals] = useState<WorldMeal[] | null>(null);
  const [worldLoading, setWorldLoading] = useState(false);
  const [worldError, setWorldError] = useState(false);
  const [worldReload, setWorldReload] = useState(0);
  const [fridgeSearch, setFridgeSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<DishType | "all">("all");

  useEffect(() => {
    if (tab !== "world" || worldMeals) return;
    let cancelled = false;
    setWorldLoading(true);
    setWorldError(false);
    loadWorldMeals()
      .then((meals) => {
        if (!cancelled) setWorldMeals(meals);
      })
      .catch(() => {
        if (!cancelled) setWorldError(true);
      })
      .finally(() => {
        if (!cancelled) setWorldLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [tab, worldMeals, worldReload]);

  useEffect(() => {
    if (!openDish) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDish(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openDish]);

  const toggleFridge = (item: string) =>
    setFridge((f) => (f.includes(item) ? f.filter((i) => i !== item) : [...f, item]));

  const addToShopping = (dish: DishView) => {
    if (dish.shoppingItems.length === 0) {
      toast("Bu taom uchun hamma masalliq muzlatkichda bor");
      return;
    }
    setShopping((s) => Array.from(new Set([...s, ...dish.shoppingItems])));
    toast.success(`${dish.shoppingItems.length} ta masalliq xarid ro'yxatiga qo'shildi`);
  };

  const q = search.trim().toLowerCase();

  const visible = useMemo(
    () =>
      RECIPES.map((recipe) => ({
        recipe,
        matches: recipe.ingredients.filter((i) => fridge.includes(i)).length,
      }))
        .filter(
          ({ recipe }) =>
            q === "" ||
            recipe.name.toLowerCase().includes(q) ||
            recipe.ingredients.some((i) => i.toLowerCase().includes(q))
        )
        .filter(({ matches }) => !onlyFridge || fridge.length === 0 || matches > 0)
        .sort((a, b) => b.matches - a.matches),
    [q, fridge, onlyFridge]
  );

  const wq = worldSearch.trim().toLowerCase();
  const visibleWorld = useMemo(() => {
    if (!worldMeals) return [];
    if (wq === "") return worldMeals;
    return worldMeals.filter(
      (m) =>
        m.name.toLowerCase().includes(wq) ||
        (m.category ?? "").toLowerCase().includes(wq) ||
        (m.area ?? "").toLowerCase().includes(wq) ||
        m.ingredients.some((i) => i.toLowerCase().includes(wq))
    );
  }, [worldMeals, wq]);

  const cookable = RECIPES.filter((r) => r.ingredients.every((i) => fridge.includes(i)));

  const tabs: { id: Tab; label: string; icon: typeof Search; count?: number }[] = [
    { id: "recipes", label: "Taomlar", icon: UtensilsCrossed },
    { id: "world", label: "Dunyo taomlari", icon: Globe },
    { id: "fridge", label: "Muzlatkich", icon: Refrigerator, count: fridge.length },
    { id: "shopping", label: "Xarid ro'yxati", icon: ShoppingCart, count: shopping.length },
  ];

  const openRecipeDish = (recipe: Recipe) => {
    const missing = recipe.ingredients.filter((i) => !fridge.includes(i));
    setOpenDish({
      key: `r-${recipe.id}`,
      name: recipe.name,
      photo: recipe.photo,
      youtubeId: recipe.youtubeId,
      ingredients: recipe.ingredients,
      steps: recipe.steps,
      shoppingItems: missing,
    });
  };

  const openWorldDish = (meal: WorldMeal) => {
    setOpenDish({
      key: `w-${meal.id}`,
      name: meal.name,
      photo: meal.photo,
      youtubeId: meal.youtubeId,
      ingredients: meal.ingredients,
      steps: meal.steps,
      shoppingItems: meal.ingredients,
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-3">
          <h1 className="text-2xl font-bold tracking-tight">Nima Pishiray?</h1>
          <p className="text-sm text-muted-foreground">Muzlatkichingizdagi mahsulotlardan taom toping</p>
          <nav className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
            {tabs.map(({ id, label, icon: Icon, count }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={cn(
                    "flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-medium transition",
                    active ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-foreground hover:bg-muted/70"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{label}</span>
                  {!!count && (
                    <span
                      className={cn(
                        "flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold",
                        active ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"
                      )}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {tab === "recipes" && (
          <section className="space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Taom yoki masalliq qidirish..."
                className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-sm outline-none transition focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">Topildi: {visible.length} ta taom</p>
              <button
                onClick={() => setOnlyFridge((v) => !v)}
                disabled={fridge.length === 0}
                className={cn(
                  "min-h-11 rounded-xl border px-4 text-sm font-medium transition disabled:opacity-50",
                  onlyFridge ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"
                )}
              >
                Faqat muzlatkichdagilar
              </button>
            </div>

            {visible.length === 0 ? (
              <p className="rounded-xl bg-muted p-6 text-center text-sm text-muted-foreground">Hech narsa topilmadi</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                {visible.map(({ recipe, matches }) => {
                  const missing = recipe.ingredients.length - matches;
                  return (
                    <button
                      key={recipe.id}
                      onClick={() => openRecipeDish(recipe)}
                      className="group overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="h-28 w-full overflow-hidden sm:h-32">
                        <img src={recipe.photo} alt={recipe.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="space-y-2 p-3">
                        <h3 className="line-clamp-1 font-semibold">{recipe.name}</h3>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {recipe.time} daq
                          </span>
                          <span className="flex items-center gap-1">
                            <Flame className="h-3.5 w-3.5" />
                            {recipe.kcal} kkal
                          </span>
                        </div>
                        {fridge.length > 0 && (
                          <p className="text-xs font-medium text-primary">
                            {missing === 0 ? "Hammasi bor" : `Yetishmaydi: ${missing} ta`}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {tab === "world" && (
          <section className="space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={worldSearch}
                onChange={(e) => setWorldSearch(e.target.value)}
                placeholder="Taom, masalliq yoki mintaqa bo'yicha qidirish..."
                className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-sm outline-none transition focus:ring-2 focus:ring-ring"
              />
            </div>

            {worldLoading && <p className="text-sm text-muted-foreground">Taomlar yuklanmoqda...</p>}

            {worldError && (
              <div className="flex flex-col items-center gap-3 rounded-xl bg-muted p-6 text-center">
                <p className="text-sm text-destructive">Taomlarni yuklab bo'lmadi</p>
                <button
                  onClick={() => setWorldReload((n) => n + 1)}
                  className="min-h-11 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
                >
                  Qayta urinish
                </button>
              </div>
            )}

            {worldMeals && (
              <>
                <p className="text-sm text-muted-foreground">
                  Topildi: {visibleWorld.length} ta taom (jami {worldMeals.length} ta)
                </p>
                {visibleWorld.length === 0 ? (
                  <p className="rounded-xl bg-muted p-6 text-center text-sm text-muted-foreground">Hech narsa topilmadi</p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 md:gap-4">
                    {visibleWorld.map((meal) => (
                      <button
                        key={meal.id}
                        onClick={() => openWorldDish(meal)}
                        className="group overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="h-28 w-full overflow-hidden sm:h-32">
                          <img
                            src={meal.photo}
                            alt={meal.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="space-y-1 p-3">
                          <h3 className="line-clamp-1 font-semibold">{meal.name}</h3>
                          <p className="line-clamp-1 text-xs text-muted-foreground">
                            {[meal.area, meal.category].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {tab === "fridge" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Muzlatkichingizdagi mahsulotlar</h2>
              {fridge.length > 0 && (
                <button onClick={() => setFridge([])} className="min-h-11 px-2 text-sm font-medium text-primary hover:underline">
                  Tozalash
                </button>
              )}
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={fridgeSearch}
                onChange={(e) => setFridgeSearch(e.target.value)}
                placeholder="Mahsulot qidirish (masalan: tuz, olma)..."
                className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-sm outline-none transition focus:ring-2 focus:ring-ring"
              />
            </div>
            {fridgeSearch.trim() !== "" && (
              <button
                onClick={() => {
                  const name = fridgeSearch.trim();
                  if (!fridge.includes(name)) setFridge((f) => [...f, name]);
                  setFridgeSearch("");
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-primary bg-card text-sm font-medium text-primary"
              >
                <Plus className="h-4 w-4" /> "{fridgeSearch.trim()}" ni muzlatkichga qo'shish
              </button>
            )}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
              {FRIDGE.filter((item) => item.toLowerCase().includes(fridgeSearch.trim().toLowerCase())).map((item) => {
                const active = fridge.includes(item);
                return (
                  <button
                    key={item}
                    onClick={() => toggleFridge(item)}
                    className={cn(
                      "min-h-11 rounded-xl border px-3 text-sm font-medium transition",
                      active
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "border-border bg-card text-foreground hover:border-primary/50"
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">
                Hozir tayyorlash mumkin: <span className="font-semibold text-foreground">{cookable.length} ta taom</span>
              </p>
              {cookable.length > 0 && <p className="mt-2 text-sm">{cookable.map((r) => r.name).join(", ")}</p>}
            </div>
          </section>
        )}

        {tab === "shopping" && (
          <section className="mx-auto max-w-xl space-y-4">
            <h2 className="text-lg font-semibold">Xarid ro'yxati</h2>
            {shopping.length === 0 ? (
              <p className="rounded-xl bg-muted p-6 text-center text-sm text-muted-foreground">Ro'yxat bo'sh</p>
            ) : (
              <>
                <ul className="space-y-2">
                  {shopping.map((item) => (
                    <li
                      key={item}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm"
                    >
                      <span className="break-words">{item}</span>
                      <button
                        onClick={() => setShopping((s) => s.filter((i) => i !== item))}
                        aria-label={`${item} ni o'chirish`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => setShopping([])}
                  className="min-h-11 w-full rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted"
                >
                  Ro'yxatni tozalash
                </button>
              </>
            )}
          </section>
        )}
      </main>

      {openDish && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 sm:items-center sm:p-4"
          onClick={() => setOpenDish(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-background shadow-xl sm:max-w-lg sm:rounded-3xl"
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-border bg-background p-4">
              <h3 className="line-clamp-1 text-lg font-semibold">{openDish.name}</h3>
              <button
                onClick={() => setOpenDish(null)}
                aria-label="Yopish"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-4">
              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-muted">
                {openDish.youtubeId ? (
                  <iframe
                    key={openDish.key}
                    className="h-full w-full"
                    src={`https://www.youtube.com/embed/${openDish.youtubeId}`}
                    title={openDish.name}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
                    Bu taom uchun video mavjud emas
                  </div>
                )}
              </div>

              <div>
                <h4 className="mb-2 flex items-center gap-2 font-semibold">
                  <Play className="h-4 w-4 text-primary" /> Ingredientlar
                </h4>
                <div className="flex flex-wrap gap-2">
                  {openDish.ingredients.map((i) => (
                    <span
                      key={i}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-medium",
                        fridge.includes(i) ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                      )}
                    >
                      {i}
                    </span>
                  ))}
                </div>
              </div>

              {openDish.steps.length > 0 && (
                <div>
                  <h4 className="mb-2 font-semibold">Tayyorlash bosqichlari</h4>
                  <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                    {openDish.steps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                </div>
              )}

              <button
                onClick={() => addToShopping(openDish)}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-semibold text-primary-foreground"
              >
                <Plus className="h-4 w-4" /> Xaridga qo'shish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
