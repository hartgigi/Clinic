import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { AgentConfig } from '../../types';

const COLLECTION_NAME = 'agents';

export const agentService = {
  // Create agent config
  create: async (agentData: Omit<AgentConfig, 'id'>): Promise<AgentConfig> => {
    const agentRef = doc(collection(db, COLLECTION_NAME));
    const newAgent: AgentConfig = {
      id: agentRef.id,
      ...agentData,
    };
    await setDoc(agentRef, newAgent);
    return newAgent;
  },

  // Get agent by ID
  getById: async (agentId: string): Promise<AgentConfig | null> => {
    const agentRef = doc(db, COLLECTION_NAME, agentId);
    const agentSnap = await getDoc(agentRef);
    
    if (!agentSnap.exists()) {
      return null;
    }
    
    return {
      id: agentSnap.id,
      ...agentSnap.data(),
    } as AgentConfig;
  },

  // Get agents by branch
  getByBranch: async (branchId: string): Promise<AgentConfig[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('branchId', '==', branchId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as AgentConfig[];
  },

  // Update agent
  update: async (agentId: string, updates: Partial<AgentConfig>): Promise<void> => {
    const agentRef = doc(db, COLLECTION_NAME, agentId);
    await updateDoc(agentRef, updates);
  },

  // Toggle agent enabled
  toggle: async (agentId: string, enabled: boolean): Promise<void> => {
    const agentRef = doc(db, COLLECTION_NAME, agentId);
    await updateDoc(agentRef, { enabled });
  },
};

