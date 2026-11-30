import { DevBundlerService } from "next/dist/server/lib/dev-bundler-service";
import {db} from "../_utils/firebase";
import {collection, getDocs, addDoc, query} from "firebase/firestore";

export async function getItems(userId) {
    const items = [];

    const ref = collection(db, "users", userId, "items");
    const q = query(ref);
    const snapshot = await getDocs(q);

    snapshot.forEach((doc) => {
        items.push({id: doc.id, ...doc.data()});
    });

    return items;
}

export async function addItem(userId, item) {
    const ref = collection(db, "users", userId, "items");
    const docRef = await addDoc(ref, item); 
    return docRef.id;
}