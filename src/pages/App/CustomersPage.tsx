import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/Layout/AppLayout';
import { useAuth } from '../../contexts/AuthContext';
import { customerService, conversationService, branchService, clinicService } from '../../services/firestore';
import type { Customer } from '../../types';

export const CustomersPage = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [conversations, setConversations] = useState<Record<string, any[]>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const { userData } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomers();
  }, [userData]);

  const fetchCustomers = async () => {
    if (!userData) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      let allCustomers: Customer[] = [];
      const conversationsMap: Record<string, any[]> = {};

      // Fetch customers based on user role
      if (userData.role === 'super_admin') {
        allCustomers = await customerService.getAll();
      } else if (userData.role === 'franchise_owner' && userData.franchiseId) {
        const clinics = await clinicService.getAll(userData.franchiseId);
        for (const clinic of clinics) {
          const branches = await branchService.getAll(clinic.id);
          for (const branch of branches) {
            const custs = await customerService.getByBranch(branch.id);
            allCustomers.push(...custs);
          }
        }
      } else if (userData.branchId) {
        allCustomers = await customerService.getByBranch(userData.branchId);
      }

      // Fetch conversations for each customer
      for (const customer of allCustomers) {
        try {
          const convs = await conversationService.getByCustomer(customer.id);
          conversationsMap[customer.id] = convs;
        } catch (err) {
          conversationsMap[customer.id] = [];
        }
      }

      setCustomers(allCustomers);
      setConversations(conversationsMap);
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = 
      customer.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.phone?.includes(searchQuery) ||
      customer.email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesChannel = selectedChannel === 'all' || customer.channel === selectedChannel;
    
    return matchesSearch && matchesChannel;
  });

  const channelIcons: Record<string, string> = {
    web: '🌐',
    line: '💬',
    facebook: '📘',
    instagram: '📷',
    tiktok: '🎵',
  };

  const channelLabels: Record<string, string> = {
    web: 'เว็บไซต์',
    line: 'LINE',
    facebook: 'Facebook',
    instagram: 'Instagram',
    tiktok: 'TikTok',
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">กำลังโหลด...</p>
          </div>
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
            <h1 className="text-3xl font-bold text-gray-900">จัดการลูกค้า</h1>
            <p className="text-gray-600 mt-1">ดูและจัดการข้อมูลลูกค้าทั้งหมด</p>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อ, เบอร์โทร, หรืออีเมล..."
                className="w-full px-4 py-3 pl-12 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              />
              <svg
                className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Channel Filter */}
            <select
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value)}
              className="px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            >
              <option value="all">ทุกช่องทาง</option>
              <option value="web">เว็บไซต์</option>
              <option value="line">LINE</option>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
            </select>
          </div>
        </motion.div>

        {/* Customers List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden"
        >
          {filteredCustomers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-primary-50 to-primary-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ลูกค้า
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ข้อมูลติดต่อ
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ช่องทาง
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      แชททั้งหมด
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ติดต่อล่าสุด
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      การจัดการ
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCustomers.map((customer, index) => {
                    const customerConversations = conversations[customer.id] || [];
                    return (
                      <motion.tr
                        key={customer.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                              {customer.name?.[0] || 'C'}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-semibold text-gray-900">
                                {customer.name || `ลูกค้า #${customer.id.slice(-6)}`}
                              </div>
                              <div className="text-xs text-gray-500">
                                สมัครเมื่อ: {formatDate(customer.createdAt)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 space-y-1">
                            {customer.phone && (
                              <div className="flex items-center gap-2">
                                <span>📞</span>
                                <span>{customer.phone}</span>
                              </div>
                            )}
                            {customer.email && (
                              <div className="flex items-center gap-2">
                                <span>✉️</span>
                                <span>{customer.email}</span>
                              </div>
                            )}
                            {!customer.phone && !customer.email && (
                              <span className="text-gray-400">ไม่มีข้อมูล</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{channelIcons[customer.channel] || '💬'}</span>
                            <span className="text-sm font-medium text-gray-700">
                              {channelLabels[customer.channel] || customer.channel}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-semibold">
                            {customerConversations.length} แชท
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(customer.lastContactAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {customerConversations.length > 0 && (
                            <button
                              onClick={() => navigate(`/app/conversations/${customerConversations[0].id}`)}
                              className="text-primary-600 hover:text-primary-900 font-semibold"
                            >
                              ดูแชท →
                            </button>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">ไม่พบลูกค้า</p>
            </div>
          )}
        </motion.div>

        {/* Stats Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl border border-blue-200">
            <div className="text-sm text-blue-700 font-semibold mb-2">ลูกค้าทั้งหมด</div>
            <div className="text-3xl font-bold text-blue-900">{customers.length}</div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl border border-green-200">
            <div className="text-sm text-green-700 font-semibold mb-2">ลูกค้าใหม่วันนี้</div>
            <div className="text-3xl font-bold text-green-900">
              {customers.filter(c => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const customerDate = new Date(c.createdAt);
                return customerDate >= today;
              }).length}
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-2xl border border-purple-200">
            <div className="text-sm text-purple-700 font-semibold mb-2">แชททั้งหมด</div>
            <div className="text-3xl font-bold text-purple-900">
              {Object.values(conversations).reduce((sum, convs) => sum + convs.length, 0)}
            </div>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-6 rounded-2xl border border-amber-200">
            <div className="text-sm text-amber-700 font-semibold mb-2">ช่องทางที่ใช้มากที่สุด</div>
            <div className="text-3xl font-bold text-amber-900">
              {(() => {
                const channelCounts: Record<string, number> = {};
                customers.forEach(c => {
                  channelCounts[c.channel] = (channelCounts[c.channel] || 0) + 1;
                });
                const maxChannel = Object.entries(channelCounts).sort((a, b) => b[1] - a[1])[0];
                return maxChannel ? channelIcons[maxChannel[0]] : '💬';
              })()}
            </div>
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
};


