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
import type { Subscription } from '../../types';

const COLLECTION_NAME = 'subscriptions';

export const subscriptionService = {
  // Create subscription
  create: async (subscriptionData: Omit<Subscription, 'id' | 'createdAt'>): Promise<Subscription> => {
    const subscriptionRef = doc(collection(db, COLLECTION_NAME));
    const newSubscription: Subscription = {
      id: subscriptionRef.id,
      ...subscriptionData,
      createdAt: new Date().toISOString(),
    };
    await setDoc(subscriptionRef, {
      ...newSubscription,
      createdAt: serverTimestamp(),
      endDate: subscriptionData.endDate ? new Date(subscriptionData.endDate) : null,
    });
    return newSubscription;
  },

  // Get subscription by ID
  getById: async (subscriptionId: string): Promise<Subscription | null> => {
    const subscriptionRef = doc(db, COLLECTION_NAME, subscriptionId);
    const subscriptionSnap = await getDoc(subscriptionRef);
    
    if (!subscriptionSnap.exists()) {
      return null;
    }
    
    const data = subscriptionSnap.data();
    return {
      id: subscriptionSnap.id,
      ...data,
      startDate: data.startDate?.toDate?.()?.toISOString() || data.startDate,
      endDate: data.endDate?.toDate?.()?.toISOString() || data.endDate,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
    } as Subscription;
  },

  // Get subscription by franchise
  getByFranchise: async (franchiseId: string): Promise<Subscription | null> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('franchiseId', '==', franchiseId),
      where('status', '==', 'active')
    );
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const doc = querySnapshot.docs[0];
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      startDate: data.startDate?.toDate?.()?.toISOString() || data.startDate,
      endDate: data.endDate?.toDate?.()?.toISOString() || data.endDate,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
    } as Subscription;
  },

  // Update subscription
  update: async (subscriptionId: string, updates: Partial<Subscription>): Promise<void> => {
    const subscriptionRef = doc(db, COLLECTION_NAME, subscriptionId);
    const updateData: any = { ...updates };
    
    if (updates.endDate) {
      updateData.endDate = new Date(updates.endDate);
    }
    
    await updateDoc(subscriptionRef, updateData);
  },

  // Get all subscriptions (for super admin)
  getAll: async (): Promise<Subscription[]> => {
    const q = query(collection(db, COLLECTION_NAME));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        startDate: data.startDate?.toDate?.()?.toISOString() || data.startDate,
        endDate: data.endDate?.toDate?.()?.toISOString() || data.endDate,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
      };
    }) as Subscription[];
  },

  // Cancel subscription
  cancel: async (subscriptionId: string): Promise<void> => {
    const subscriptionRef = doc(db, COLLECTION_NAME, subscriptionId);
    await updateDoc(subscriptionRef, {
      status: 'cancelled',
    });
  },
};

