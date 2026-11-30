// Name: Alex Ghebremicael Assignment 10

import { addDoc, collection, getDocs } from "firebase/firestore";
import { db } from "../_utils/firebase";

// every user gets their own items collection, so one person never sees another person's list
function itemsCollection(userId) {
  return collection(db, "users", userId, "items");
}

// I read every item this user has saved and hand them back as plain objects
export async function getItems(userId) {
  const snapshot = await getDocs(itemsCollection(userId));

  // each document holds the fields, and the document id becomes my item id
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

// I save one new item under this user and give back the id Firestore made for it
export async function addItem(userId, item) {
  const newDoc = await addDoc(itemsCollection(userId), item);

  return newDoc.id;
}
