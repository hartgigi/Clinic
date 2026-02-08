import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/Layout/AppLayout';
import { useAuth } from '../../contexts/AuthContext';
import { subscriptionService, franchiseService } from '../../services/firestore';
import type { Subscription, SubscriptionPlan } from '../../types';

export const SubscriptionPage = () => {
  const { userData, subscription } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [upgrading, setUpgrading] = useState<string | null>(null);

  const plans: SubscriptionPlan[] = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      description: 'ทดลองใช้ 14 วัน',
      features: [
        'รองรับ 1 สาขา',
        'แชทไม่จำกัด',
        'AI Agent พื้นฐาน',
        'Dashboard พื้นฐาน',
        'Support ทางอีเมล',
      ],
      limits: {
        branches: 1,
        conversationsPerMonth: 1000,
        aiMessagesPerMonth: 5000,
      },
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 2990,
      description: 'เหมาะสำหรับคลินิคขนาดเล็ก',
      features: [
        'รองรับ 5 สาขา',
        'แชทไม่จำกัด',
        'AI Agent แบบเต็มรูปแบบ',
        'Dashboard แบบละเอียด',
        'Reports & Analytics',
        'Priority Support',
      ],
      limits: {
        branches: 5,
        conversationsPerMonth: 10000,
        aiMessagesPerMonth: 50000,
      },
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 9990,
      description: 'เหมาะสำหรับแฟรนไชส์',
      features: [
        'รองรับสาขาไม่จำกัด',
        'แชทไม่จำกัด',
        'AI Agent แบบเต็มรูปแบบ + Custom',
        'Dashboard แบบ Enterprise',
        'Advanced Reports & Analytics',
        'API Access',
        'Dedicated Support',
        'Custom Integration',
      ],
      limits: {
        branches: -1, // unlimited
        conversationsPerMonth: -1, // unlimited
        aiMessagesPerMonth: -1, // unlimited
      },
    },
  ];

  const handleUpgrade = async (planId: string) => {
    if (!userData?.franchiseId) {
      alert('ไม่พบข้อมูล Franchise');
      return;
    }

    try {
      setUpgrading(planId);
      setLoading(true);

      // Update subscription
      if (subscription) {
        await subscriptionService.update(subscription.id, {
          planId: planId as 'free' | 'pro' | 'enterprise',
          status: 'active',
          updatedAt: new Date().toISOString(),
        });
      } else {
        // Create new subscription
        await subscriptionService.create({
          franchiseId: userData.franchiseId,
          planId: planId as 'free' | 'pro' | 'enterprise',
          status: 'active',
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
        });
      }

      alert('อัพเกรดแพ็กเกจสำเร็จ!');
      window.location.reload();
    } catch (err) {
      console.error('Error upgrading subscription:', err);
      alert('เกิดข้อผิดพลาดในการอัพเกรด');
    } finally {
      setLoading(false);
      setUpgrading(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const getCurrentPlan = () => {
    if (!subscription) return null;
    return plans.find(p => p.id === subscription.planId);
  };

  const currentPlan = getCurrentPlan();

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6"
        >
          <h1 className="text-3xl font-bold text-gray-900">จัดการ Subscription</h1>
          <p className="text-gray-600 mt-1">ดูและจัดการแพ็กเกจของคุณ</p>
        </motion.div>

        {/* Current Subscription */}
        {subscription && currentPlan && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl shadow-xl p-8 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">แพ็กเกจปัจจุบัน</h2>
                <div className="flex items-center gap-4 mt-4">
                  <div className="bg-white/20 backdrop-blur-sm px-6 py-3 rounded-xl">
                    <div className="text-sm text-primary-100">แพ็กเกจ</div>
                    <div className="text-2xl font-bold">{currentPlan.name}</div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm px-6 py-3 rounded-xl">
                    <div className="text-sm text-primary-100">ราคา</div>
                    <div className="text-2xl font-bold">
                      {currentPlan.price === 0 ? 'ฟรี' : `฿${currentPlan.price.toLocaleString()}/เดือน`}
                    </div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm px-6 py-3 rounded-xl">
                    <div className="text-sm text-primary-100">สถานะ</div>
                    <div className="text-2xl font-bold">
                      {subscription.status === 'active' ? '✓ ใช้งานอยู่' : 
                       subscription.status === 'trial' ? '⏳ ทดลองใช้' :
                       '✗ หมดอายุ'}
                    </div>
                  </div>
                </div>
                <div className="mt-6 text-primary-100">
                  <p>เริ่มใช้: {formatDate(subscription.startDate)}</p>
                  <p>หมดอายุ: {formatDate(subscription.endDate)}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Billing History */}
        {subscription && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">ประวัติการชำระเงิน</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <div className="font-semibold text-gray-900">{currentPlan?.name} Plan</div>
                  <div className="text-sm text-gray-500">{formatDate(subscription.startDate)}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">
                    {currentPlan?.price === 0 ? 'ฟรี' : `฿${currentPlan?.price.toLocaleString()}`}
                  </div>
                  <div className="text-sm text-green-600">✓ ชำระแล้ว</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Available Plans */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-6">แพ็กเกจที่มีให้เลือก</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan, index) => {
              const isCurrentPlan = subscription?.planId === plan.id;
              const isUpgrading = upgrading === plan.id;
              
              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`relative rounded-2xl border-2 p-6 ${
                    isCurrentPlan
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 bg-white hover:border-primary-300 transition-all'
                  }`}
                >
                  {isCurrentPlan && (
                    <div className="absolute top-4 right-4 bg-primary-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                      ปัจจุบัน
                    </div>
                  )}
                  
                  <div className="mb-4">
                    <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
                    <p className="text-gray-600 text-sm mt-1">{plan.description}</p>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-baseline">
                      <span className="text-4xl font-bold text-gray-900">
                        {plan.price === 0 ? 'ฟรี' : `฿${plan.price.toLocaleString()}`}
                      </span>
                      {plan.price > 0 && (
                        <span className="text-gray-600 ml-2">/เดือน</span>
                      )}
                    </div>
                  </div>

                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span className="text-sm text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={isCurrentPlan || loading}
                    className={`w-full py-3 rounded-xl font-semibold transition-colors ${
                      isCurrentPlan
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : plan.id === 'enterprise'
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700'
                        : 'bg-primary-600 text-white hover:bg-primary-700'
                    }`}
                  >
                    {isUpgrading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        <span>กำลังอัพเกรด...</span>
                      </span>
                    ) : isCurrentPlan ? (
                      'แพ็กเกจปัจจุบัน'
                    ) : (
                      `เลือก ${plan.name}`
                    )}
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Usage Stats */}
        {subscription && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">การใช้งานเดือนนี้</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                <div className="text-sm text-blue-700 font-semibold mb-2">แชททั้งหมด</div>
                <div className="text-2xl font-bold text-blue-900">-</div>
                <div className="text-xs text-blue-600 mt-1">
                  {currentPlan?.limits.conversationsPerMonth === -1 
                    ? 'ไม่จำกัด' 
                    : `จำกัด ${currentPlan?.limits.conversationsPerMonth.toLocaleString()}`}
                </div>
              </div>
              <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                <div className="text-sm text-green-700 font-semibold mb-2">ข้อความ AI</div>
                <div className="text-2xl font-bold text-green-900">-</div>
                <div className="text-xs text-green-600 mt-1">
                  {currentPlan?.limits.aiMessagesPerMonth === -1 
                    ? 'ไม่จำกัด' 
                    : `จำกัด ${currentPlan?.limits.aiMessagesPerMonth.toLocaleString()}`}
                </div>
              </div>
              <div className="bg-purple-50 p-4 rounded-xl border border-purple-200">
                <div className="text-sm text-purple-700 font-semibold mb-2">สาขา</div>
                <div className="text-2xl font-bold text-purple-900">-</div>
                <div className="text-xs text-purple-600 mt-1">
                  {currentPlan?.limits.branches === -1 
                    ? 'ไม่จำกัด' 
                    : `จำกัด ${currentPlan?.limits.branches}`}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
};


