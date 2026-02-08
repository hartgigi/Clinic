import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { User } from '../../types';

const COLLECTION_NAME = 'users';

export const userService = {
  // Create user document
  create: async (userId: string, userData: Omit<User, 'id' | 'createdAt'>): Promise<User> => {
    const userRef = doc(db, COLLECTION_NAME, userId);
    const newUser: User = {
      id: userId,
      ...userData,
      createdAt: new Date().toISOString(),
    };
    await setDoc(userRef, {
      ...newUser,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newUser;
  },

  // Get user by ID
  getById: async (userId: string): Promise<User | null> => {
    const userRef = doc(db, COLLECTION_NAME, userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      return null;
    }
    
    const data = userSnap.data();
    return {
      id: userSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
      lastLoginAt: data.lastLoginAt?.toDate?.()?.toISOString() || data.lastLoginAt,
    } as User;
  },

  // Update user
  update: async (userId: string, updates: Partial<User>): Promise<void> => {
    const userRef = doc(db, COLLECTION_NAME, userId);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  // Get users by franchise
  getByFranchise: async (franchiseId: string): Promise<User[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('franchiseId', '==', franchiseId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || doc.data().createdAt,
    })) as User[];
  },

  // Get users by branch
  getByBranch: async (branchId: string): Promise<User[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('branchId', '==', branchId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || doc.data().createdAt,
    })) as User[];
  },

  // Update last login
  updateLastLogin: async (userId: string): Promise<void> => {
    const userRef = doc(db, COLLECTION_NAME, userId);
    await updateDoc(userRef, {
      lastLoginAt: serverTimestamp(),
    });
  },
};


