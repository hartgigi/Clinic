import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AppLayout } from '../../components/Layout/AppLayout';
import { useAuth } from '../../contexts/AuthContext';
import {
  franchiseService,
  clinicService,
  subscriptionService,
  conversationService,
  customerService,
} from '../../services/firestore';

export const AdminDashboardPage = () => {
  const { userData } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalFranchises: 0,
    totalClinics: 0,
    activeSubscriptions: 0,
    totalConversations: 0,
    totalCustomers: 0,
    totalRevenue: 0,
    aiUsage: {
      tokens: 0,
      cost: 0,
    },
  });

  useEffect(() => {
    if (userData?.role === 'super_admin') {
      fetchAdminStats();
    } else {
      setLoading(false);
    }
  }, [userData]);

  const fetchAdminStats = async () => {
    try {
      setLoading(true);

      // Fetch all franchises
      const franchises = await franchiseService.getAll();
      
      // Fetch all clinics
      const clinics = await clinicService.getAll();
      
      // Fetch all subscriptions
      const subscriptions = await subscriptionService.getAll();
      const activeSubscriptions = subscriptions.filter(sub => sub.status === 'active');
      
      // Fetch all conversations
      const conversations = await conversationService.getAll();
      
      // Fetch all customers
      const customers = await customerService.getAll();
      
      // Calculate revenue (mock calculation based on subscriptions)
      const revenue = activeSubscriptions.reduce((sum, sub) => {
        const planPrices: Record<string, number> = {
          free: 0,
          pro: 2990,
          enterprise: 9990,
        };
        return sum + (planPrices[sub.planId] || 0);
      }, 0);

      // Mock AI usage (should be calculated from actual usage)
      const aiUsage = {
        tokens: 1234567,
        cost: 12345,
      };

      setStats({
        totalFranchises: franchises.length,
        totalClinics: clinics.length,
        activeSubscriptions: activeSubscriptions.length,
        totalConversations: conversations.length,
        totalCustomers: customers.length,
        totalRevenue: revenue,
        aiUsage,
      });
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    } finally {
      setLoading(false);
    }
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

  if (userData?.role !== 'super_admin') {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-gray-500 text-lg">คุณไม่มีสิทธิ์เข้าถึงหน้านี้</p>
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
          className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl shadow-xl p-8 text-white"
        >
          <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-primary-100 text-lg">ภาพรวมระบบทั้งหมด</p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'แฟรนไชส์ทั้งหมด', value: stats.totalFranchises, icon: '🏢', color: 'blue' },
            { label: 'คลินิคทั้งหมด', value: stats.totalClinics, icon: '🏥', color: 'green' },
            { label: 'Subscription ที่ Active', value: stats.activeSubscriptions, icon: '💳', color: 'purple' },
            { label: 'ลูกค้าทั้งหมด', value: stats.totalCustomers, icon: '👥', color: 'amber' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-white p-6 rounded-2xl shadow-xl border-2 border-${stat.color}-200`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-${stat.color}-100 flex items-center justify-center text-2xl`}>
                  {stat.icon}
                </div>
              </div>
              <div className="text-sm text-gray-600 mb-2">{stat.label}</div>
              <div className={`text-3xl font-bold text-${stat.color}-900`}>{stat.value.toLocaleString()}</div>
            </motion.div>
          ))}
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">การใช้งาน</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <div className="text-sm text-gray-600">แชททั้งหมด</div>
                  <div className="text-2xl font-bold text-gray-900 mt-1">
                    {stats.totalConversations.toLocaleString()}
                  </div>
                </div>
                <div className="text-3xl">💬</div>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <div className="text-sm text-gray-600">รายได้รวม (ประมาณ)</div>
                  <div className="text-2xl font-bold text-gray-900 mt-1">
                    ฿{stats.totalRevenue.toLocaleString()}
                  </div>
                </div>
                <div className="text-3xl">💰</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">การใช้งาน AI (Claude API)</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                <div>
                  <div className="text-sm text-purple-700 font-semibold">Tokens ใช้ไปเดือนนี้</div>
                  <div className="text-2xl font-bold text-purple-900 mt-1">
                    {stats.aiUsage.tokens.toLocaleString()}
                  </div>
                </div>
                <div className="text-3xl">🤖</div>
              </div>
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                <div>
                  <div className="text-sm text-blue-700 font-semibold">ค่าใช้จ่าย (ประมาณ)</div>
                  <div className="text-2xl font-bold text-blue-900 mt-1">
                    ฿{stats.aiUsage.cost.toLocaleString()}
                  </div>
                </div>
                <div className="text-3xl">💵</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4">การจัดการ</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/admin/clinics"
              className="p-4 bg-primary-50 hover:bg-primary-100 rounded-xl border border-primary-200 transition-colors"
            >
              <div className="text-2xl mb-2">🏥</div>
              <div className="font-semibold text-gray-900">จัดการคลินิค</div>
              <div className="text-sm text-gray-600 mt-1">ดูและจัดการคลินิคทั้งหมด</div>
            </a>
            <a
              href="/admin/seed"
              className="p-4 bg-green-50 hover:bg-green-100 rounded-xl border border-green-200 transition-colors"
            >
              <div className="text-2xl mb-2">🌱</div>
              <div className="font-semibold text-gray-900">Seed Data</div>
              <div className="text-sm text-gray-600 mt-1">สร้างข้อมูลทดสอบ</div>
            </a>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
              <div className="text-2xl mb-2">📊</div>
              <div className="font-semibold text-gray-900">รายงานระบบ</div>
              <div className="text-sm text-gray-600 mt-1">(เร็วๆ นี้)</div>
            </div>
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
};
