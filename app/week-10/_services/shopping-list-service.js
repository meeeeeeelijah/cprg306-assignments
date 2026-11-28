import { db } from '../_utils/firebase';
import { addDoc, collection, getDocs, query } from 'firebase/firestore';

export async function getItems(userId) {
  const itemsCollection = collection(db, 'users', userId, 'items');
  const snapshot = await getDocs(query(itemsCollection));

  return snapshot.docs.map((itemDoc) => ({
    id: itemDoc.id,
    ...itemDoc.data(),
  }));
}

export async function addItem(userId, item) {
  const itemsCollection = collection(db, 'users', userId, 'items');
  const newItem = await addDoc(itemsCollection, item);

  return newItem.id;
}