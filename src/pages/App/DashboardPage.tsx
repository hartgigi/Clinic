import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/Layout/AppLayout';
import { useAuth } from '../../contexts/AuthContext';
import { 
  conversationService, 
  customerService, 
  branchService, 
  clinicService, 
  franchiseService,
  agentService,
  messageService,
} from '../../services/firestore';
import type { DashboardStats, ChartData, Conversation, Customer } from '../../types';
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

interface ExtendedStats extends DashboardStats {
  totalBranches: number;
  totalAgents: number;
  activeAgents: number;
  avgResponseTime: number;
  conversionRate: number;
  totalMessages: number;
  aiMessages: number;
  userMessages: number;
}

interface DetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const DetailModal = ({ isOpen, onClose, title, children }: DetailModalProps) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
            >
              <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="overflow-y-auto flex-1 p-6">
            {children}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export const DashboardPage = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<'day' | 'week' | 'month'>('week');
  const [selectedScope, setSelectedScope] = useState<'franchise' | 'clinic' | 'branch'>('branch');
  const [stats, setStats] = useState<ExtendedStats | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [channelData, setChannelData] = useState<{ name: string; value: number }[]>([]);
  const [statusData, setStatusData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [recentConversations, setRecentConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [modalData, setModalData] = useState<any>(null);
  const { userData } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!userData) {
        setLoading(false);
        setError('ไม่พบข้อมูลผู้ใช้ กรุณา seed ข้อมูลที่ /admin/seed');
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        let allConversations: any[] = [];
        let allCustomers: any[] = [];
        let allBranches: any[] = [];
        let allAgents: any[] = [];
        let allMessages: any[] = [];

        // Fetch data based on user role
        if (userData.role === 'super_admin') {
          allConversations = await conversationService.getAll();
          allCustomers = await customerService.getAll();
          allBranches = await branchService.getAll();
          
          for (const branch of allBranches) {
            const agents = await agentService.getByBranch(branch.id);
            allAgents.push(...agents);
          }
        } else if (userData.role === 'franchise_owner' && userData.franchiseId) {
          const clinics = await clinicService.getAll(userData.franchiseId);
          
          for (const clinic of clinics) {
            const branches = await branchService.getAll(clinic.id);
            allBranches.push(...branches);
            
            for (const branch of branches) {
              const convs = await conversationService.getByBranch(branch.id);
              const custs = await customerService.getByBranch(branch.id);
              const agents = await agentService.getByBranch(branch.id);
              
              allConversations.push(...convs);
              allCustomers.push(...custs);
              allAgents.push(...agents);
            }
          }
        } else if (userData.role === 'branch_admin' && userData.branchId) {
          allConversations = await conversationService.getByBranch(userData.branchId);
          allCustomers = await customerService.getByBranch(userData.branchId);
          const branch = await branchService.getById(userData.branchId);
          if (branch) allBranches = [branch];
          allAgents = await agentService.getByBranch(userData.branchId);
        } else if (userData.branchId) {
          allConversations = await conversationService.getByBranch(userData.branchId);
          allCustomers = await customerService.getByBranch(userData.branchId);
          const branch = await branchService.getById(userData.branchId);
          if (branch) allBranches = [branch];
          allAgents = await agentService.getByBranch(userData.branchId);
        }

        // Get messages for recent conversations
        const recentConvs = allConversations
          .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime())
          .slice(0, 5);
        
        for (const conv of recentConvs) {
          try {
            const messages = await messageService.getByConversation(conv.id, 10);
            allMessages.push(...messages);
          } catch (err) {
            console.warn('Could not fetch messages for conversation:', conv.id);
          }
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const newConversations = allConversations.filter(conv => {
          const convDate = new Date(conv.createdAt);
          return convDate >= today;
        });

        const activeConversations = allConversations.filter(conv => 
          conv.status === 'following' || conv.status === 'new'
        );

        const bookedAppointments = allConversations.filter(conv => 
          conv.status === 'booked'
        ).length;

        const newCustomers = allCustomers.filter(customer => {
          const customerDate = new Date(customer.createdAt);
          return customerDate >= today;
        });

        const followUpPending = allConversations.filter(conv => 
          conv.status === 'following'
        ).length;

        const activeAgents = allAgents.filter(a => a.enabled).length;
        
        const aiMessages = allMessages.filter(m => m.sender === 'ai').length;
        const userMessages = allMessages.filter(m => m.sender === 'user').length;
        
        const conversionRate = allConversations.length > 0
          ? (bookedAppointments / allConversations.length) * 100
          : 0;

        const avgResponseTime = 2.5; // minutes

        setStats({
          totalConversations: allConversations.length,
          newConversations: newConversations.length,
          activeConversations: activeConversations.length,
          bookedAppointments,
          newCustomers: newCustomers.length,
          followUpPending,
          period: selectedPeriod,
          totalBranches: allBranches.length,
          totalAgents: allAgents.length,
          activeAgents,
          avgResponseTime,
          conversionRate,
          totalMessages: allMessages.length,
          aiMessages,
          userMessages,
        });

        // Generate chart data
        const chartDataArray: ChartData[] = [];
        const daysToShow = selectedPeriod === 'day' ? 7 : selectedPeriod === 'week' ? 30 : 90;
        
        for (let i = daysToShow - 1; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          date.setHours(0, 0, 0, 0);
          
          const nextDate = new Date(date);
          nextDate.setDate(nextDate.getDate() + 1);

          const dayConversations = allConversations.filter(conv => {
            const convDate = new Date(conv.createdAt);
            return convDate >= date && convDate < nextDate;
          });

          const dayCustomers = allCustomers.filter(customer => {
            const customerDate = new Date(customer.createdAt);
            return customerDate >= date && customerDate < nextDate;
          });

          chartDataArray.push({
            date: date.toISOString().split('T')[0],
            conversations: dayConversations.length,
            customers: dayCustomers.length,
            bookings: dayConversations.filter(c => c.status === 'booked').length,
          });
        }

        setChartData(chartDataArray);

        // Channel distribution
        const channelCounts: Record<string, number> = {};
        allConversations.forEach(conv => {
          channelCounts[conv.channel] = (channelCounts[conv.channel] || 0) + 1;
        });
        setChannelData(
          Object.entries(channelCounts).map(([name, value]) => ({ name, value }))
        );

        // Status distribution
        const statusCounts: Record<string, number> = {};
        allConversations.forEach(conv => {
          statusCounts[conv.status] = (statusCounts[conv.status] || 0) + 1;
        });
        const statusColors: Record<string, string> = {
          new: '#3b82f6',
          following: '#f59e0b',
          booked: '#10b981',
          done: '#6b7280',
        };
        setStatusData(
          Object.entries(statusCounts).map(([name, value]) => ({
            name: name === 'new' ? 'ใหม่' : name === 'following' ? 'กำลังติดตาม' : name === 'booked' ? 'จองแล้ว' : 'เสร็จสิ้น',
            value,
            color: statusColors[name] || '#6b7280',
          }))
        );

        setRecentConversations(recentConvs);
      } catch (err: any) {
        console.error('❌ Error fetching dashboard data:', err);
        
        if (err.code === 'failed-precondition' || err.message?.includes('index') || err.message?.includes('building')) {
          setError('Firestore index กำลังสร้างอยู่ กรุณารอสักครู่ (1-5 นาที) แล้ว refresh หน้านี้');
        } else if (err.code === 'permission-denied' || err.message?.includes('permissions')) {
          setError('ไม่มีสิทธิ์เข้าถึงข้อมูล กรุณาตรวจสอบว่า user document มี role ที่ถูกต้องใน Firestore');
        } else {
          setError(err.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [userData, selectedPeriod]);

  const handleCardClick = async (cardType: string) => {
    if (!userData) return;

    try {
      let data: any = null;

      switch (cardType) {
      case 'totalConversations':
        // Navigate to conversations page
        navigate('/app/conversations');
        return;

      case 'newConversations':
        // Show new conversations modal
        let newConvs: Conversation[] = [];
        if (userData.role === 'super_admin') {
          const all = await conversationService.getAll();
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          newConvs = all.filter(conv => {
            const convDate = new Date(conv.createdAt);
            return convDate >= today;
          });
        } else if (userData.branchId) {
          const all = await conversationService.getByBranch(userData.branchId);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          newConvs = all.filter(conv => {
            const convDate = new Date(conv.createdAt);
            return convDate >= today;
          });
        }
        setModalData({ conversations: newConvs, type: 'newConversations' });
        setActiveModal('newConversations');
        return;

      case 'conversionRate':
        // Show conversion analytics
        setModalData({ stats, type: 'conversionRate' });
        setActiveModal('conversionRate');
        return;

      case 'bookedAppointments':
        // Show booked appointments
        let bookedConvs: Conversation[] = [];
        if (userData.role === 'super_admin') {
          const all = await conversationService.getAll();
          bookedConvs = all.filter(conv => conv.status === 'booked');
        } else if (userData.branchId) {
          const all = await conversationService.getByBranch(userData.branchId);
          bookedConvs = all.filter(conv => conv.status === 'booked');
        }
        setModalData({ conversations: bookedConvs, type: 'bookedAppointments' });
        setActiveModal('bookedAppointments');
        return;

      case 'newCustomers':
        // Show new customers
        let newCusts: Customer[] = [];
        if (userData.role === 'super_admin') {
          const all = await customerService.getAll();
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          newCusts = all.filter(customer => {
            const customerDate = new Date(customer.createdAt);
            return customerDate >= today;
          });
        } else if (userData.branchId) {
          const all = await customerService.getByBranch(userData.branchId);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          newCusts = all.filter(customer => {
            const customerDate = new Date(customer.createdAt);
            return customerDate >= today;
          });
        }
        setModalData({ customers: newCusts, type: 'newCustomers' });
        setActiveModal('newCustomers');
        return;

      case 'aiAgents':
        // Navigate to agents page
        navigate('/app/agents');
        return;

      case 'responseTime':
        // Show response time analytics
        setModalData({ stats, type: 'responseTime' });
        setActiveModal('responseTime');
        return;

      case 'totalMessages':
        // Show message statistics
        setModalData({ stats, type: 'totalMessages' });
        setActiveModal('totalMessages');
        return;
      }
    } catch (err) {
      console.error('Error fetching modal data:', err);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">กำลังโหลดข้อมูล...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error) {
    const isIndexBuilding = error.includes('index') || error.includes('building');
    
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center max-w-lg">
            {isIndexBuilding ? (
              <>
                <div className="text-6xl mb-4">⏳</div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">กำลังสร้าง Index</h2>
                <p className="text-gray-600 mb-6">{error}</p>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6 text-left">
                  <h3 className="font-semibold text-blue-900 mb-2">📋 วิธีตรวจสอบ:</h3>
                  <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800">
                    <li>ไปที่ <a href="https://console.firebase.google.com/project/clinic-ai-system/firestore/indexes" target="_blank" rel="noopener noreferrer" className="underline font-semibold">Firebase Console → Firestore → Indexes</a></li>
                    <li>ตรวจสอบว่า index มีสถานะ "Enabled" หรือยัง</li>
                    <li>ถ้ายังเป็น "Building" ให้รอจนกว่าจะเป็น "Enabled"</li>
                    <li>จากนั้น refresh หน้านี้</li>
                  </ol>
                </div>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
                  >
                    🔄 Refresh
                  </button>
                  <a
                    href="https://console.firebase.google.com/project/clinic-ai-system/firestore/indexes"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                  >
                    ตรวจสอบ Index
                  </a>
                </div>
              </>
            ) : (
              <>
                <div className="text-6xl mb-4">⚠️</div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">เกิดข้อผิดพลาด</h2>
                <p className="text-gray-600 mb-4">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors mr-2"
                >
                  ลองใหม่
                </button>
              </>
            )}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!stats) {
    return (
      <AppLayout>
        <div className="space-y-8">
          <div className="text-center py-12">
            <p className="text-gray-500">ยังไม่มีข้อมูล</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const statCards = [
    {
      id: 'totalConversations',
      title: 'แชททั้งหมด',
      value: stats.totalConversations.toLocaleString(),
      change: '+12.5%',
      changeType: 'positive' as const,
      icon: '💬',
      gradient: 'from-blue-500 to-indigo-600',
      bgGradient: 'from-blue-50 to-indigo-50',
      description: 'รวมทุกช่องทาง',
      action: 'ดูทั้งหมด',
    },
    {
      id: 'newConversations',
      title: 'แชทใหม่วันนี้',
      value: stats.newConversations,
      change: `+${stats.newConversations}`,
      changeType: stats.newConversations > 0 ? 'positive' as const : 'neutral' as const,
      icon: '🆕',
      gradient: 'from-emerald-500 to-teal-600',
      bgGradient: 'from-emerald-50 to-teal-50',
      description: 'แชทที่เข้ามาวันนี้',
      action: 'ดูรายละเอียด',
    },
    {
      id: 'conversionRate',
      title: 'อัตราการแปลง',
      value: `${stats.conversionRate.toFixed(1)}%`,
      change: '+3.2%',
      changeType: 'positive' as const,
      icon: '📈',
      gradient: 'from-purple-500 to-pink-600',
      bgGradient: 'from-purple-50 to-pink-50',
      description: 'แชท → นัดหมาย',
      action: 'ดู Analytics',
    },
    {
      id: 'bookedAppointments',
      title: 'นัดหมายที่จอง',
      value: stats.bookedAppointments,
      change: `+${stats.bookedAppointments}`,
      changeType: stats.bookedAppointments > 0 ? 'positive' as const : 'neutral' as const,
      icon: '📅',
      gradient: 'from-amber-500 to-orange-600',
      bgGradient: 'from-amber-50 to-orange-50',
      description: 'นัดหมายที่ยืนยันแล้ว',
      action: 'ดูรายการ',
    },
    {
      id: 'newCustomers',
      title: 'ลูกค้าใหม่',
      value: stats.newCustomers,
      change: `+${stats.newCustomers}`,
      changeType: stats.newCustomers > 0 ? 'positive' as const : 'neutral' as const,
      icon: '👥',
      gradient: 'from-cyan-500 to-blue-600',
      bgGradient: 'from-cyan-50 to-blue-50',
      description: 'ลูกค้าใหม่วันนี้',
      action: 'ดูรายชื่อ',
    },
    {
      id: 'aiAgents',
      title: 'AI Agents',
      value: `${stats.activeAgents}/${stats.totalAgents}`,
      change: 'Active',
      changeType: 'positive' as const,
      icon: '🤖',
      gradient: 'from-violet-500 to-purple-600',
      bgGradient: 'from-violet-50 to-purple-50',
      description: 'AI ที่ทำงานอยู่',
      action: 'จัดการ Agents',
    },
    {
      id: 'responseTime',
      title: 'เวลาตอบกลับเฉลี่ย',
      value: `${stats.avgResponseTime} นาที`,
      change: '-0.5 นาที',
      changeType: 'positive' as const,
      icon: '⚡',
      gradient: 'from-green-500 to-emerald-600',
      bgGradient: 'from-green-50 to-emerald-50',
      description: 'เวลาตอบกลับเฉลี่ย',
      action: 'ดู Analytics',
    },
    {
      id: 'totalMessages',
      title: 'ข้อความทั้งหมด',
      value: stats.totalMessages.toLocaleString(),
      change: `AI: ${stats.aiMessages} | User: ${stats.userMessages}`,
      changeType: 'neutral' as const,
      icon: '💭',
      gradient: 'from-rose-500 to-red-600',
      bgGradient: 'from-rose-50 to-red-50',
      description: 'ข้อความในระบบ',
      action: 'ดูสถิติ',
    },
  ];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', { 
      day: 'numeric', 
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const channelIcons: Record<string, string> = {
    web: '🌐',
    line: '💬',
    facebook: '📘',
    instagram: '📷',
    tiktok: '🎵',
  };

  const statusLabels: Record<string, string> = {
    new: 'ใหม่',
    following: 'กำลังติดตาม',
    booked: 'จองแล้ว',
    done: 'เสร็จสิ้น',
  };

  const renderModalContent = () => {
    if (!activeModal || !modalData) return null;

    switch (activeModal) {
      case 'newConversations':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">แชทใหม่วันนี้</h3>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold">
                {modalData.conversations?.length || 0} แชท
              </span>
            </div>
            {modalData.conversations && modalData.conversations.length > 0 ? (
              <div className="space-y-3">
                {modalData.conversations.map((conv: Conversation) => (
                  <div
                    key={conv.id}
                    onClick={() => navigate(`/app/conversations?conversationId=${conv.id}`)}
                    className="p-4 border border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50/50 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-2xl">{channelIcons[conv.channel] || '💬'}</div>
                        <div>
                          <div className="font-semibold text-gray-900">แชท #{conv.id.slice(-6)}</div>
                          <div className="text-sm text-gray-500">{formatDate(conv.createdAt)}</div>
                        </div>
                      </div>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        conv.status === 'new' ? 'bg-blue-100 text-blue-800' :
                        conv.status === 'following' ? 'bg-amber-100 text-amber-800' :
                        conv.status === 'booked' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {statusLabels[conv.status]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <p>ยังไม่มีแชทใหม่วันนี้</p>
              </div>
            )}
          </div>
        );

      case 'bookedAppointments':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">นัดหมายที่จองแล้ว</h3>
              <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-semibold">
                {modalData.conversations?.length || 0} นัดหมาย
              </span>
            </div>
            {modalData.conversations && modalData.conversations.length > 0 ? (
              <div className="space-y-3">
                {modalData.conversations.map((conv: Conversation) => (
                  <div
                    key={conv.id}
                    onClick={() => navigate(`/app/conversations?conversationId=${conv.id}`)}
                    className="p-4 border border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50/50 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-2xl">{channelIcons[conv.channel] || '💬'}</div>
                        <div>
                          <div className="font-semibold text-gray-900">แชท #{conv.id.slice(-6)}</div>
                          <div className="text-sm text-gray-500">{formatDate(conv.lastMessageAt)}</div>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                        จองแล้ว
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <p>ยังไม่มีนัดหมายที่จอง</p>
              </div>
            )}
          </div>
        );

      case 'newCustomers':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">ลูกค้าใหม่วันนี้</h3>
              <span className="px-3 py-1 bg-cyan-100 text-cyan-700 rounded-full text-sm font-semibold">
                {modalData.customers?.length || 0} ลูกค้า
              </span>
            </div>
            {modalData.customers && modalData.customers.length > 0 ? (
              <div className="space-y-3">
                {modalData.customers.map((customer: Customer) => (
                  <div
                    key={customer.id}
                    className="p-4 border border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50/50 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-lg">
                        {customer.name?.[0] || 'C'}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">{customer.name || `ลูกค้า #${customer.id.slice(-6)}`}</div>
                        <div className="text-sm text-gray-500">
                          {customer.phone && `📞 ${customer.phone}`}
                          {customer.email && ` ✉️ ${customer.email}`}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          เข้าระบบเมื่อ: {formatDate(customer.createdAt)}
                        </div>
                      </div>
                      <div className="text-2xl">{channelIcons[customer.channel] || '💬'}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <p>ยังไม่มีลูกค้าใหม่วันนี้</p>
              </div>
            )}
          </div>
        );

      case 'conversionRate':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200">
                <div className="text-sm text-gray-600 mb-2">อัตราการแปลง</div>
                <div className="text-3xl font-bold text-gray-900">{stats.conversionRate.toFixed(1)}%</div>
                <div className="text-xs text-green-600 mt-2">↑ +3.2% จากเดือนที่แล้ว</div>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
                <div className="text-sm text-gray-600 mb-2">แชททั้งหมด</div>
                <div className="text-3xl font-bold text-gray-900">{stats.totalConversations}</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
                <div className="text-sm text-gray-600 mb-2">นัดหมายที่จอง</div>
                <div className="text-3xl font-bold text-gray-900">{stats.bookedAppointments}</div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-4">แนวโน้มอัตราการแปลง</h4>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorConversion" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="bookings"
                    stroke="#8b5cf6"
                    fillOpacity={1}
                    fill="url(#colorConversion)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      case 'responseTime':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
                <div className="text-sm text-gray-600 mb-2">เวลาตอบกลับเฉลี่ย</div>
                <div className="text-3xl font-bold text-gray-900">{stats.avgResponseTime} นาที</div>
                <div className="text-xs text-green-600 mt-2">↓ -0.5 นาที จากเดือนที่แล้ว</div>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
                <div className="text-sm text-gray-600 mb-2">ข้อความทั้งหมด</div>
                <div className="text-3xl font-bold text-gray-900">{stats.totalMessages}</div>
                <div className="text-xs text-gray-500 mt-2">AI: {stats.aiMessages} | User: {stats.userMessages}</div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-4">สถิติการตอบกลับ</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">เวลาตอบกลับเร็วที่สุด</span>
                  <span className="font-semibold text-gray-900">0.5 นาที</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">เวลาตอบกลับช้าที่สุด</span>
                  <span className="font-semibold text-gray-900">5.2 นาที</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">เป้าหมาย</span>
                  <span className="font-semibold text-green-600">≤ 3 นาที</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 'totalMessages':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-rose-50 to-red-50 p-6 rounded-xl border border-rose-200">
                <div className="text-sm text-gray-600 mb-2">ข้อความทั้งหมด</div>
                <div className="text-3xl font-bold text-gray-900">{stats.totalMessages.toLocaleString()}</div>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
                <div className="text-sm text-gray-600 mb-2">ข้อความจาก AI</div>
                <div className="text-3xl font-bold text-gray-900">{stats.aiMessages.toLocaleString()}</div>
                <div className="text-xs text-blue-600 mt-2">
                  {stats.totalMessages > 0 ? ((stats.aiMessages / stats.totalMessages) * 100).toFixed(1) : 0}%
                </div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
                <div className="text-sm text-gray-600 mb-2">ข้อความจาก User</div>
                <div className="text-3xl font-bold text-gray-900">{stats.userMessages.toLocaleString()}</div>
                <div className="text-xs text-green-600 mt-2">
                  {stats.totalMessages > 0 ? ((stats.userMessages / stats.totalMessages) * 100).toFixed(1) : 0}%
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-4">การกระจายข้อความ</h4>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'AI', value: stats.aiMessages },
                      { name: 'User', value: stats.userMessages },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    <Cell fill="#3b82f6" />
                    <Cell fill="#10b981" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8 pb-8">
        {/* Enterprise Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl shadow-xl p-8 text-white"
        >
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">แดชบอร์ด</h1>
              <p className="text-primary-100 text-lg">
                ภาพรวมการใช้งาน AI Chatbot System
              </p>
              <div className="mt-4 flex items-center gap-4 text-sm">
                <span className="bg-white/20 px-3 py-1 rounded-full">
                  📅 {new Date().toLocaleDateString('th-TH', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </span>
                <span className="bg-white/20 px-3 py-1 rounded-full">
                  👤 {userData?.displayName || userData?.email || 'ผู้ใช้'}
                </span>
                {userData?.role && (
                  <span className="bg-white/20 px-3 py-1 rounded-full">
                    {userData.role === 'super_admin' ? '🔑 Super Admin' : 
                     userData.role === 'franchise_owner' ? '🏢 Franchise Owner' : 
                     '📍 Branch Admin'}
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {(userData?.role === 'super_admin' || userData?.role === 'franchise_owner') && (
                <select
                  value={selectedScope}
                  onChange={(e) => setSelectedScope(e.target.value as any)}
                  className="px-4 py-2.5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-white font-medium focus:ring-2 focus:ring-white/50 outline-none"
                >
                  <option value="franchise" className="text-gray-900">แฟรนไชส์</option>
                  <option value="clinic" className="text-gray-900">คลินิค</option>
                  <option value="branch" className="text-gray-900">สาขา</option>
                </select>
              )}
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value as any)}
                className="px-4 py-2.5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-white font-medium focus:ring-2 focus:ring-white/50 outline-none"
              >
                <option value="day" className="text-gray-900">รายวัน</option>
                <option value="week" className="text-gray-900">รายสัปดาห์</option>
                <option value="month" className="text-gray-900">รายเดือน</option>
              </select>
              <button className="px-4 py-2.5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-white font-medium hover:bg-white/30 transition-colors flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                ส่งออก
              </button>
            </div>
          </div>
        </motion.div>

        {/* Key Metrics Grid - Clickable Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card, index) => (
            <motion.button
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -8, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative p-6 rounded-2xl bg-gradient-to-br ${card.bgGradient} border-2 border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden group text-left w-full`}
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br opacity-5 group-hover:opacity-10 transition-opacity" 
                   style={{ background: `linear-gradient(135deg, ${card.gradient.split(' ')[1]}, ${card.gradient.split(' ')[3]})` }}></div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <motion.div
                    whileHover={{ scale: 1.15, rotate: 5 }}
                    className={`w-14 h-14 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center text-3xl shadow-xl`}
                  >
                    {card.icon}
                  </motion.div>
                  {card.changeType !== 'neutral' && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: index * 0.05 + 0.2, type: 'spring' }}
                      className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                        card.changeType === 'positive'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {card.change}
                    </motion.span>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-gray-600 mb-1 uppercase tracking-wide">{card.title}</h3>
                <p className="text-4xl font-bold text-gray-900 mb-2">{card.value}</p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500">{card.description}</p>
                  <span className="text-xs font-semibold text-primary-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    {card.action} →
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Main Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Performance Trend - Large Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-xl border border-gray-200"
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">แนวโน้มการใช้งาน</h2>
                <p className="text-gray-600 mt-1">ข้อมูล {selectedPeriod === 'day' ? '7 วัน' : selectedPeriod === 'week' ? '30 วัน' : '90 วัน'} ล่าสุด</p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorConversations" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCustomers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  stroke="#94a3b8"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#94a3b8"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="conversations"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorConversations)"
                  name="แชท"
                />
                <Area
                  type="monotone"
                  dataKey="customers"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorCustomers)"
                  name="ลูกค้า"
                />
                <Line
                  type="monotone"
                  dataKey="bookings"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  dot={{ fill: '#f59e0b', r: 5 }}
                  name="นัดหมาย"
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Channel Distribution */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-8 rounded-2xl shadow-xl border border-gray-200"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">ช่องทางแชท</h2>
            {channelData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={channelData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {channelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-400">
                <p>ยังไม่มีข้อมูล</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Secondary Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white p-8 rounded-2xl shadow-xl border border-gray-200"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">สถานะแชท</h2>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={statusData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" stroke="#94a3b8" />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" width={120} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-400">
                <p>ยังไม่มีข้อมูล</p>
              </div>
            )}
          </motion.div>

          {/* Bookings Trend */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white p-8 rounded-2xl shadow-xl border border-gray-200"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">แนวโน้มนัดหมาย</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  stroke="#94a3b8"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <YAxis 
                  stroke="#94a3b8"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="bookings" fill="#f59e0b" radius={[8, 8, 0, 0]} name="นัดหมาย" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Recent Activity & Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Conversations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-xl border border-gray-200"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">แชทล่าสุด</h2>
              <a href="/app/conversations" className="text-primary-600 hover:text-primary-700 font-medium text-sm">
                ดูทั้งหมด →
              </a>
            </div>
            <div className="space-y-4">
              {recentConversations.length > 0 ? (
                recentConversations.map((conv, index) => (
                  <motion.div
                    key={conv.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    onClick={() => navigate(`/app/conversations?conversationId=${conv.id}`)}
                    className="flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:border-primary-300 hover:bg-primary-50/50 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">{channelIcons[conv.channel] || '💬'}</div>
                      <div>
                        <div className="font-semibold text-gray-900 group-hover:text-primary-700">
                          แชท #{conv.id.slice(-6)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatDate(conv.lastMessageAt)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        conv.status === 'new' ? 'bg-blue-100 text-blue-800' :
                        conv.status === 'following' ? 'bg-amber-100 text-amber-800' :
                        conv.status === 'booked' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {statusLabels[conv.status]}
                      </span>
                      <svg className="w-5 h-5 text-gray-400 group-hover:text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <p>ยังไม่มีแชทล่าสุด</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl shadow-xl text-white"
          >
            <h2 className="text-2xl font-bold mb-6">สรุปย่อ</h2>
            <div className="space-y-6">
              <div className="border-b border-white/10 pb-4">
                <div className="text-sm text-gray-300 mb-2">แชทที่กำลังติดตาม</div>
                <div className="text-3xl font-bold">{stats.activeConversations}</div>
              </div>
              <div className="border-b border-white/10 pb-4">
                <div className="text-sm text-gray-300 mb-2">Follow-up ค้าง</div>
                <div className="text-3xl font-bold">{stats.followUpPending}</div>
              </div>
              <div className="border-b border-white/10 pb-4">
                <div className="text-sm text-gray-300 mb-2">สาขาทั้งหมด</div>
                <div className="text-3xl font-bold">{stats.totalBranches}</div>
              </div>
              <div>
                <div className="text-sm text-gray-300 mb-2">อัตราการแปลง</div>
                <div className="text-3xl font-bold">{stats.conversionRate.toFixed(1)}%</div>
                <div className="text-xs text-green-400 mt-2">↑ +3.2% จากเดือนที่แล้ว</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Detail Modals */}
      <DetailModal
        isOpen={activeModal !== null}
        onClose={() => {
          setActiveModal(null);
          setModalData(null);
        }}
        title={
          activeModal === 'newConversations' ? 'แชทใหม่วันนี้' :
          activeModal === 'bookedAppointments' ? 'นัดหมายที่จองแล้ว' :
          activeModal === 'newCustomers' ? 'ลูกค้าใหม่วันนี้' :
          activeModal === 'conversionRate' ? 'อัตราการแปลง' :
          activeModal === 'responseTime' ? 'เวลาตอบกลับเฉลี่ย' :
          activeModal === 'totalMessages' ? 'สถิติข้อความ' :
          'รายละเอียด'
        }
      >
        {renderModalContent()}
      </DetailModal>
    </AppLayout>
  );
};
