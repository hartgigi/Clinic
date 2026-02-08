import {
  collection,
  doc,
  getDoc,
  setDoc,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { Message } from '../../types';

const COLLECTION_NAME = 'messages';

export const messageService = {
  // Create message
  create: async (messageData: Omit<Message, 'id' | 'timestamp' | 'createdAt'>): Promise<Message> => {
    const messageRef = doc(collection(db, COLLECTION_NAME));
    const now = new Date().toISOString();
    const newMessage: Message = {
      id: messageRef.id,
      ...messageData,
      timestamp: now,
      createdAt: now,
    };
    
    // Remove undefined fields before saving to Firestore
    const firestoreData: any = {
      conversationId: newMessage.conversationId,
      sender: newMessage.sender,
      content: newMessage.content,
      timestamp: serverTimestamp(),
      createdAt: serverTimestamp(),
    };
    
    if (newMessage.branchId) {
      firestoreData.branchId = newMessage.branchId;
    }
    
    if (newMessage.agentType) {
      firestoreData.agentType = newMessage.agentType;
    }
    
    if (newMessage.metadata) {
      firestoreData.metadata = newMessage.metadata;
    }
    
    await setDoc(messageRef, firestoreData);
    return newMessage;
  },

  // Get message by ID
  getById: async (messageId: string): Promise<Message | null> => {
    const messageRef = doc(db, COLLECTION_NAME, messageId);
    const messageSnap = await getDoc(messageRef);
    
    if (!messageSnap.exists()) {
      return null;
    }
    
    const data = messageSnap.data();
    return {
      id: messageSnap.id,
      ...data,
      timestamp: data.timestamp?.toDate?.()?.toISOString() || data.timestamp,
    } as Message;
  },

  // Get messages by conversation
  getByConversation: async (
    conversationId: string,
    limitCount?: number
  ): Promise<Message[]> => {
    let q = query(
      collection(db, COLLECTION_NAME),
      where('conversationId', '==', conversationId),
      orderBy('timestamp', 'asc') // Oldest first for chat display
    );

    if (limitCount) {
      q = query(q, limit(limitCount));
    }

    const querySnapshot = await getDocs(q);
    const messages = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        timestamp: data.timestamp?.toDate?.()?.toISOString() || data.timestamp,
        createdAt: data.timestamp?.toDate?.()?.toISOString() || data.timestamp || data.createdAt,
      };
    }) as Message[];
    
    return messages;
  },
};

