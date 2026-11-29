import { addDoc, collection, getDocs, query } from "firebase/firestore";
import { db } from "../../_utils/firebase";

function itemsCollection(userId) {
  return collection(db, "users", userId, "items");
}

export async function getItems(userId) {
  const snapshot = await getDocs(query(itemsCollection(userId)));

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function addItem(userId, item) {
  const document = await addDoc(itemsCollection(userId), {
    name: item.name,
    quantity: item.quantity,
    category: item.category,
  });

  return document.id;
}