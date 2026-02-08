import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AppLayout } from '../../components/Layout/AppLayout';
import { useAuth } from '../../contexts/AuthContext';
import { agentService, branchService, clinicService } from '../../services/firestore';
import type { AgentConfig, AgentType, AgentTone } from '../../types';

export const AgentsPage = () => {
  const [selectedBranch, setSelectedBranch] = useState<string>('all');
  const [agents, setAgents] = useState<AgentConfig[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { userData } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      if (!userData) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Fetch branches based on user role
        let branchList: any[] = [];
        if (userData.role === 'super_admin') {
          // Super admin sees all branches
          branchList = await branchService.getAll();
        } else if (userData.role === 'franchise_owner' && userData.franchiseId) {
          // Franchise owner sees all branches in their franchise
          const clinics = await clinicService.getAll(userData.franchiseId);
          for (const clinic of clinics) {
            const branches = await branchService.getAll(clinic.id);
            branchList.push(...branches);
          }
        } else if (userData.branchId) {
          // Branch admin sees only their branch
          const branch = await branchService.getById(userData.branchId);
          if (branch) branchList = [branch];
        } else if (userData.clinicId) {
          // Clinic level
          branchList = await branchService.getAll(userData.clinicId);
        }

        setBranches(branchList);

        // Fetch agents
        if (branchList.length > 0) {
          const branchId = selectedBranch === 'all' 
            ? (userData.branchId || branchList[0]?.id)
            : selectedBranch;

          if (branchId) {
            const agentsData = await agentService.getByBranch(branchId);
          setAgents(agentsData);
          }
        } else {
          setAgents([]);
        }
      } catch (error) {
        console.error('Error fetching agents:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userData, selectedBranch]);

  const toggleAgent = async (agentId: string, currentEnabled: boolean) => {
    try {
      await agentService.toggle(agentId, !currentEnabled);
      setAgents(agents.map(agent => 
        agent.id === agentId ? { ...agent, enabled: !currentEnabled } : agent
      ));
    } catch (error) {
      console.error('Error toggling agent:', error);
    }
  };

  const agentLabels: Record<AgentType, { name: string; description: string; icon: string }> = {
    general: {
      name: 'ตอบคำถามทั่วไป',
      description: 'ตอบคำถามเกี่ยวกับบริการ ราคา และข้อมูลคลินิค',
      icon: '💬',
    },
    followup: {
      name: 'Follow-up',
      description: 'ติดตามลูกค้าที่ยังไม่ได้จองนัด',
      icon: '📞',
    },
    postcare: {
      name: 'Post-care',
      description: 'ติดตามหลังทำบริการ',
      icon: '❤️',
    },
    promotion: {
      name: 'ส่งโปรโมชัน',
      description: 'ส่งโปรโมชันและข่าวสารให้ลูกค้า',
      icon: '🎁',
    },
    summary: {
      name: 'สรุปรายวัน',
      description: 'สรุปสถิติและข้อมูลสำคัญให้ทีม',
      icon: '📊',
    },
    insight: {
      name: 'Market Insight',
      description: 'วิเคราะห์ข้อมูลและให้คำแนะนำ',
      icon: '💡',
    },
  };

  const toneLabels: Record<AgentTone, string> = {
    friendly: 'เป็นกันเอง',
    formal: 'สุภาพ',
    casual: 'สบาย ๆ',
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
        >
          <div>
            <h1 className="text-2xl font-bold text-gray-900">ตั้งค่า AI Agent</h1>
            <p className="text-gray-600 mt-1">จัดการและปรับแต่ง AI Agent แต่ละตัว</p>
          </div>
          {branches.length > 1 && (
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">ทุกสาขา</option>
              {branches.map(branch => (
                <option key={branch.id} value={branch.id}>{branch.name}</option>
              ))}
            </select>
          )}
        </motion.div>

        {/* Agents List */}
        <div className="grid grid-cols-1 gap-6">
          {agents.map((agent, index) => {
            const agentInfo = agentLabels[agent.agentType];
            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-6 rounded-xl shadow-soft border border-gray-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">{agentInfo.icon}</div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {agentInfo.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">{agentInfo.description}</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agent.enabled}
                      onChange={() => toggleAgent(agent.id, agent.enabled)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>

                {agent.enabled && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-6 space-y-4 border-t pt-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tone (โทนการตอบ)
                        </label>
                        <select
                          value={agent.tone}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        >
                          {Object.entries(toneLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Follow-up Delay (ชั่วโมง)
                        </label>
                        <input
                          type="number"
                          value={agent.settings.followUpDelay}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Office Hours (เวลาทำงาน)
                      </label>
                      <div className="space-y-2">
                        {Object.entries(agent.officeHours || {}).map(([day, hours]: [string, any]) => (
                          <div key={day} className="flex items-center gap-2">
                            <span className="w-24 text-sm text-gray-600 capitalize">{day}</span>
                            {hours.closed ? (
                              <span className="text-sm text-gray-500">ปิด</span>
                            ) : (
                              <span className="text-sm text-gray-900">
                                {hours.open} - {hours.close}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={agent.settings.autoReply}
                        className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <label className="text-sm text-gray-700">Auto Reply</label>
                    </div>

                    <button className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                      บันทึกการตั้งค่า
                    </button>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        {agents.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-white rounded-xl border border-gray-200"
          >
            <p className="text-gray-500">ไม่พบ AI Agents</p>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
};
