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
import type { Branch } from '../../types';

const COLLECTION_NAME = 'branches';

export const branchService = {
  // Create branch
  create: async (branchData: Omit<Branch, 'id' | 'createdAt' | 'updatedAt'>): Promise<Branch> => {
    const branchRef = doc(collection(db, COLLECTION_NAME));
    const newBranch: Branch = {
      id: branchRef.id,
      ...branchData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(branchRef, {
      ...newBranch,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newBranch;
  },

  // Get branch by ID
  getById: async (branchId: string): Promise<Branch | null> => {
    const branchRef = doc(db, COLLECTION_NAME, branchId);
    const branchSnap = await getDoc(branchRef);
    
    if (!branchSnap.exists()) {
      return null;
    }
    
    const data = branchSnap.data();
    return {
      id: branchSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
      updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
    } as Branch;
  },

  // Get all branches
  getAll: async (clinicId?: string): Promise<Branch[]> => {
    let q;
    if (clinicId) {
      q = query(
        collection(db, COLLECTION_NAME),
        where('clinicId', '==', clinicId)
      );
    } else {
      q = query(collection(db, COLLECTION_NAME));
    }
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
      };
    }) as Branch[];
  },

  // Update branch
  update: async (branchId: string, updates: Partial<Branch>): Promise<void> => {
    const branchRef = doc(db, COLLECTION_NAME, branchId);
    await updateDoc(branchRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  // Delete branch
  delete: async (branchId: string): Promise<void> => {
    const branchRef = doc(db, COLLECTION_NAME, branchId);
    await deleteDoc(branchRef);
  },
};


