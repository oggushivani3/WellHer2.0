"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import {
  MEAL_TYPES,
  type DailyNutritionDTO,
  type DailyTrackerBundle,
  type FoodCategory,
  type FoodItemDTO,
  type FoodLogDTO,
  type MealType,
} from "@/types/nutrition";
import { addDaysToDateKey, formatDateKeyLabel } from "@/lib/nutritech/dates";
import { safePercentage } from "@/lib/nutritech/calculations";

interface FoodDiaryClientProps {
  initialBundle: DailyTrackerBundle;
}

const FOOD_CATEGORIES: FoodCategory[] = [
  "Prepared Meal",
  "Grain & Cereal",
  "Dal & Legume",
  "Vegetable",
  "Fruit",
  "Dairy & Alternative",
  "Protein & Egg",
  "Nut & Seed",
  "Beverage",
  "Snack",
];

export function FoodDiaryClient({ initialBundle }: FoodDiaryClientProps) {
  const [date, setDate] = useState(initialBundle.date);
  const [logs, setLogs] = useState<FoodLogDTO[]>(initialBundle.logs);
  const [summary, setSummary] = useState<DailyNutritionDTO>(initialBundle.summary);
  const [targets, setTargets] = useState(initialBundle.targets);
  const [loadingDay, setLoadingDay] = useState(false);
  const [pageMessage, setPageMessage] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);

  // Add-food modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMealType, setModalMealType] = useState<MealType>("breakfast");
  const [modalTab, setModalTab] = useState<"search" | "custom">("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState<"All" | "Indian" | "International">("All");
  const [foods, setFoods] = useState<FoodItemDTO[]>([]);
  const [loadingFoods, setLoadingFoods] = useState(false);
  const [selectedFood, setSelectedFood] = useState<FoodItemDTO | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Custom food form state
  const [customName, setCustomName] = useState("");
  const [customCategory, setCustomCategory] = useState<FoodCategory>("Prepared Meal");
  const [customCuisine, setCustomCuisine] = useState<"Indian" | "International" | "Both">("Both");
  const [customServingLabel, setCustomServingLabel] = useState("1 bowl");
  const [customServingGrams, setCustomServingGrams] = useState("150");
  const [customCalories, setCustomCalories] = useState("");
  const [customProtein, setCustomProtein] = useState("");
  const [customCarbs, setCustomCarbs] = useState("");
  const [customFat, setCustomFat] = useState("");
  const [customFiber, setCustomFiber] = useState("0");

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState("1");
  const [editNotes, setEditNotes] = useState("");

  const loadDay = useCallback(async (nextDate: string) => {
    setLoadingDay(true);
    setPageError(null);
    try {
      const response = await fetch(`/api/nutritech/diary?date=${nextDate}`);
      const json = await response.json();
      if (!response.ok || !json.success) {
        setPageError(json.message ?? "Unable to load that date.");
        return;
      }
      setDate(json.data.date);
      setLogs(json.data.logs);
      setSummary(json.data.summary);
      setTargets(json.data.targets);
    } catch {
      setPageError("Network error while loading diary entries.");
    } finally {
      setLoadingDay(false);
    }
  }, []);

  const fetchFoods = useCallback(async (q: string, cuisine: string) => {
    setLoadingFoods(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (cuisine !== "All") params.set("cuisine", cuisine);
      const response = await fetch(`/api/nutritech/foods?${params.toString()}`);
      const json = await response.json();
      if (response.ok && json.success) {
        setFoods(json.data.foods);
      }
    } catch {
      // Keep current list on transient error
    } finally {
      setLoadingFoods(false);
    }
  }, []);

  useEffect(() => {
    if (!modalOpen || modalTab !== "search") return;
    const timer = setTimeout(() => {
      void fetchFoods(searchQuery, cuisineFilter);
    }, 200);
    return () => clearTimeout(timer);
  }, [modalOpen, modalTab, searchQuery, cuisineFilter, fetchFoods]);

  const openAddModal = (mealType: MealType) => {
    setModalMealType(mealType);
    setModalTab("search");
    setSelectedFood(null);
    setQuantity("1");
    setNotes("");
    setPageError(null);
    setModalOpen(true);
  };

  const handleLogFood = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedFood) return;
    const parsedQty = Number(quantity);
    if (!Number.isFinite(parsedQty) || parsedQty < 0.1 || parsedQty > 30) {
      setPageError("Enter a quantity between 0.1 and 30.");
      return;
    }

    setSubmitting(true);
    setPageError(null);
    try {
      const response = await fetch("/api/nutritech/diary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          mealType: modalMealType,
          foodItemId: selectedFood.id,
          quantity: parsedQty,
          notes: notes.trim(),
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setPageError(json.message ?? "Could not log this food.");
        return;
      }

      setLogs((prev) => [...prev, json.data.log]);
      setSummary(json.data.summary);
      setModalOpen(false);
      setPageMessage(`Added ${selectedFood.name} to ${modalMealType}.`);
    } catch {
      setPageError("Network error while logging food.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateCustomFood = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setPageError(null);
    try {
      const response = await fetch("/api/nutritech/foods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customName.trim(),
          category: customCategory,
          cuisineTag: customCuisine,
          servingLabel: customServingLabel.trim(),
          servingGrams: Number(customServingGrams) || 100,
          calories: Number(customCalories) || 0,
          proteinG: Number(customProtein) || 0,
          carbsG: Number(customCarbs) || 0,
          fatG: Number(customFat) || 0,
          fiberG: Number(customFiber) || 0,
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setPageError(json.message ?? "Could not save custom food.");
        return;
      }

      const created: FoodItemDTO = json.data.food;
      setFoods((prev) => [created, ...prev]);
      setSelectedFood(created);
      setModalTab("search");
      setQuantity("1");
      setCustomName("");
      setCustomCalories("");
      setCustomProtein("");
      setCustomCarbs("");
      setCustomFat("");
      setCustomFiber("0");
    } catch {
      setPageError("Network error while saving custom food.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateEntry = async (logId: string) => {
    const parsedQty = Number(editQty);
    if (!Number.isFinite(parsedQty) || parsedQty < 0.1 || parsedQty > 30) {
      setPageError("Quantity must be between 0.1 and 30.");
      return;
    }

    setPageError(null);
    try {
      const response = await fetch(`/api/nutritech/diary/${logId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: parsedQty, notes: editNotes.trim() }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setPageError(json.message ?? "Could not update entry.");
        return;
      }
      setLogs((prev) => prev.map((l) => (l.id === logId ? json.data.log : l)));
      setSummary(json.data.summary);
      setEditingId(null);
      setPageMessage("Meal entry updated.");
    } catch {
      setPageError("Network error while updating entry.");
    }
  };

  const handleDeleteEntry = async (logId: string) => {
    setPageError(null);
    try {
      const response = await fetch(`/api/nutritech/diary/${logId}`, {
        method: "DELETE",
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setPageError(json.message ?? "Could not remove entry.");
        return;
      }
      setLogs((prev) => prev.filter((l) => l.id !== logId));
      setSummary(json.data.summary);
      setPageMessage("Entry removed from your diary.");
    } catch {
      setPageError("Network error while removing entry.");
    }
  };

  const caloriePct = safePercentage(summary.calories, targets.dailyCalorieTarget);
  const previewQty = Number.isFinite(Number(quantity)) && Number(quantity) > 0 ? Number(quantity) : 0;

  return (
    <div className="space-y-6">
      {/* Header & Date Selector */}
      <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sage-dark">
              Food Diary
            </p>
            <h1 className="font-display text-3xl font-semibold text-ink mt-0.5">
              {formatDateKeyLabel(date)}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadDay(addDaysToDateKey(date, -1))}
              className="inline-flex items-center justify-center h-11 w-11 rounded-full border border-line-strong bg-cream hover:bg-sage-soft transition-colors cursor-pointer"
              aria-label="Previous day"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <input
              type="date"
              value={date}
              onChange={(e) => {
                if (e.target.value) void loadDay(e.target.value);
              }}
              aria-label="Select diary date"
              className="min-h-[44px] rounded-full border border-line-strong bg-surface px-4 text-base sm:text-sm text-ink focus:outline-none focus:border-sage"
            />
            <button
              type="button"
              onClick={() => void loadDay(addDaysToDateKey(date, 1))}
              className="inline-flex items-center justify-center h-11 w-11 rounded-full border border-line-strong bg-cream hover:bg-sage-soft transition-colors cursor-pointer"
              aria-label="Next day"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            {date !== initialBundle.todayDate && (
              <button
                type="button"
                onClick={() => void loadDay(initialBundle.todayDate)}
                className="min-h-[44px] rounded-full bg-sage-soft border border-sage-border px-4 text-xs font-semibold text-sage-dark hover:bg-sage hover:text-white transition-colors cursor-pointer"
              >
                Today
              </button>
            )}
          </div>
        </div>

        {/* Live Macro Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
          {[
            { label: "Calories", val: `${summary.calories} kcal`, sub: `${caloriePct}% of guide`, tone: "bg-sage-soft/70 border-sage-border/70" },
            { label: "Protein", val: `${summary.proteinG} g`, sub: `/ ${targets.dailyProteinTargetG} g`, tone: "bg-lavender-soft/70 border-lavender-border/70" },
            { label: "Carbs", val: `${summary.carbsG} g`, sub: `/ ${targets.dailyCarbsTargetG} g`, tone: "bg-berry-soft/70 border-berry-border/70" },
            { label: "Fats", val: `${summary.fatG} g`, sub: `/ ${targets.dailyFatTargetG} g`, tone: "bg-peach-soft/70 border-peach-border/70" },
            { label: "Fiber", val: `${summary.fiberG} g`, sub: `/ ${targets.dailyFiberTargetG} g`, tone: "bg-cream-soft border-line" },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-2xl border p-3 ${stat.tone}`}>
              <p className="text-[11px] font-medium text-ink-soft">{stat.label}</p>
              <p className="text-base font-semibold text-ink mt-0.5">{stat.val}</p>
              <p className="text-[11px] text-ink-muted">{stat.sub}</p>
            </div>
          ))}
        </div>

        {pageMessage && (
          <p className="text-xs font-medium text-sage-dark bg-sage-soft/70 border border-sage-border rounded-2xl px-4 py-2.5">
            {pageMessage}
          </p>
        )}
        {pageError && (
          <p className="text-xs font-medium text-berry-dark bg-berry-soft border border-berry-border rounded-2xl px-4 py-2.5">
            {pageError}
          </p>
        )}
      </section>

      {/* Meal Sections */}
      {loadingDay ? (
        <div className="flex items-center justify-center py-16 text-ink-muted gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-sage" />
          <span className="text-sm">Loading diary entries...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {MEAL_TYPES.map((meal) => {
            const mealLogs = logs.filter((l) => l.mealType === meal.key);
            const mealCals = mealLogs.reduce(
              (sum, l) => sum + l.nutrientSnapshot.calories,
              0
            );
            return (
              <section
                key={meal.key}
                className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-card space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="h-10 w-10 rounded-2xl bg-sage-soft border border-sage-border flex items-center justify-center text-sage-dark">
                      <Utensils className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="text-base font-semibold text-ink">
                        {meal.label}
                      </h2>
                      <p className="text-xs text-ink-muted">
                        {mealLogs.length > 0
                          ? `${mealCals} kcal · ${mealLogs.length} item${mealLogs.length === 1 ? "" : "s"}`
                          : meal.hint}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddModal(meal.key)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full bg-sage-soft border border-sage-border px-4 text-xs font-semibold text-sage-dark hover:bg-sage hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add food
                  </button>
                </div>

                {mealLogs.length > 0 && (
                  <ul className="divide-y divide-line">
                    {mealLogs.map((entry) => {
                      const isEditing = editingId === entry.id;
                      return (
                        <li
                          key={entry.id}
                          className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-sm font-semibold text-ink">
                              {entry.foodName}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {entry.quantity} × {entry.servingLabel} ({entry.servingGrams} g) · P {entry.nutrientSnapshot.proteinG}g · C {entry.nutrientSnapshot.carbsG}g · F {entry.nutrientSnapshot.fatG}g
                            </p>
                            {entry.notes && !isEditing && (
                              <p className="text-xs italic text-ink-soft">
                                {entry.notes}
                              </p>
                            )}
                          </div>

                          {isEditing ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="number"
                                step="0.1"
                                min="0.1"
                                max="30"
                                value={editQty}
                                onChange={(e) => setEditQty(e.target.value)}
                                aria-label="Edit quantity"
                                className="w-20 min-h-[38px] rounded-xl border border-line-strong px-2.5 text-base sm:text-xs"
                              />
                              <input
                                type="text"
                                value={editNotes}
                                onChange={(e) => setEditNotes(e.target.value)}
                                placeholder="Optional note"
                                className="w-36 min-h-[38px] rounded-xl border border-line-strong px-2.5 text-base sm:text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => void handleUpdateEntry(entry.id)}
                                className="min-h-[38px] rounded-full bg-sage text-white px-3.5 text-xs font-semibold cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="min-h-[38px] rounded-full border border-line-strong px-3 text-xs text-ink-muted cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="text-sm font-semibold text-ink">
                                {entry.nutrientSnapshot.calories} kcal
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(entry.id);
                                  setEditQty(String(entry.quantity));
                                  setEditNotes(entry.notes);
                                }}
                                aria-label={`Edit ${entry.foodName}`}
                                className="h-9 w-9 rounded-full border border-line hover:bg-cream-soft flex items-center justify-center text-ink-muted cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteEntry(entry.id)}
                                aria-label={`Remove ${entry.foodName}`}
                                className="h-9 w-9 rounded-full border border-line hover:bg-berry-soft flex items-center justify-center text-berry-dark cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Add Food / Custom Food Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add food to diary"
        >
          <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-hover space-y-5 animate-pop-in">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sage-dark capitalize">
                  Add to {modalMealType}
                </p>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Choose or create a food
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="h-10 w-10 rounded-full border border-line-strong flex items-center justify-center text-ink-muted hover:bg-cream-soft cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setModalTab("search")}
                className={`flex-1 min-h-[40px] rounded-full text-sm font-semibold border cursor-pointer ${
                  modalTab === "search"
                    ? "bg-sage text-white border-sage"
                    : "bg-cream text-ink-muted border-line"
                }`}
              >
                Search foods
              </button>
              <button
                type="button"
                onClick={() => setModalTab("custom")}
                className={`flex-1 min-h-[40px] rounded-full text-sm font-semibold border cursor-pointer ${
                  modalTab === "custom"
                    ? "bg-berry text-white border-berry"
                    : "bg-cream text-ink-muted border-line"
                }`}
              >
                + Custom food
              </button>
            </div>

            {modalTab === "search" ? (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="h-4 w-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search idli, dal, eggs, oats..."
                      className="w-full min-h-[44px] rounded-full border border-line-strong bg-cream/60 pl-10 pr-4 text-base sm:text-sm focus:outline-none focus:border-sage"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    {(["All", "Indian", "International"] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCuisineFilter(c)}
                        className={`min-h-[44px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer ${
                          cuisineFilter === c
                            ? "bg-sage-soft border-sage-border text-sage-dark"
                            : "bg-surface border-line text-ink-muted"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedFood ? (
                  <form onSubmit={handleLogFood} className="rounded-3xl border border-sage-border bg-sage-soft/45 p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-ink">{selectedFood.name}</p>
                        <p className="text-xs text-ink-muted">
                          {selectedFood.servingLabel} ({selectedFood.servingGrams} g) · {selectedFood.source}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedFood(null)}
                        className="text-xs font-semibold text-berry-dark hover:underline cursor-pointer"
                      >
                        Change
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="space-y-1 text-xs font-medium text-ink">
                        Servings
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="30"
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
                          required
                          className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-surface px-3 text-base sm:text-sm"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-medium text-ink">
                        Note (optional)
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="e.g., homemade with less oil"
                          className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-surface px-3 text-base sm:text-sm"
                        />
                      </label>
                    </div>

                    <p className="text-xs text-ink">
                      Estimated total:{" "}
                      <strong>{Math.round(selectedFood.calories * previewQty)} kcal</strong>{" "}
                      · Protein {(selectedFood.proteinG * previewQty).toFixed(1)} g · Carbs{" "}
                      {(selectedFood.carbsG * previewQty).toFixed(1)} g · Fat{" "}
                      {(selectedFood.fatG * previewQty).toFixed(1)} g
                    </p>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full min-h-[46px] rounded-full bg-sage text-white font-semibold text-sm hover:bg-sage-dark disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? "Saving..." : `Log to ${modalMealType}`}
                    </button>
                  </form>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-line rounded-2xl border border-line">
                    {loadingFoods ? (
                      <div className="py-10 text-center text-sm text-ink-muted">
                        Searching foods...
                      </div>
                    ) : foods.length === 0 ? (
                      <div className="py-10 text-center text-sm text-ink-muted">
                        No matches found. Try the &ldquo;+ Custom food&rdquo; tab!
                      </div>
                    ) : (
                      foods.map((food) => (
                        <button
                          key={food.id}
                          type="button"
                          onClick={() => setSelectedFood(food)}
                          className="w-full text-left px-4 py-3 hover:bg-sage-soft/50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-ink truncate">
                              {food.name}
                              {food.isCustom && (
                                <span className="ml-2 rounded-full bg-berry-soft px-2 py-0.5 text-[10px] font-semibold text-berry-dark">
                                  Custom
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-ink-muted truncate">
                              {food.servingLabel} · P {food.proteinG}g · C {food.carbsG}g · F {food.fatG}g
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-sage-dark shrink-0">
                            {food.calories} kcal
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleCreateCustomFood} className="space-y-3.5">
                <p className="text-xs text-ink-muted">
                  Custom foods are saved privately to your account only.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1 text-xs font-medium text-ink sm:col-span-2">
                    Food name
                    <input
                      type="text"
                      required
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="e.g., Grandma's Ragi Malt"
                      className="w-full min-h-[44px] rounded-2xl border border-line-strong px-3 text-base sm:text-sm"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-ink">
                    Category
                    <select
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value as FoodCategory)}
                      className="w-full min-h-[44px] rounded-2xl border border-line-strong px-3 text-base sm:text-sm bg-surface"
                    >
                      {FOOD_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1 text-xs font-medium text-ink">
                    Cuisine
                    <select
                      value={customCuisine}
                      onChange={(e) =>
                        setCustomCuisine(e.target.value as "Indian" | "International" | "Both")
                      }
                      className="w-full min-h-[44px] rounded-2xl border border-line-strong px-3 text-base sm:text-sm bg-surface"
                    >
                      <option value="Indian">Indian</option>
                      <option value="International">International</option>
                      <option value="Both">Both</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-xs font-medium text-ink">
                    Serving label
                    <input
                      type="text"
                      required
                      value={customServingLabel}
                      onChange={(e) => setCustomServingLabel(e.target.value)}
                      className="w-full min-h-[44px] rounded-2xl border border-line-strong px-3 text-base sm:text-sm"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-ink">
                    Serving weight (g)
                    <input
                      type="number"
                      min="1"
                      required
                      value={customServingGrams}
                      onChange={(e) => setCustomServingGrams(e.target.value)}
                      className="w-full min-h-[44px] rounded-2xl border border-line-strong px-3 text-base sm:text-sm"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-ink">
                    Calories (kcal)
                    <input
                      type="number"
                      min="0"
                      required
                      value={customCalories}
                      onChange={(e) => setCustomCalories(e.target.value)}
                      className="w-full min-h-[44px] rounded-2xl border border-line-strong px-3 text-base sm:text-sm"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-ink">
                    Protein (g)
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      required
                      value={customProtein}
                      onChange={(e) => setCustomProtein(e.target.value)}
                      className="w-full min-h-[44px] rounded-2xl border border-line-strong px-3 text-base sm:text-sm"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-ink">
                    Carbs (g)
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      required
                      value={customCarbs}
                      onChange={(e) => setCustomCarbs(e.target.value)}
                      className="w-full min-h-[44px] rounded-2xl border border-line-strong px-3 text-base sm:text-sm"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-ink">
                    Fat (g)
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      required
                      value={customFat}
                      onChange={(e) => setCustomFat(e.target.value)}
                      className="w-full min-h-[44px] rounded-2xl border border-line-strong px-3 text-base sm:text-sm"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-ink sm:col-span-2">
                    Fiber (g, optional)
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={customFiber}
                      onChange={(e) => setCustomFiber(e.target.value)}
                      className="w-full min-h-[44px] rounded-2xl border border-line-strong px-3 text-base sm:text-sm"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] rounded-full bg-berry text-white font-semibold text-sm hover:bg-berry-dark disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "Saving..." : "Save & select custom food"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
