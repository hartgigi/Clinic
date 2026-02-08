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
import type { Clinic } from '../../types';

const COLLECTION_NAME = 'clinics';

export const clinicService = {
  // Create clinic
  create: async (clinicData: Omit<Clinic, 'id' | 'createdAt' | 'updatedAt'>): Promise<Clinic> => {
    const clinicRef = doc(collection(db, COLLECTION_NAME));
    const newClinic: Clinic = {
      id: clinicRef.id,
      ...clinicData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(clinicRef, {
      ...newClinic,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newClinic;
  },

  // Get clinic by ID
  getById: async (clinicId: string): Promise<Clinic | null> => {
    const clinicRef = doc(db, COLLECTION_NAME, clinicId);
    const clinicSnap = await getDoc(clinicRef);
    
    if (!clinicSnap.exists()) {
      return null;
    }
    
    const data = clinicSnap.data();
    return {
      id: clinicSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
      updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
    } as Clinic;
  },

  // Get all clinics
  getAll: async (franchiseId?: string): Promise<Clinic[]> => {
    let q;
    if (franchiseId) {
      q = query(
        collection(db, COLLECTION_NAME),
        where('franchiseId', '==', franchiseId)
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
    }) as Clinic[];
  },

  // Update clinic
  update: async (clinicId: string, updates: Partial<Clinic>): Promise<void> => {
    const clinicRef = doc(db, COLLECTION_NAME, clinicId);
    await updateDoc(clinicRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  // Delete clinic
  delete: async (clinicId: string): Promise<void> => {
    const clinicRef = doc(db, COLLECTION_NAME, clinicId);
    await deleteDoc(clinicRef);
  },
};


