import { collection, doc, setDoc, deleteDoc, query, where, onSnapshot } from 'firebase/firestore';
import { db, auth } from './auth';
import { Contact } from '../types';

export const subscribeToContacts = (callback: (contacts: Contact[]) => void) => {
  const userId = auth.currentUser?.uid;
  if (!userId) {
    callback([]);
    return () => {};
  }

  const q = query(collection(db, 'contacts'), where('userId', '==', userId));
  return onSnapshot(q, (snapshot) => {
    const contacts: Contact[] = [];
    snapshot.forEach((doc) => {
      contacts.push({ id: doc.id, ...doc.data() } as Contact);
    });
    // Sort by createdAt descending
    contacts.sort((a, b) => b.createdAt - a.createdAt);
    callback(contacts);
  }, (error) => {
    console.error("Firestore error:", error);
  });
};

export const saveContact = async (contactData: Omit<Contact, 'id'>, id?: string) => {
  const userId = auth.currentUser?.uid;
  if (!userId) throw new Error('Not authenticated');

  const contactId = id || crypto.randomUUID();
  
  await setDoc(doc(db, 'contacts', contactId), {
    ...contactData,
    userId,
  });
};

export const deleteContact = async (id: string) => {
  const userId = auth.currentUser?.uid;
  if (!userId) throw new Error('Not authenticated');

  await deleteDoc(doc(db, 'contacts', id));
};
