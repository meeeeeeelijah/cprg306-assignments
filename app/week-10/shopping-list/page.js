'use client';

import { useEffect, useState } from 'react';
import NewItem from './new-item';
import ItemList from './item-list';
import MealIdeas from './meal-ideas';
import { useUserAuth } from '../_utils/auth-context';
import {
  addItem,
  getItems,
} from '../_services/shopping-list-service';

export default function Page() {
  const { user } = useUserAuth();
  const [items, setItems] = useState([]);
  const [selectedItemName, setSelectedItemName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    async function loadItems() {
      try {
        const loadedItems = await getItems(user.uid);

        if (!cancelled) {
          setItems(loadedItems);
          setError('');
        }
      } catch (error) {
        console.error('Failed to load shopping items:', error);

        if (!cancelled) {
          setError('Could not load your shopping list.');
        }
      }
    }

    loadItems();

    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) {
    return (
      <main className="min-h-screen bg-black p-8 text-white">
        <p>Please sign in to view the shopping list.</p>
      </main>
    );
  }

  async function handleAddItem(item) {
    const itemData = {
      name: item.name,
      quantity: item.quantity,
      category: item.category,
    };

    try {
      setError('');
      const id = await addItem(user.uid, itemData);
      setItems((currentItems) => [{ ...itemData, id }, ...currentItems]);
    } catch (error) {
      console.error('Failed to add shopping item:', error);
      setError('Could not save the item. Please try again.');
    }
  }

  function handleItemSelect(item) {
    const cleanedName = item.name
      .split(',')[0]
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .trim();

    setSelectedItemName(cleanedName);
  }

  return (
    <main className="min-h-screen bg-black p-8 text-white">
      <h1 className="mb-6 text-3xl font-bold">Shopping List</h1>

      {error && (
        <p role="alert" className="mb-4 text-red-400">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-8 md:flex-row">
        <div className="flex-1 space-y-8">
          <NewItem onAddItem={handleAddItem} />
          <ItemList items={items} onItemSelect={handleItemSelect} />
        </div>

        <div className="flex-1">
          <MealIdeas ingredient={selectedItemName} />
        </div>
      </div>
    </main>
  );
}