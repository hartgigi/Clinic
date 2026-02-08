import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { PublicLayout } from '../../components/Layout/PublicLayout';
import { useAuth } from '../../contexts/AuthContext';
import { subscriptionService, franchiseService, userService } from '../../services/firestore';
import type { SubscriptionPlan } from '../../types';
import { FadeIn, StaggerContainer, StaggerItem } from '../../components/Animations/FadeIn';

export const PricingPage = () => {
  const navigate = useNavigate();
  const { currentUser, userData } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const plans: SubscriptionPlan[] = [
    {
      id: 'free',
      name: 'free',
      displayName: 'Free',
      price: 0,
      features: [
        '1 Branch',
        '100 conversations/เดือน',
        'Web Chat เท่านั้น',
        'AI Agent พื้นฐาน',
        'Dashboard พื้นฐาน',
      ],
      maxBranches: 1,
      maxConversations: 100,
    },
    {
      id: 'pro',
      name: 'pro',
      displayName: 'Pro',
      price: 2990,
      features: [
        '5 Branches',
        '1,000 conversations/เดือน',
        'รองรับทุกช่องทาง (LINE, Facebook, Instagram)',
        'AI Agent ครบทุกตัว',
        'Dashboard แบบละเอียด',
        'Market Insight',
        'Priority Support',
      ],
      maxBranches: 5,
      maxConversations: 1000,
    },
    {
      id: 'enterprise',
      name: 'enterprise',
      displayName: 'Enterprise',
      price: 9990,
      features: [
        'Unlimited Branches',
        'Unlimited conversations',
        'รองรับทุกช่องทาง',
        'AI Agent ครบทุกตัว + Custom',
        'Advanced Analytics',
        'Market Insight',
        'Dedicated Support',
        'Custom Integration',
      ],
      maxBranches: -1,
      maxConversations: -1,
    },
  ];

  const handleSelectPlan = async (plan: SubscriptionPlan) => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      // ตรวจสอบว่า user มี userData ใน Firestore หรือไม่
      let user = userData;
      if (!user) {
        // ถ้ายังไม่มี user document ให้สร้างใหม่
        user = await userService.getById(currentUser.uid);
        if (!user) {
          // สร้าง user document ใหม่
          user = await userService.create(currentUser.uid, {
            email: currentUser.email || '',
            displayName: currentUser.displayName || undefined,
            role: 'franchise_owner',
          });
        }
      }

      // ถ้า user ยังไม่มี franchise ให้สร้าง franchise ก่อน
      let franchiseId = user.franchiseId;
      
      if (!franchiseId) {
        const franchise = await franchiseService.create({
          name: `${user.displayName || user.email}'s Franchise`,
          ownerId: currentUser.uid,
          status: 'active',
        });
        franchiseId = franchise.id;
        
        // Update user with franchiseId
        await userService.update(currentUser.uid, {
          franchiseId: franchise.id,
        });
      }

      // สร้าง subscription
      await subscriptionService.create({
        franchiseId,
        planId: plan.id,
        status: 'active',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
      });

      // Refresh page เพื่อให้ AuthContext fetch subscription ใหม่
      window.location.href = '/app/dashboard';
    } catch (error: any) {
      console.error('Error creating subscription:', error);
      const errorMessage = error?.message || 'เกิดข้อผิดพลาดในการสร้าง subscription';
      setError(errorMessage);
      
      // แสดง error ที่ชัดเจนขึ้น
      if (errorMessage.includes('permission') || errorMessage.includes('Permission')) {
        setError('ไม่มีสิทธิ์ในการสร้าง subscription กรุณาตรวจสอบว่า Firestore Database เปิดใช้งานแล้ว');
      } else if (errorMessage.includes('network') || errorMessage.includes('Network')) {
        setError('เกิดปัญหาในการเชื่อมต่อ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต');
      } else {
        setError(`เกิดข้อผิดพลาด: ${errorMessage}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="bg-gradient-to-b from-white via-gray-50 to-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn direction="down">
            <div className="text-center mb-20">
              <motion.span
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="inline-block mb-4 px-4 py-2 rounded-full text-sm font-medium bg-primary-100 text-primary-700 border border-primary-200"
              >
                ราคาโปร่งใส
              </motion.span>
              <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6">
                เลือกแพ็กเกจที่
                <br />
                <span className="bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
                  เหมาะกับคุณ
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto">
                เริ่มทดลองใช้งานฟรี ไม่ต้องใส่บัตรเครดิต
              </p>
            </div>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {plans.map((plan, index) => (
              <StaggerItem key={plan.id} delay={index * 0.1}>
                <motion.div
                  whileHover={{ y: -8, scale: plan.name === 'pro' ? 1.03 : 1.02 }}
                  className={`relative p-8 rounded-2xl border-2 transition-all duration-300 ${
                    plan.name === 'pro'
                      ? 'border-primary-500 shadow-2xl shadow-primary-500/20 bg-gradient-to-br from-primary-50/50 to-white scale-105 md:scale-110'
                      : 'border-gray-200 bg-white shadow-soft hover:shadow-xl hover:border-primary-200'
                  }`}
                >
                  {plan.name === 'pro' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute -top-4 left-1/2 transform -translate-x-1/2"
                    >
                      <span className="bg-gradient-to-r from-primary-600 to-primary-500 text-white text-sm font-bold px-4 py-1.5 rounded-full shadow-lg">
                        แนะนำ
                      </span>
                    </motion.div>
                  )}

                  <div className="mb-8">
                    <h3 className="text-3xl font-bold text-gray-900 mb-2">
                      {plan.displayName}
                    </h3>
                    <div className="flex items-baseline mt-4">
                      <span className="text-5xl font-extrabold text-gray-900">
                        ฿{plan.price.toLocaleString()}
                      </span>
                      {plan.price > 0 && (
                        <span className="text-gray-600 ml-2 text-lg">/เดือน</span>
                      )}
                    </div>
                  </div>

                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <motion.li
                        key={featureIndex}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 + featureIndex * 0.05 }}
                        className="flex items-start"
                      >
                        <motion.div
                          initial={{ scale: 0 }}
                          whileInView={{ scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: index * 0.1 + featureIndex * 0.05, type: 'spring' }}
                          className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center mr-3 mt-0.5"
                        >
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </motion.div>
                        <span className="text-gray-700 leading-relaxed">{feature}</span>
                      </motion.li>
                    ))}
                  </ul>

                  <motion.button
                    whileHover={{ scale: loading ? 1 : 1.02 }}
                    whileTap={{ scale: loading ? 1 : 0.98 }}
                    onClick={() => handleSelectPlan(plan)}
                    disabled={loading}
                    className={`block w-full text-center py-4 rounded-xl font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                      plan.name === 'pro'
                        ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-lg shadow-primary-500/50 hover:shadow-xl hover:shadow-primary-500/50'
                        : plan.name === 'enterprise'
                        ? 'bg-gradient-to-r from-gray-900 to-gray-800 text-white shadow-lg hover:shadow-xl'
                        : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    }`}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        กำลังสร้าง...
                      </span>
                    ) : (
                      plan.price === 0 ? 'เริ่มใช้งานฟรี' : 'เลือกแพ็กเกจนี้'
                    )}
                  </motion.button>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-2xl mx-auto mb-8 p-4 bg-red-50 border-2 border-red-200 text-red-700 rounded-xl"
              >
                <div className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="font-semibold">เกิดข้อผิดพลาด</p>
                    <p className="text-sm mt-1">{error}</p>
                    <p className="text-xs mt-2 text-red-600">
                      💡 ตรวจสอบว่า Firestore Database เปิดใช้งานแล้วใน Firebase Console
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <FadeIn direction="up" delay={0.4}>
            <div className="text-center text-gray-600 max-w-2xl mx-auto">
              <p className="mb-2 text-sm">
                * ราคาแสดงเป็นราคาเริ่มต้น อาจมีการเปลี่ยนแปลงตามจำนวนสาขา
              </p>
              <p className="text-sm">
                ต้องการแพ็กเกจแบบ Custom?{' '}
                <a href="/contact" className="text-primary-600 hover:text-primary-700 font-semibold transition-colors">
                  ติดต่อเรา
                </a>
              </p>
            </div>
          </FadeIn>
        </div>
      </div>
    </PublicLayout>
  );
};
