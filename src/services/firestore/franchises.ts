import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { Franchise } from '../../types';

const COLLECTION_NAME = 'franchises';

export const franchiseService = {
  // Create franchise
  create: async (franchiseData: Omit<Franchise, 'id' | 'createdAt' | 'updatedAt'>): Promise<Franchise> => {
    const franchiseRef = doc(collection(db, COLLECTION_NAME));
    const newFranchise: Franchise = {
      id: franchiseRef.id,
      ...franchiseData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(franchiseRef, {
      ...newFranchise,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newFranchise;
  },

  // Get franchise by ID
  getById: async (franchiseId: string): Promise<Franchise | null> => {
    const franchiseRef = doc(db, COLLECTION_NAME, franchiseId);
    const franchiseSnap = await getDoc(franchiseRef);
    
    if (!franchiseSnap.exists()) {
      return null;
    }
    
    const data = franchiseSnap.data();
    return {
      id: franchiseSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
      updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
    } as Franchise;
  },

  // Get all franchises
  getAll: async (): Promise<Franchise[]> => {
    const q = query(collection(db, COLLECTION_NAME));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
      };
    }) as Franchise[];
  },

  // Get franchises by owner
  getByOwner: async (ownerId: string): Promise<Franchise[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('ownerId', '==', ownerId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
      };
    }) as Franchise[];
  },

  // Update franchise
  update: async (franchiseId: string, updates: Partial<Franchise>): Promise<void> => {
    const franchiseRef = doc(db, COLLECTION_NAME, franchiseId);
    await updateDoc(franchiseRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  // Delete franchise
  delete: async (franchiseId: string): Promise<void> => {
    const franchiseRef = doc(db, COLLECTION_NAME, franchiseId);
    await deleteDoc(franchiseRef);
  },
};


