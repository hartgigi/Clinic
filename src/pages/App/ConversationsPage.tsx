import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/Layout/AppLayout';
import { useAuth } from '../../contexts/AuthContext';
import { conversationService, customerService, clinicService, branchService } from '../../services/firestore';
import type { Conversation, ConversationStatus } from '../../types';

export const ConversationsPage = () => {
  const [selectedStatus, setSelectedStatus] = useState<ConversationStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [customers, setCustomers] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const { userData } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!userData) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        let allConversations: any[] = [];
        let allCustomers: any[] = [];

        // Fetch data based on user role
        if (userData.role === 'super_admin') {
          // Super admin sees everything
          allConversations = await conversationService.getAll();
          allCustomers = await customerService.getAll();
        } else if (userData.role === 'franchise_owner' && userData.franchiseId) {
          // Franchise owner sees all branches in their franchise
          const clinics = await clinicService.getAll(userData.franchiseId);
          
          // Get all branches in those clinics
          const allBranches: any[] = [];
          for (const clinic of clinics) {
            const branches = await branchService.getAll(clinic.id);
            allBranches.push(...branches);
          }
          
          // Get conversations and customers for all branches
          for (const branch of allBranches) {
            const convs = await conversationService.getByBranch(branch.id);
            const custs = await customerService.getByBranch(branch.id);
            allConversations.push(...convs);
            allCustomers.push(...custs);
          }
        } else if (userData.role === 'branch_admin' && userData.branchId) {
          // Branch admin sees only their branch
          allConversations = await conversationService.getByBranch(
            userData.branchId,
            selectedStatus === 'all' ? undefined : selectedStatus
          );
          allCustomers = await customerService.getByBranch(userData.branchId);
        } else if (userData.branchId) {
          // Fallback: if user has branchId, use it
          allConversations = await conversationService.getByBranch(
            userData.branchId,
            selectedStatus === 'all' ? undefined : selectedStatus
          );
          allCustomers = await customerService.getByBranch(userData.branchId);
        }

        // Filter by status if needed (for super_admin and franchise_owner)
        if (selectedStatus !== 'all' && (userData.role === 'super_admin' || userData.role === 'franchise_owner')) {
          allConversations = allConversations.filter(conv => conv.status === selectedStatus);
        }

        setConversations(allConversations);

        // Create customers map
        const customersMap: Record<string, any> = {};
        allCustomers.forEach(customer => {
          customersMap[customer.id] = customer;
        });
        setCustomers(customersMap);
      } catch (error) {
        console.error('Error fetching conversations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userData, selectedStatus]);

  const filteredConversations = conversations.filter((conv) => {
    if (selectedStatus !== 'all' && conv.status !== selectedStatus) return false;
    if (searchQuery) {
      const customer = customers[conv.customerId];
      const searchLower = searchQuery.toLowerCase();
      return (
        customer?.name?.toLowerCase().includes(searchLower) ||
        customer?.phone?.includes(searchQuery) ||
        customer?.email?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const statusLabels: Record<ConversationStatus, string> = {
    new: 'ใหม่',
    following: 'กำลังติดตาม',
    booked: 'จองแล้ว',
    done: 'เสร็จสิ้น',
  };

  const channelIcons: Record<string, string> = {
    web: '🌐',
    line: '💬',
    facebook: '📘',
    instagram: '📷',
    tiktok: '🎵',
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'เมื่อสักครู่';
    if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
    if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
    if (days < 7) return `${days} วันที่แล้ว`;
    return date.toLocaleDateString('th-TH');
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
            <h1 className="text-2xl font-bold text-gray-900">การสนทนา</h1>
            <p className="text-gray-600 mt-1">จัดการแชททั้งหมด</p>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-xl shadow-soft border border-gray-200"
        >
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="ค้นหาแชท..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {(['all', 'new', 'following', 'booked', 'done'] as const).map((status) => (
                <motion.button
                  key={status}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedStatus(status)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedStatus === status
                      ? 'bg-primary-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status === 'all' ? 'ทั้งหมด' : statusLabels[status]}
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Conversations List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-soft border border-gray-200 overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ลูกค้า
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ช่องทาง
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    สถานะ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    แชทล่าสุด
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    การจัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredConversations.map((conversation, index) => {
                  const customer = customers[conversation.customerId];
                  return (
                    <motion.tr
                      key={conversation.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold">
                            {customer?.name?.[0] || 'C'}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {customer?.name || `ลูกค้า #${conversation.customerId.slice(-6)}`}
                            </div>
                            <div className="text-sm text-gray-500">
                              {formatDate(conversation.createdAt)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-2xl">{channelIcons[conversation.channel] || '💬'}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            conversation.status === 'new'
                              ? 'bg-blue-100 text-blue-800'
                              : conversation.status === 'following'
                              ? 'bg-yellow-100 text-yellow-800'
                              : conversation.status === 'booked'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {statusLabels[conversation.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(conversation.lastMessageAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => navigate(`/app/conversations/${conversation.id}`)}
                          className="text-primary-600 hover:text-primary-900 font-semibold"
                        >
                          ดูรายละเอียด →
                        </button>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>

        {filteredConversations.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-white rounded-xl border border-gray-200"
          >
            <p className="text-gray-500">ไม่พบแชท</p>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
};
