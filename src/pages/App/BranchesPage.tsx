import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AppLayout } from '../../components/Layout/AppLayout';
import { useAuth } from '../../contexts/AuthContext';
import { branchService, clinicService } from '../../services/firestore';
import type { Branch } from '../../types';

export const BranchesPage = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const { userData } = useAuth();

  useEffect(() => {
    const fetchBranches = async () => {
      if (!userData) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        let branchList: Branch[] = [];

        if (userData.role === 'super_admin') {
          // Super admin sees all branches
          branchList = await branchService.getAll();
        } else if (userData.branchId) {
          // Branch Admin - see only their branch
          const branch = await branchService.getById(userData.branchId);
          if (branch) branchList = [branch];
        } else if (userData.clinicId) {
          // Clinic level - see all branches in clinic
          branchList = await branchService.getAll(userData.clinicId);
        } else if (userData.franchiseId) {
          // Franchise level - see all branches in franchise
          const clinics = await clinicService.getAll(userData.franchiseId);
          for (const clinic of clinics) {
            const branches = await branchService.getAll(clinic.id);
            branchList.push(...branches);
          }
        }

        setBranches(branchList);
      } catch (error) {
        console.error('Error fetching branches:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBranches();
  }, [userData]);

  const handleSave = async (branchData: Partial<Branch>) => {
    try {
      if (selectedBranch) {
        await branchService.update(selectedBranch.id, branchData);
      } else {
        if (!userData?.clinicId) {
          alert('ไม่สามารถสร้างสาขาได้ ต้องมี Clinic ก่อน');
          return;
        }
        await branchService.create({
          ...branchData,
          clinicId: userData.clinicId,
          status: 'active',
        } as Omit<Branch, 'id' | 'createdAt' | 'updatedAt'>);
      }
      setShowAddModal(false);
      setSelectedBranch(null);
      // Refresh branches
      window.location.reload();
    } catch (error) {
      console.error('Error saving branch:', error);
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
            <h1 className="text-2xl font-bold text-gray-900">จัดการสาขา</h1>
            <p className="text-gray-600 mt-1">เพิ่ม แก้ไข และลบสาขา</p>
          </div>
          {userData?.role !== 'branch_admin' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              + เพิ่มสาขา
            </motion.button>
          )}
        </motion.div>

        {/* Branches List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {branches.map((branch, index) => (
            <motion.div
              key={branch.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="bg-white p-6 rounded-xl shadow-soft border border-gray-200 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{branch.name}</h3>
                  <span
                    className={`inline-block mt-1 px-2 py-1 text-xs font-semibold rounded-full ${
                      branch.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {branch.status === 'active' ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <p>📍 {branch.address}</p>
                <p>📞 {branch.phone}</p>
                <p>✉️ {branch.email}</p>
              </div>

              {userData?.role !== 'branch_admin' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedBranch(branch)}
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

        {branches.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-white rounded-xl border border-gray-200"
          >
            <p className="text-gray-500 mb-4">ยังไม่มีสาขา</p>
            {userData?.role !== 'branch_admin' && (
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                เพิ่มสาขาแรก
              </button>
            )}
          </motion.div>
        )}

        {/* Add/Edit Modal */}
        {(showAddModal || selectedBranch) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    {selectedBranch ? 'แก้ไขสาขา' : 'เพิ่มสาขาใหม่'}
                  </h2>
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      setSelectedBranch(null);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <BranchForm
                  branch={selectedBranch}
                  onSave={handleSave}
                  onCancel={() => {
                    setShowAddModal(false);
                    setSelectedBranch(null);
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

interface BranchFormProps {
  branch: Branch | null;
  onSave: (data: Partial<Branch>) => void;
  onCancel: () => void;
}

const BranchForm = ({ branch, onSave, onCancel }: BranchFormProps) => {
  const [formData, setFormData] = useState({
    name: branch?.name || '',
    address: branch?.address || '',
    phone: branch?.phone || '',
    email: branch?.email || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          ชื่อสาขา
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="เช่น สาขาสีลม"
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
          placeholder="ที่อยู่สาขา"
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
            placeholder="02-123-4567"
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
          {branch ? 'บันทึก' : 'เพิ่มสาขา'}
        </button>
      </div>
    </form>
  );
};
