"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AuthPanel from "../_components/auth-panel";
import { useUserAuth } from "../_utils/auth-context";
import ItemList from "../week-8/item-list";
import MealIdeas from "../week-8/meal-ideas";
import NewItem from "../week-8/new-item";
import { addItem, getItems } from "./_services/shopping-list-service";

export default function Week10Page() {
  const { user, loading: authLoading } = useUserAuth();
  const [items, setItems] = useState([]);
  const [selectedItemName, setSelectedItemName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    let cancelled = false;

    getItems(user.uid)
      .then((loadedItems) => {
        if (!cancelled) setItems(loadedItems);
      })
      .catch(() => {
        if (!cancelled) setError("Unable to load your shopping list.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  async function handleAddItem(item) {
    if (!user) return;

    setError("");

    try {
      const itemData = {
        name: item.name,
        quantity: item.quantity,
        category: item.category,
      };
      const id = await addItem(user.uid, itemData);
      setItems((currentItems) => [...currentItems, { ...itemData, id }]);
    } catch (saveError) {
      setError(`Unable to save this item (${saveError.code || "unknown error"}). Check that Firestore is enabled and its rules are published.`);
      throw saveError;
    }
  }

  function handleItemSelect(item) {
    setSelectedItemName(item.name.split(",")[0].trim().toLowerCase());
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="text-sm text-amber-400 hover:text-amber-300">
          ← Back to assignments
        </Link>
        <h1 className="mt-8 text-4xl font-bold text-amber-400">Week 10 Shopping List</h1>
        <p className="mt-3 text-slate-400">
          Your list is saved to Cloud Firestore for your signed-in account.
        </p>

        <div className="mt-6">
          <AuthPanel />
        </div>

        {!authLoading && user && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              {loading && <p className="text-slate-300">Loading your shopping list...</p>}
              {!loading && <NewItem onAddItem={handleAddItem} />}
              {error && <p className="mt-4 text-red-400">{error}</p>}
              {!loading && <ItemList items={items} onItemSelect={handleItemSelect} />}
            </div>
            <MealIdeas ingredient={selectedItemName} />
          </div>
        )}
      </div>
    </main>
  );
}
