import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AppLayout } from '../../components/Layout/AppLayout';
import { useAuth } from '../../contexts/AuthContext';
import { 
  conversationService, 
  customerService, 
  messageService,
  branchService,
  clinicService,
} from '../../services/firestore';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export const ReportsPage = () => {
  const { userData } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState<'7days' | '30days' | '90days' | 'custom'>('30days');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    fetchReportData();
  }, [userData, selectedPeriod, startDate, endDate]);

  const fetchReportData = async () => {
    if (!userData) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      let allConversations: any[] = [];
      let allCustomers: any[] = [];
      let allMessages: any[] = [];

      // Fetch data based on user role
      if (userData.role === 'super_admin') {
        allConversations = await conversationService.getAll();
        allCustomers = await customerService.getAll();
      } else if (userData.role === 'franchise_owner' && userData.franchiseId) {
        const clinics = await clinicService.getAll(userData.franchiseId);
        for (const clinic of clinics) {
          const branches = await branchService.getAll(clinic.id);
          for (const branch of branches) {
            const convs = await conversationService.getByBranch(branch.id);
            const custs = await customerService.getByBranch(branch.id);
            allConversations.push(...convs);
            allCustomers.push(...custs);
          }
        }
      } else if (userData.branchId) {
        allConversations = await conversationService.getByBranch(userData.branchId);
        allCustomers = await customerService.getByBranch(userData.branchId);
      }

      // Get date range
      const now = new Date();
      let start: Date;
      let end: Date = now;

      if (selectedPeriod === '7days') {
        start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      } else if (selectedPeriod === '30days') {
        start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      } else if (selectedPeriod === '90days') {
        start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      } else {
        start = startDate ? new Date(startDate) : new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        end = endDate ? new Date(endDate) : now;
      }

      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);

      // Filter by date range
      const filteredConversations = allConversations.filter(conv => {
        const convDate = new Date(conv.createdAt);
        return convDate >= start && convDate <= end;
      });

      const filteredCustomers = allCustomers.filter(customer => {
        const customerDate = new Date(customer.createdAt);
        return customerDate >= start && customerDate <= end;
      });

      // Get messages for conversations
      for (const conv of filteredConversations.slice(0, 100)) {
        try {
          const messages = await messageService.getByConversation(conv.id);
          allMessages.push(...messages);
        } catch (err) {
          console.warn('Could not fetch messages:', err);
        }
      }

      // Calculate stats
      const channelCounts: Record<string, number> = {};
      const statusCounts: Record<string, number> = {};
      const dailyData: Record<string, { conversations: number; customers: number; bookings: number }> = {};

      filteredConversations.forEach(conv => {
        channelCounts[conv.channel] = (channelCounts[conv.channel] || 0) + 1;
        statusCounts[conv.status] = (statusCounts[conv.status] || 0) + 1;

        const date = new Date(conv.createdAt).toISOString().split('T')[0];
        if (!dailyData[date]) {
          dailyData[date] = { conversations: 0, customers: 0, bookings: 0 };
        }
        dailyData[date].conversations++;
        if (conv.status === 'booked') {
          dailyData[date].bookings++;
        }
      });

      filteredCustomers.forEach(customer => {
        const date = new Date(customer.createdAt).toISOString().split('T')[0];
        if (dailyData[date]) {
          dailyData[date].customers++;
        }
      });

      const aiMessages = allMessages.filter(m => m.sender === 'ai').length;
      const userMessages = allMessages.filter(m => m.sender === 'user').length;
      const bookedAppointments = filteredConversations.filter(c => c.status === 'booked').length;
      const conversionRate = filteredConversations.length > 0
        ? (bookedAppointments / filteredConversations.length) * 100
        : 0;

      setReportData({
        totalConversations: filteredConversations.length,
        totalCustomers: filteredCustomers.length,
        totalMessages: allMessages.length,
        aiMessages,
        userMessages,
        bookedAppointments,
        conversionRate,
        channelCounts,
        statusCounts,
        dailyData: Object.entries(dailyData)
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([date, data]) => ({ date, ...data })),
      });
    } catch (err) {
      console.error('Error fetching report data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!reportData) return;
    
    const csv = [
      ['รายงานการใช้งาน', ''],
      ['ช่วงเวลา', `${selectedPeriod}`],
      ['แชททั้งหมด', reportData.totalConversations],
      ['ลูกค้าใหม่', reportData.totalCustomers],
      ['ข้อความทั้งหมด', reportData.totalMessages],
      ['ข้อความ AI', reportData.aiMessages],
      ['ข้อความ User', reportData.userMessages],
      ['นัดหมายที่จอง', reportData.bookedAppointments],
      ['อัตราการแปลง', `${reportData.conversionRate.toFixed(2)}%`],
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">กำลังโหลดรายงาน...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!reportData) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">ไม่พบข้อมูล</p>
        </div>
      </AppLayout>
    );
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">รายงานและสถิติ</h1>
              <p className="text-gray-600 mt-1">วิเคราะห์ข้อมูลการใช้งานระบบ</p>
            </div>
            <div className="flex gap-3">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value as any)}
                className="px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option value="7days">7 วันล่าสุด</option>
                <option value="30days">30 วันล่าสุด</option>
                <option value="90days">90 วันล่าสุด</option>
                <option value="custom">กำหนดเอง</option>
              </select>
              {selectedPeriod === 'custom' && (
                <>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </>
              )}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleExport}
                className="px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-semibold flex items-center gap-2"
              >
                <span>📥</span>
                <span>ส่งออก</span>
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'แชททั้งหมด', value: reportData.totalConversations, color: 'blue' },
            { label: 'ลูกค้าใหม่', value: reportData.totalCustomers, color: 'green' },
            { label: 'นัดหมายที่จอง', value: reportData.bookedAppointments, color: 'amber' },
            { label: 'อัตราการแปลง', value: `${reportData.conversionRate.toFixed(1)}%`, color: 'purple' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-gradient-to-br from-${stat.color}-50 to-${stat.color}-100 p-6 rounded-2xl border border-${stat.color}-200`}
            >
              <div className="text-sm text-gray-600 mb-2">{stat.label}</div>
              <div className={`text-3xl font-bold text-${stat.color}-900`}>{stat.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Trends */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">แนวโน้มรายวัน</h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={reportData.dailyData}>
                <defs>
                  <linearGradient id="colorConversations" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="conversations"
                  stroke="#3b82f6"
                  fillOpacity={1}
                  fill="url(#colorConversations)"
                  name="แชท"
                />
                <Area
                  type="monotone"
                  dataKey="customers"
                  stroke="#10b981"
                  fillOpacity={1}
                  fill="url(#colorConversations)"
                  name="ลูกค้า"
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Channel Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">การกระจายช่องทาง</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={Object.entries(reportData.channelCounts).map(([name, value]) => ({ name, value }))}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {Object.entries(reportData.channelCounts).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Status Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">สถานะแชท</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.entries(reportData.statusCounts).map(([name, value]) => ({ name, value }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Messages Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">การกระจายข้อความ</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'AI', value: reportData.aiMessages },
                    { name: 'User', value: reportData.userMessages },
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill="#3b82f6" />
                  <Cell fill="#10b981" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
};


