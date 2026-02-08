import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AppLayout } from '../../components/Layout/AppLayout';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { clinicService } from '../../services/firestore';
import type { Clinic } from '../../types';

export const ClinicsPage = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const { userData } = useAuth();

  useEffect(() => {
    const fetchClinics = async () => {
      if (!userData) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        let clinicList: Clinic[] = [];

        if (userData.role === 'super_admin') {
          // Super admin sees all clinics
          clinicList = await clinicService.getAll();
        } else if (userData.clinicId) {
          // Clinic level - see only their clinic
          const clinic = await clinicService.getById(userData.clinicId);
          if (clinic) clinicList = [clinic];
        } else if (userData.franchiseId) {
          // Franchise level - see all clinics in franchise
          clinicList = await clinicService.getAll(userData.franchiseId);
        }

        setClinics(clinicList);
      } catch (error) {
        console.error('Error fetching clinics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchClinics();
  }, [userData]);

  const handleSave = async (clinicData: Partial<Clinic>) => {
    try {
      if (selectedClinic) {
        await clinicService.update(selectedClinic.id, clinicData);
      } else {
        if (!userData?.franchiseId) {
          alert('ไม่สามารถสร้างคลินิคได้ ต้องมี Franchise ก่อน');
          return;
        }
        await clinicService.create({
          ...clinicData,
          franchiseId: userData.franchiseId,
          status: 'active',
        } as Omit<Clinic, 'id' | 'createdAt' | 'updatedAt'>);
      }
      setShowAddModal(false);
      setSelectedClinic(null);
      // Refresh clinics
      window.location.reload();
    } catch (error) {
      console.error('Error saving clinic:', error);
      alert('เกิดข้อผิดพลาดในการบันทึก');
    }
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
            <h1 className="text-2xl font-bold text-gray-900">จัดการคลินิค</h1>
            <p className="text-gray-600 mt-1">เพิ่ม แก้ไข และลบคลินิค</p>
          </div>
          {userData?.role === 'franchise_owner' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              + เพิ่มคลินิค
            </motion.button>
          )}
        </motion.div>

        {/* Clinics List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clinics.map((clinic, index) => (
            <motion.div
              key={clinic.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="bg-white p-6 rounded-xl shadow-soft border border-gray-200 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{clinic.name}</h3>
                  <span
                    className={`inline-block mt-1 px-2 py-1 text-xs font-semibold rounded-full ${
                      clinic.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {clinic.status === 'active' ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <p>📍 {clinic.address}</p>
                <p>📞 {clinic.phone}</p>
                <p>✉️ {clinic.email}</p>
              </div>

              <div className="flex gap-2 mb-4">
                <Link
                  to={`/app/branches?clinicId=${clinic.id}`}
                  className="flex-1 px-4 py-2 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors text-center text-sm"
                >
                  ดูสาขา
                </Link>
              </div>

              {userData?.role === 'franchise_owner' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedClinic(clinic)}
                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    แก้ไข
                  </button>
                  <button className="px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors">
                    ลบ
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {clinics.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-white rounded-xl border border-gray-200"
          >
            <p className="text-gray-500 mb-4">ยังไม่มีคลินิค</p>
            {userData?.role === 'franchise_owner' && (
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                เพิ่มคลินิคแรก
              </button>
            )}
          </motion.div>
        )}

        {/* Add/Edit Modal */}
        {(showAddModal || selectedClinic) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    {selectedClinic ? 'แก้ไขคลินิค' : 'เพิ่มคลินิคใหม่'}
                  </h2>
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      setSelectedClinic(null);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <ClinicForm
                  clinic={selectedClinic}
                  onSave={handleSave}
                  onCancel={() => {
                    setShowAddModal(false);
                    setSelectedClinic(null);
                  }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

interface ClinicFormProps {
  clinic: Clinic | null;
  onSave: (data: Partial<Clinic>) => void;
  onCancel: () => void;
}

const ClinicForm = ({ clinic, onSave, onCancel }: ClinicFormProps) => {
  const [formData, setFormData] = useState({
    name: clinic?.name || '',
    address: clinic?.address || '',
    phone: clinic?.phone || '',
    email: clinic?.email || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          ชื่อคลินิค
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="เช่น คลินิคความงาม ABC"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          ที่อยู่
        </label>
        <textarea
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="ที่อยู่คลินิค"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            เบอร์โทร
          </label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="02-234-5678"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            อีเมล
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="email@clinic.com"
            required
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          ยกเลิก
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          {clinic ? 'บันทึก' : 'เพิ่มคลินิค'}
        </button>
      </div>
    </form>
  );
};
