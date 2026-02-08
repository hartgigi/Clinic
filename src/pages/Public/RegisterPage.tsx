import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { 
  userService, 
  franchiseService, 
  clinicService, 
  branchService, 
  subscriptionService 
} from '../../services/firestore';
import { PublicLayout } from '../../components/Layout/PublicLayout';
import type { Branch, Service } from '../../types';

// Google Maps script loader
const loadGoogleMapsScript = (callback: () => void) => {
  if (window.google && window.google.maps) {
    callback();
    return;
  }

  const script = document.createElement('script');
  script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''}&libraries=places&language=th`;
  script.async = true;
  script.defer = true;
  script.onload = callback;
  document.head.appendChild(script);
};

interface BranchFormData {
  name: string;
  address: string;
  phone: string;
  email: string;
  latitude?: number;
  longitude?: number;
  officeHours: {
    [key: string]: { open: string; close: string; closed?: boolean };
  };
  services: Service[];
}

// Google Maps types
declare global {
  interface Window {
    google: {
      maps: {
        places: {
          Autocomplete: new (input: HTMLInputElement, options: any) => {
            addListener: (event: string, callback: () => void) => void;
            getPlace: () => {
              formatted_address?: string;
              name?: string;
              geometry?: {
                location: {
                  lat: () => number;
                  lng: () => number;
                };
              };
            };
          };
        };
      };
    };
  }
}

export const RegisterPage = () => {
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Step 1: Personal Info
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  // Step 2: Clinic Info
  const [clinicName, setClinicName] = useState('');
  const [clinicAddress, setClinicAddress] = useState('');
  const [clinicPhone, setClinicPhone] = useState('');
  const [clinicEmail, setClinicEmail] = useState('');
  const [clinicLatitude, setClinicLatitude] = useState<number | undefined>();
  const [clinicLongitude, setClinicLongitude] = useState<number | undefined>();

  // Step 3: Branches
  const [branches, setBranches] = useState<BranchFormData[]>([
    {
      name: '',
      address: '',
      phone: '',
      email: '',
      officeHours: {
        monday: { open: '09:00', close: '18:00', closed: false },
        tuesday: { open: '09:00', close: '18:00', closed: false },
        wednesday: { open: '09:00', close: '18:00', closed: false },
        thursday: { open: '09:00', close: '18:00', closed: false },
        friday: { open: '09:00', close: '18:00', closed: false },
        saturday: { open: '09:00', close: '17:00', closed: false },
        sunday: { open: '10:00', close: '16:00', closed: false },
      },
      services: [],
    },
  ]);

  // Google Maps
  const [mapsLoaded, setMapsLoaded] = useState(false);

  useEffect(() => {
    if (step >= 2) {
      loadGoogleMapsScript(() => {
        setMapsLoaded(true);
      });
    }
  }, [step]);

  const initializeAutocomplete = (inputId: string, onPlaceSelect: (place: any) => void) => {
    if (!window.google || !window.google.maps || !window.google.maps.places) {
      setTimeout(() => initializeAutocomplete(inputId, onPlaceSelect), 100);
      return;
    }

    const input = document.getElementById(inputId) as HTMLInputElement;
    if (!input) return;

    const autocomplete = new window.google.maps.places.Autocomplete(input, {
      componentRestrictions: { country: 'th' },
      fields: ['formatted_address', 'geometry', 'name'],
      language: 'th',
    });

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      if (place.geometry) {
        onPlaceSelect(place);
      }
    });
  };

  const handleNext = () => {
    setError('');
    
    if (step === 1) {
      if (!email || !password || !confirmPassword || !displayName) {
        setError('กรุณากรอกข้อมูลให้ครบถ้วน');
        return;
      }
      if (password !== confirmPassword) {
        setError('รหัสผ่านไม่ตรงกัน');
        return;
      }
      if (password.length < 6) {
        setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
        return;
      }
    } else if (step === 2) {
      if (!clinicName || !clinicAddress || !clinicPhone || !clinicEmail) {
        setError('กรุณากรอกข้อมูลคลินิคให้ครบถ้วน');
        return;
      }
    } else if (step === 3) {
      const invalidBranches = branches.filter(
        (b) => !b.name || !b.address || !b.phone || !b.email
      );
      if (invalidBranches.length > 0) {
        setError('กรุณากรอกข้อมูลสาขาให้ครบถ้วน');
        return;
      }
    }

    setStep(step + 1);
  };

  const handleBack = () => {
    setError('');
    setStep(step - 1);
  };

  const handleAddBranch = () => {
    setBranches([
      ...branches,
      {
        name: '',
        address: '',
        phone: '',
        email: '',
        officeHours: {
          monday: { open: '09:00', close: '18:00', closed: false },
          tuesday: { open: '09:00', close: '18:00', closed: false },
          wednesday: { open: '09:00', close: '18:00', closed: false },
          thursday: { open: '09:00', close: '18:00', closed: false },
          friday: { open: '09:00', close: '18:00', closed: false },
          saturday: { open: '09:00', close: '17:00', closed: false },
          sunday: { open: '10:00', close: '16:00', closed: false },
        },
        services: [],
      },
    ]);
  };

  const handleRemoveBranch = (index: number) => {
    if (branches.length > 1) {
      setBranches(branches.filter((_, i) => i !== index));
    }
  };

  const handleBranchChange = (index: number, field: keyof BranchFormData, value: any) => {
    const updated = [...branches];
    updated[index] = { ...updated[index], [field]: value };
    setBranches(updated);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('🚀 Starting registration process...');

      // Step 1: Create Firebase Auth user
      console.log('📝 Step 1: Creating Firebase Auth user...');
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log('✅ User created:', user.uid);

      // Step 2: Create Franchise
      console.log('🏢 Step 2: Creating Franchise...');
      const franchise = await franchiseService.create({
        name: `${clinicName} Franchise`,
        ownerId: user.uid,
        status: 'active',
      });
      console.log('✅ Franchise created:', franchise.id);

      // Step 3: Create Clinic
      console.log('🏥 Step 3: Creating Clinic...');
      const clinic = await clinicService.create({
        franchiseId: franchise.id,
        name: clinicName,
        address: clinicAddress,
        phone: clinicPhone,
        email: clinicEmail,
        status: 'active',
      });
      console.log('✅ Clinic created:', clinic.id);

      // Step 4: Create User document
      console.log('👤 Step 4: Creating User document...');
      await userService.create(user.uid, {
        email: user.email || email,
        displayName,
        role: 'franchise_owner',
        franchiseId: franchise.id,
        clinicId: clinic.id,
      });
      console.log('✅ User document created');

      // Step 5: Create Branches
      console.log('📍 Step 5: Creating Branches...');
      const createdBranches = [];
      for (let i = 0; i < branches.length; i++) {
        const branchData = branches[i];
        console.log(`Creating branch ${i + 1}/${branches.length}: ${branchData.name}`);
        const branch = await branchService.create({
          clinicId: clinic.id,
          name: branchData.name,
          address: branchData.address,
          phone: branchData.phone,
          email: branchData.email,
          officeHours: branchData.officeHours,
          services: branchData.services,
          status: 'active',
        });
        createdBranches.push(branch);
        console.log(`✅ Branch created: ${branch.id}`);
      }

      // Step 6: Create Free Subscription (trial)
      console.log('💳 Step 6: Creating Subscription...');
      await subscriptionService.create({
        franchiseId: franchise.id,
        planId: 'free',
        status: 'active',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days trial
      });
      console.log('✅ Subscription created');

      console.log('🎉 Registration completed successfully!');
      
      // Wait a bit for Firestore to sync
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Success - redirect to dashboard
      navigate('/app/dashboard');
    } catch (err: any) {
      console.error('❌ Registration error:', err);
      console.error('Error details:', {
        code: err.code,
        message: err.message,
        stack: err.stack,
      });
      
      // More helpful error messages
      if (err.code === 'auth/email-already-in-use') {
        setError('อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่นหรือเข้าสู่ระบบ');
      } else if (err.code === 'auth/weak-password') {
        setError('รหัสผ่านอ่อนแอเกินไป กรุณาใช้รหัสผ่านที่แข็งแกร่งกว่า');
      } else if (err.code === 'permission-denied' || err.message?.includes('permissions')) {
        setError('ไม่มีสิทธิ์ในการสร้างข้อมูล กรุณาติดต่อผู้ดูแลระบบ');
      } else {
        setError(err.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก กรุณาลองอีกครั้ง');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 via-white to-primary-50/30">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl w-full"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-8">
            {/* Progress Steps */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                {[1, 2, 3].map((s) => (
                  <div key={s} className="flex items-center flex-1">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                        step >= s
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {step > s ? '✓' : s}
                    </div>
                    {s < 3 && (
                      <div
                        className={`flex-1 h-1 mx-2 transition-all ${
                          step > s ? 'bg-primary-600' : 'bg-gray-200'
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span className={step === 1 ? 'font-semibold text-primary-600' : ''}>
                  ข้อมูลส่วนตัว
                </span>
                <span className={step === 2 ? 'font-semibold text-primary-600' : ''}>
                  ข้อมูลคลินิค
                </span>
                <span className={step === 3 ? 'font-semibold text-primary-600' : ''}>
                  สาขา
                </span>
              </div>
            </div>

            <form onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }}>
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center mb-6"
                  >
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    {error}
                  </motion.div>
                )}

                {/* Step 1: Personal Info */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-5"
                  >
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">ข้อมูลส่วนตัว</h2>
                      <p className="text-gray-600">กรุณากรอกข้อมูลส่วนตัวของคุณ</p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        ชื่อ-นามสกุล
                      </label>
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                        placeholder="ชื่อ-นามสกุล"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        อีเมล
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                        placeholder="your@email.com"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        รหัสผ่าน
                      </label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                        placeholder="อย่างน้อย 6 ตัวอักษร"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        ยืนยันรหัสผ่าน
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                        placeholder="ยืนยันรหัสผ่าน"
                        required
                      />
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Clinic Info */}
                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-5"
                  >
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">ข้อมูลคลินิค</h2>
                      <p className="text-gray-600">กรุณากรอกข้อมูลคลินิคของคุณ</p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        ชื่อคลินิค *
                      </label>
                      <input
                        type="text"
                        value={clinicName}
                        onChange={(e) => setClinicName(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                        placeholder="เช่น คลินิคความงาม ABC"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        ที่อยู่คลินิค * (ใช้ Google Maps)
                      </label>
                      <input
                        id="clinic-address"
                        type="text"
                        value={clinicAddress}
                        onChange={(e) => setClinicAddress(e.target.value)}
                        onFocus={() => {
                          if (mapsLoaded) {
                            setTimeout(() => {
                              initializeAutocomplete('clinic-address', (place) => {
                                setClinicAddress(place.formatted_address || place.name || '');
                                if (place.geometry?.location) {
                                  setClinicLatitude(place.geometry.location.lat());
                                  setClinicLongitude(place.geometry.location.lng());
                                }
                              });
                            }, 100);
                          }
                        }}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                        placeholder="พิมพ์เพื่อค้นหาที่อยู่..."
                        required
                      />
                      {clinicLatitude && clinicLongitude && (
                        <p className="mt-2 text-sm text-gray-500">
                          📍 พิกัด: {clinicLatitude.toFixed(6)}, {clinicLongitude.toFixed(6)}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          เบอร์โทร *
                        </label>
                        <input
                          type="tel"
                          value={clinicPhone}
                          onChange={(e) => setClinicPhone(e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                          placeholder="02-123-4567"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          อีเมลคลินิค *
                        </label>
                        <input
                          type="email"
                          value={clinicEmail}
                          onChange={(e) => setClinicEmail(e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                          placeholder="info@clinic.com"
                          required
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Branches */}
                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">สาขา</h2>
                        <p className="text-gray-600">เพิ่มสาขาของคุณ (อย่างน้อย 1 สาขา)</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddBranch}
                        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                      >
                        + เพิ่มสาขา
                      </button>
                    </div>

                    <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
                      {branches.map((branch, index) => (
                        <div
                          key={index}
                          className="border-2 border-gray-200 rounded-xl p-6 space-y-4"
                        >
                          <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">
                              สาขาที่ {index + 1}
                            </h3>
                            {branches.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveBranch(index)}
                                className="text-red-600 hover:text-red-700 text-sm"
                              >
                                ลบสาขา
                              </button>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              ชื่อสาขา *
                            </label>
                            <input
                              type="text"
                              value={branch.name}
                              onChange={(e) => handleBranchChange(index, 'name', e.target.value)}
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                              placeholder="เช่น สาขาสีลม"
                              required
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              ที่อยู่สาขา * (ใช้ Google Maps)
                            </label>
                            <input
                              id={`branch-address-${index}`}
                              type="text"
                              value={branch.address}
                              onChange={(e) => handleBranchChange(index, 'address', e.target.value)}
                              onFocus={() => {
                                if (mapsLoaded) {
                                  setTimeout(() => {
                                    initializeAutocomplete(`branch-address-${index}`, (place) => {
                                      handleBranchChange(
                                        index,
                                        'address',
                                        place.formatted_address || place.name || ''
                                      );
                                      if (place.geometry?.location) {
                                        handleBranchChange(index, 'latitude', place.geometry.location.lat());
                                        handleBranchChange(index, 'longitude', place.geometry.location.lng());
                                      }
                                    });
                                  }, 100);
                                }
                              }}
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                              placeholder="พิมพ์เพื่อค้นหาที่อยู่..."
                              required
                            />
                            {branch.latitude && branch.longitude && (
                              <p className="mt-2 text-sm text-gray-500">
                                📍 พิกัด: {branch.latitude.toFixed(6)}, {branch.longitude.toFixed(6)}
                              </p>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                เบอร์โทร *
                              </label>
                              <input
                                type="tel"
                                value={branch.phone}
                                onChange={(e) => handleBranchChange(index, 'phone', e.target.value)}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                                placeholder="02-123-4567"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                อีเมลสาขา *
                              </label>
                              <input
                                type="email"
                                value={branch.email}
                                onChange={(e) => handleBranchChange(index, 'email', e.target.value)}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all outline-none"
                                placeholder="silom@clinic.com"
                                required
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                <div>
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={loading}
                      className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                      ย้อนกลับ
                    </button>
                  )}
                </div>
                <div className="flex gap-3">
                  {step < 3 ? (
                    <button
                      type="submit"
                      className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50"
                    >
                      ถัดไป →
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl hover:from-primary-700 hover:to-primary-600 transition-colors disabled:opacity-50 flex items-center"
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          กำลังสมัครสมาชิก...
                        </>
                      ) : (
                        'สมัครสมาชิก'
                      )}
                    </button>
                  )}
                </div>
              </div>

              <p className="text-xs text-center text-gray-500 mt-6">
                มีบัญชีอยู่แล้ว?{' '}
                <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold transition-colors">
                  เข้าสู่ระบบ
                </Link>
              </p>
            </form>
          </div>
        </motion.div>
      </div>
    </PublicLayout>
  );
};

