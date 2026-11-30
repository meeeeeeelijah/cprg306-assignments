"use client";
import ItemList from "./item-list";
import NewItem from "./new-item";
import { useState, useEffect } from "react";
import MealIdeas from "./meal-ideas";
import { useUserAuth } from "../_utils/auth-context";
import {getItems, addItem} from "../_services/shopping-list-service";

export default function Page() {

    const [items, setItems] = useState([]);
    const [selectedItemName, setSelectedItemName] = useState("");
    const { user } = useUserAuth();

    async function loadItems() {
        const result = await getItems(user.uid);
        setItems(result);
    }

    useEffect(() => {
        if(user) {
            loadItems();
        }
    },[user])

    async function handleAddItem(newItem) {
        const itemRes = await addItem(user.uid, newItem);
        setItems([... items, {...newItem, id: itemRes}]);
    }

    function handleItemSelect(item) {
        const cleanName = item.name
            .split(",")[0]
            .replace(/\p{Extended_Pictographic}/gu, "")
            .trim();
        console.log(cleanName); 
        setSelectedItemName(cleanName);    
    }   

    if(!user) {
        return (
        <p>
            You are not logged in
        </p>
        )
    }
    
    return(
        <main className="mx-auto min-h-screen bg-rose-950 bg-blend-saturation p-4 border-2 rounded-3xl">
            <div className="flex gap-8">
                <h1 className="text-center m-6 font-serif text-2xl text-amber-500">Shopping List</h1>
                <ItemList items={items} onItemSelect={handleItemSelect}/>
                <NewItem onAddItem={handleAddItem}/>
                <MealIdeas ingredient={selectedItemName}></MealIdeas>
            </div>
        </main>
    )

}

