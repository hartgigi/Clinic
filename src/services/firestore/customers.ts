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
import type { Customer } from '../../types';

const COLLECTION_NAME = 'customers';

export const customerService = {
  // Create customer
  create: async (customerData: Omit<Customer, 'id' | 'createdAt' | 'lastContactAt'>): Promise<Customer> => {
    const customerRef = doc(collection(db, COLLECTION_NAME));
    const newCustomer: Customer = {
      id: customerRef.id,
      ...customerData,
      createdAt: new Date().toISOString(),
      lastContactAt: new Date().toISOString(),
    };
    await setDoc(customerRef, {
      ...newCustomer,
      createdAt: serverTimestamp(),
      lastContactAt: serverTimestamp(),
    });
    return newCustomer;
  },

  // Get customer by ID
  getById: async (customerId: string): Promise<Customer | null> => {
    const customerRef = doc(db, COLLECTION_NAME, customerId);
    const customerSnap = await getDoc(customerRef);
    
    if (!customerSnap.exists()) {
      return null;
    }
    
    const data = customerSnap.data();
    return {
      id: customerSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
      lastContactAt: data.lastContactAt?.toDate?.()?.toISOString() || data.lastContactAt,
    } as Customer;
  },

  // Get customers by branch
  getByBranch: async (branchId: string): Promise<Customer[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('branchId', '==', branchId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
        lastContactAt: data.lastContactAt?.toDate?.()?.toISOString() || data.lastContactAt,
      };
    }) as Customer[];
  },

  // Update customer
  update: async (customerId: string, updates: Partial<Customer>): Promise<void> => {
    const customerRef = doc(db, COLLECTION_NAME, customerId);
    await updateDoc(customerRef, updates);
  },

  // Update last contact
  updateLastContact: async (customerId: string): Promise<void> => {
    const customerRef = doc(db, COLLECTION_NAME, customerId);
    await updateDoc(customerRef, {
      lastContactAt: serverTimestamp(),
    });
  },

  // Get all customers (for super admin)
  getAll: async (): Promise<Customer[]> => {
    const q = query(collection(db, COLLECTION_NAME));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
        lastContactAt: data.lastContactAt?.toDate?.()?.toISOString() || data.lastContactAt,
      };
    }) as Customer[];
  },
};

