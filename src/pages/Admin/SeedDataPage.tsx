import { useState } from 'react';
import { motion } from 'framer-motion';
import { AppLayout } from '../../components/Layout/AppLayout';
import { initFirebase } from '../../utils/initFirebase';

export const SeedDataPage = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSeed = async () => {
    setLoading(true);
    setSuccess(false);
    setError(null);

    try {
      await initFirebase();
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการ seed data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Seed Data</h1>
          <p className="text-gray-600 mt-2">สร้างข้อมูลตัวอย่างทั้งหมดใน Firebase</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-2xl shadow-soft border border-gray-200"
        >
          <div className="space-y-4 mb-6">
            <h2 className="text-xl font-semibold text-gray-900">ข้อมูลที่จะถูกสร้าง:</h2>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                Super Admin (admin@clinicai.com)
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                Franchise Owner (owner@beautyclinic.com)
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                Franchise: Beauty Clinic Group
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                Clinic: คลินิคความงาม ABC
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                Branch: สาขาสีลม
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                Branch Admin
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                Subscription (Pro Plan)
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                6 AI Agents
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                3 Customers
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                3 Conversations with Messages
              </li>
            </ul>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-4 bg-red-50 border-2 border-red-200 text-red-700 rounded-xl"
            >
              {error}
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-4 bg-green-50 border-2 border-green-200 text-green-700 rounded-xl"
            >
              ✅ Seed data สำเร็จแล้ว! ตรวจสอบ Firebase Console เพื่อดูข้อมูล
            </motion.div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSeed}
            disabled={loading}
            className="w-full py-4 px-6 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/50 hover:shadow-xl hover:shadow-primary-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                กำลังสร้างข้อมูล...
              </>
            ) : (
              'สร้างข้อมูลทั้งหมด'
            )}
          </motion.button>

          <p className="text-sm text-gray-500 mt-4 text-center">
            ⚠️ หมายเหตุ: การ seed data จะสร้างข้อมูลใหม่ทุกครั้งที่รัน
            <br />
            ควรใช้เฉพาะตอน setup ครั้งแรก
          </p>
        </motion.div>
      </div>
    </AppLayout>
  );
};


