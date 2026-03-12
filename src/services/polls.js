import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
    where,
} from "firebase/firestore";
import { db } from "../firebase/config";

const POLLS_COLLECTION = "polls";

export async function createPoll(pollData) {
  const docRef = await addDoc(collection(db, POLLS_COLLECTION), {
    ...pollData,
    status: "open",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getPoll(pollId) {
  const docRef = doc(db, POLLS_COLLECTION, pollId);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() };
}

export async function getMyPolls(userId) {
  const q = query(
    collection(db, POLLS_COLLECTION),
    where("organizerId", "==", userId),
    orderBy("createdAt", "desc"),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function updatePoll(pollId, data) {
  const docRef = doc(db, POLLS_COLLECTION, pollId);
  await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
}

export async function closePoll(pollId) {
  return updatePoll(pollId, { status: "closed" });
}

export async function deletePoll(pollId) {
  // Delete all responses first
  const responsesRef = collection(db, POLLS_COLLECTION, pollId, "responses");
  const snapshot = await getDocs(responsesRef);
  const deletePromises = snapshot.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deletePromises);
  // Then delete the poll
  await deleteDoc(doc(db, POLLS_COLLECTION, pollId));
}
