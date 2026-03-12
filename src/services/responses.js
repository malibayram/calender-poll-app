import {
    addDoc,
    collection,
    doc,
    getDocs,
    onSnapshot,
    query,
    serverTimestamp,
    updateDoc,
    where,
} from "firebase/firestore";
import { db } from "../firebase/config";

function responsesRef(pollId) {
  return collection(db, "polls", pollId, "responses");
}

export async function submitResponse(pollId, responseData) {
  const docRef = await addDoc(responsesRef(pollId), {
    ...responseData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getResponses(pollId) {
  const snapshot = await getDocs(responsesRef(pollId));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function getResponseByName(pollId, name) {
  const q = query(responsesRef(pollId), where("participantName", "==", name));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() };
}

export async function updateResponse(pollId, responseId, data) {
  const docRef = doc(db, "polls", pollId, "responses", responseId);
  await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
}

export function subscribeToResponses(pollId, callback) {
  return onSnapshot(responsesRef(pollId), (snapshot) => {
    const responses = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(responses);
  });
}
