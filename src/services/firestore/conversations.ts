import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { Conversation, ConversationStatus } from '../../types';

const COLLECTION_NAME = 'conversations';

export const conversationService = {
  // Create conversation
  create: async (conversationData: Omit<Conversation, 'id' | 'createdAt'>): Promise<Conversation> => {
    const conversationRef = doc(collection(db, COLLECTION_NAME));
    const newConversation: Conversation = {
      id: conversationRef.id,
      ...conversationData,
      createdAt: new Date().toISOString(),
    };
    await setDoc(conversationRef, {
      ...newConversation,
      createdAt: serverTimestamp(),
      lastMessageAt: serverTimestamp(),
    });
    return newConversation;
  },

  // Get conversation by ID
  getById: async (conversationId: string): Promise<Conversation | null> => {
    const conversationRef = doc(db, COLLECTION_NAME, conversationId);
    const conversationSnap = await getDoc(conversationRef);
    
    if (!conversationSnap.exists()) {
      return null;
    }
    
    const data = conversationSnap.data();
    return {
      id: conversationSnap.id,
      ...data,
      lastMessageAt: data.lastMessageAt?.toDate?.()?.toISOString() || data.lastMessageAt,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
    } as Conversation;
  },

  // Get conversations by branch
  getByBranch: async (
    branchId: string,
    status?: ConversationStatus | 'all',
    limitCount?: number
  ): Promise<Conversation[]> => {
    try {
      let q = query(
        collection(db, COLLECTION_NAME),
        where('branchId', '==', branchId),
        orderBy('lastMessageAt', 'desc')
      );

      if (status && status !== 'all') {
        q = query(
          collection(db, COLLECTION_NAME),
          where('branchId', '==', branchId),
          where('status', '==', status),
          orderBy('lastMessageAt', 'desc')
        );
      }

      if (limitCount) {
        q = query(q, limit(limitCount));
      }

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          lastMessageAt: data.lastMessageAt?.toDate?.()?.toISOString() || data.lastMessageAt,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
        };
      }) as Conversation[];
    } catch (err: any) {
      // Fallback: if index is not ready, query without orderBy
      if (err.code === 'failed-precondition' || err.message?.includes('index')) {
        console.warn('Index not ready, using fallback query without orderBy');
        let q = query(
          collection(db, COLLECTION_NAME),
          where('branchId', '==', branchId)
        );

        if (status && status !== 'all') {
          q = query(
            collection(db, COLLECTION_NAME),
            where('branchId', '==', branchId),
            where('status', '==', status)
          );
        }

        if (limitCount) {
          q = query(q, limit(limitCount));
        }

        const querySnapshot = await getDocs(q);
        const results = querySnapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            lastMessageAt: data.lastMessageAt?.toDate?.()?.toISOString() || data.lastMessageAt,
            createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          };
        }) as Conversation[];
        
        // Sort manually
        return results.sort((a, b) => {
          const dateA = new Date(a.lastMessageAt).getTime();
          const dateB = new Date(b.lastMessageAt).getTime();
          return dateB - dateA;
        });
      }
      throw err;
    }
  },

  // Update conversation status
  updateStatus: async (conversationId: string, status: ConversationStatus): Promise<void> => {
    const conversationRef = doc(db, COLLECTION_NAME, conversationId);
    await updateDoc(conversationRef, {
      status,
      updatedAt: serverTimestamp(),
    });
  },

  // Update last message time
  updateLastMessageAt: async (conversationId: string): Promise<void> => {
    const conversationRef = doc(db, COLLECTION_NAME, conversationId);
    await updateDoc(conversationRef, {
      lastMessageAt: serverTimestamp(),
    });
  },

  // Get conversations by customer
  getByCustomer: async (customerId: string): Promise<Conversation[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('customerId', '==', customerId),
      orderBy('lastMessageAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        lastMessageAt: data.lastMessageAt?.toDate?.()?.toISOString() || data.lastMessageAt,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
      };
    }) as Conversation[];
  },

  // Get all conversations (for super admin)
  getAll: async (): Promise<Conversation[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('lastMessageAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        lastMessageAt: data.lastMessageAt?.toDate?.()?.toISOString() || data.lastMessageAt,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
      };
    }) as Conversation[];
  },
};

