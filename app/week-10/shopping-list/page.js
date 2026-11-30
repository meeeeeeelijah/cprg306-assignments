// Name: Alex Ghebremicael Assignment 10

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import NewItem from "./new-item";
import ItemList from "./item-list";
import MealIdeas from "./meal-ideas";
import { useUserAuth } from "../_utils/auth-context";
import { addItem, getItems } from "../_services/shopping-list-service";

export default function Page() {
  const { user } = useUserAuth();

  // the list starts empty and gets filled from Firestore instead of items.json
  const [items, setItems] = useState([]);
  const [selectedItemName, setSelectedItemName] = useState("");
  const [message, setMessage] = useState("");

  // I read this user's items out of Firestore and put them in state
  async function loadItems() {
    try {
      const savedItems = await getItems(user.uid);
      setItems(savedItems);
      setMessage("");
    } catch (error) {
      console.log(error);
      setMessage("I could not load your shopping list.");
    }
  }

  useEffect(() => {
    // I only load once somebody is signed in, because the items live under their id
    if (user) {
      loadItems();
    }
  }, [user]);

  // nobody is signed in, so I never render the list, even if the URL is typed in directly
  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-100 px-6 py-24 text-center">
        <p className="text-slate-700">
          Please sign in to view the shopping list.
        </p>
        <Link href="/week-10" className="font-semibold text-teal-700 hover:underline">
          Go to the login page
        </Link>
      </main>
    );
  }

  // I save the new item in Firestore first, then add it to the list on screen
  async function handleAddItem(newItem) {
    try {
      const id = await addItem(user.uid, newItem);
      setItems([...items, { ...newItem, id }]);
      setMessage("");
    } catch (error) {
      console.log(error);
      setMessage("I could not save that item. Please try again.");
    }
  }

  // I clean up the item name so the meal API can use it
  function handleItemSelect(item) {
    const cleanName = item.name
      .split(",")[0] // drops the size, e.g. "milk, 4 L" becomes "milk"
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}️]/gu, "") // drops emojis
      .trim();

    setSelectedItemName(cleanName);
  }

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-16">
      <h1 className="mb-6 text-center text-3xl font-semibold text-slate-800">
        Shopping List
      </h1>

      {message && (
        <p className="mb-6 text-center font-medium text-red-600">{message}</p>
      )}

      <div className="flex flex-wrap justify-center gap-8">
        <div className="flex w-full max-w-md flex-col items-center gap-6">
          <NewItem onAddItem={handleAddItem} />
          <ItemList items={items} onItemSelect={handleItemSelect} />
        </div>
        <MealIdeas ingredient={selectedItemName} />
      </div>
    </main>
  );
}
