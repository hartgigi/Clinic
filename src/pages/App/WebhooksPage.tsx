import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AppLayout } from '../../components/Layout/AppLayout';
import { useAuth } from '../../contexts/AuthContext';
import { branchService } from '../../services/firestore';

interface WebhookConfig {
  channel: 'line' | 'facebook' | 'instagram' | 'tiktok' | 'web';
  enabled: boolean;
  webhookUrl?: string;
  verifyToken?: string;
  accessToken?: string;
  secretKey?: string;
  pageId?: string;
  status: 'connected' | 'disconnected' | 'pending';
}

export const WebhooksPage = () => {
  const { userData } = useAuth();
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([
    {
      channel: 'line',
      enabled: false,
      status: 'disconnected',
    },
    {
      channel: 'facebook',
      enabled: false,
      status: 'disconnected',
    },
    {
      channel: 'instagram',
      enabled: false,
      status: 'disconnected',
    },
    {
      channel: 'tiktok',
      enabled: false,
      status: 'disconnected',
    },
    {
      channel: 'web',
      enabled: true,
      status: 'connected',
    },
  ]);

  const [editingChannel, setEditingChannel] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const channelInfo = {
    line: {
      name: 'LINE',
      icon: '💬',
      description: 'เชื่อมต่อ LINE Official Account เพื่อรับและตอบข้อความอัตโนมัติ',
      color: 'from-green-500 to-green-600',
      bgColor: 'from-green-50 to-green-100',
      docs: 'https://developers.line.biz/en/docs/messaging-api/',
    },
    facebook: {
      name: 'Facebook Messenger',
      icon: '📘',
      description: 'เชื่อมต่อ Facebook Page เพื่อรับและตอบข้อความอัตโนมัติ',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'from-blue-50 to-blue-100',
      docs: 'https://developers.facebook.com/docs/messenger-platform/',
    },
    instagram: {
      name: 'Instagram',
      icon: '📷',
      description: 'เชื่อมต่อ Instagram Business Account เพื่อรับและตอบข้อความอัตโนมัติ',
      color: 'from-pink-500 to-purple-600',
      bgColor: 'from-pink-50 to-purple-100',
      docs: 'https://developers.facebook.com/docs/instagram-platform/',
    },
    tiktok: {
      name: 'TikTok',
      icon: '🎵',
      description: 'เชื่อมต่อ TikTok เพื่อรับและตอบข้อความอัตโนมัติ',
      color: 'from-black to-gray-800',
      bgColor: 'from-gray-50 to-gray-100',
      docs: 'https://developers.tiktok.com/',
    },
    web: {
      name: 'Web Chat',
      icon: '🌐',
      description: 'แชทผ่านเว็บไซต์ (พร้อมใช้งานทันที)',
      color: 'from-indigo-500 to-indigo-600',
      bgColor: 'from-indigo-50 to-indigo-100',
      docs: null,
    },
  };

  const handleSave = async (channel: string, config: Partial<WebhookConfig>) => {
    try {
      setLoading(true);
      // TODO: Save to backend/Firestore
      console.log('Saving webhook config:', channel, config);
      
      setWebhooks(prev => prev.map(w => 
        w.channel === channel 
          ? { ...w, ...config, status: config.enabled ? 'pending' : 'disconnected' }
          : w
      ));
      
      setEditingChannel(null);
      // Simulate connection test
      setTimeout(() => {
        setWebhooks(prev => prev.map(w => 
          w.channel === channel && config.enabled
            ? { ...w, status: 'connected' }
            : w
        ));
      }, 2000);
    } catch (err) {
      console.error('Error saving webhook:', err);
      alert('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async (channel: string) => {
    try {
      setLoading(true);
      // TODO: Test webhook connection
      alert(`กำลังทดสอบการเชื่อมต่อ ${channelInfo[channel as keyof typeof channelInfo].name}...`);
    } catch (err) {
      console.error('Error testing connection:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Webhook Configuration</h1>
              <p className="text-gray-600 mt-1">ตั้งค่า webhook สำหรับรับข้อความจาก LINE, Facebook, Instagram, TikTok</p>
            </div>
          </div>
        </motion.div>

        {/* Info Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="text-3xl">ℹ️</div>
            <div>
              <h3 className="font-bold text-blue-900 mb-2">วิธีการทำงาน</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800">
                <li>ตั้งค่า webhook URL ในแต่ละแพลตฟอร์ม (LINE, Facebook, etc.)</li>
                <li>Backend จะรับข้อความจากลูกค้าและส่งให้ AI ตอบกลับอัตโนมัติ</li>
                <li>AI จะตอบกลับผ่าน webhook ไปยังแพลตฟอร์มที่ลูกค้าใช้</li>
                <li>ข้อความทั้งหมดจะถูกบันทึกในระบบเพื่อให้คุณดูได้</li>
              </ol>
              <p className="text-xs text-blue-700 mt-3">
                <strong>หมายเหตุ:</strong> ต้องมี Backend server ที่รองรับ webhook endpoints ก่อน
              </p>
            </div>
          </div>
        </motion.div>

        {/* Webhook Cards */}
        <div className="grid grid-cols-1 gap-6">
          {webhooks.map((webhook) => {
            const info = channelInfo[webhook.channel];
            const isEditing = editingChannel === webhook.channel;
            
            return (
              <motion.div
                key={webhook.channel}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`bg-white rounded-2xl shadow-xl border-2 ${
                  webhook.status === 'connected' ? 'border-green-300' : 
                  webhook.status === 'pending' ? 'border-yellow-300' : 
                  'border-gray-200'
                } overflow-hidden`}
              >
                <div className={`bg-gradient-to-r ${info.bgColor} p-6 border-b border-gray-200`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${info.color} flex items-center justify-center text-3xl shadow-lg`}>
                        {info.icon}
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">{info.name}</h2>
                        <p className="text-gray-600 mt-1">{info.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                        webhook.status === 'connected' ? 'bg-green-100 text-green-700' :
                        webhook.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {webhook.status === 'connected' ? '✓ เชื่อมต่อแล้ว' :
                         webhook.status === 'pending' ? '⏳ กำลังเชื่อมต่อ' :
                         '✗ ยังไม่เชื่อมต่อ'}
                      </span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={webhook.enabled}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEditingChannel(webhook.channel);
                            } else {
                              handleSave(webhook.channel, { enabled: false });
                            }
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary-600"></div>
                      </label>
                    </div>
                  </div>
                </div>

                {isEditing && webhook.channel !== 'web' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-6 space-y-4 bg-gray-50"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Webhook URL
                        </label>
                        <input
                          type="text"
                          value={webhook.webhookUrl || ''}
                          onChange={(e) => setWebhooks(prev => prev.map(w => 
                            w.channel === webhook.channel 
                              ? { ...w, webhookUrl: e.target.value }
                              : w
                          ))}
                          placeholder="https://your-backend.com/webhook/line"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          URL ที่แพลตฟอร์มจะส่งข้อความมา
                        </p>
                      </div>

                      {webhook.channel === 'line' && (
                        <>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Channel Access Token
                            </label>
                            <input
                              type="password"
                              value={webhook.accessToken || ''}
                              onChange={(e) => setWebhooks(prev => prev.map(w => 
                                w.channel === webhook.channel 
                                  ? { ...w, accessToken: e.target.value }
                                  : w
                              ))}
                              placeholder="LINE Channel Access Token"
                              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Channel Secret
                            </label>
                            <input
                              type="password"
                              value={webhook.secretKey || ''}
                              onChange={(e) => setWebhooks(prev => prev.map(w => 
                                w.channel === webhook.channel 
                                  ? { ...w, secretKey: e.target.value }
                                  : w
                              ))}
                              placeholder="LINE Channel Secret"
                              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                            />
                          </div>
                        </>
                      )}

                      {webhook.channel === 'facebook' && (
                        <>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Page Access Token
                            </label>
                            <input
                              type="password"
                              value={webhook.accessToken || ''}
                              onChange={(e) => setWebhooks(prev => prev.map(w => 
                                w.channel === webhook.channel 
                                  ? { ...w, accessToken: e.target.value }
                                  : w
                              ))}
                              placeholder="Facebook Page Access Token"
                              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Verify Token
                            </label>
                            <input
                              type="text"
                              value={webhook.verifyToken || ''}
                              onChange={(e) => setWebhooks(prev => prev.map(w => 
                                w.channel === webhook.channel 
                                  ? { ...w, verifyToken: e.target.value }
                                  : w
                              ))}
                              placeholder="Verify Token"
                              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Page ID
                            </label>
                            <input
                              type="text"
                              value={webhook.pageId || ''}
                              onChange={(e) => setWebhooks(prev => prev.map(w => 
                                w.channel === webhook.channel 
                                  ? { ...w, pageId: e.target.value }
                                  : w
                              ))}
                              placeholder="Facebook Page ID"
                              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                            />
                          </div>
                        </>
                      )}

                      {webhook.channel === 'instagram' && (
                        <>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Instagram Access Token
                            </label>
                            <input
                              type="password"
                              value={webhook.accessToken || ''}
                              onChange={(e) => setWebhooks(prev => prev.map(w => 
                                w.channel === webhook.channel 
                                  ? { ...w, accessToken: e.target.value }
                                  : w
                              ))}
                              placeholder="Instagram Access Token"
                              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                            />
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                      <button
                        onClick={() => setEditingChannel(null)}
                        className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors font-semibold"
                      >
                        ยกเลิก
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          const currentWebhook = webhooks.find(w => w.channel === webhook.channel);
                          if (currentWebhook) {
                            handleSave(webhook.channel, {
                              enabled: true,
                              webhookUrl: currentWebhook.webhookUrl,
                              accessToken: currentWebhook.accessToken,
                              secretKey: currentWebhook.secretKey,
                              verifyToken: currentWebhook.verifyToken,
                              pageId: currentWebhook.pageId,
                            });
                          }
                        }}
                        disabled={loading}
                        className="px-6 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-50 transition-colors font-semibold"
                      >
                        {loading ? 'กำลังบันทึก...' : 'บันทึก'}
                      </motion.button>
                      {info.docs && (
                        <a
                          href={info.docs}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl transition-colors font-semibold flex items-center gap-2"
                        >
                          <span>📖</span>
                          <span>เอกสาร</span>
                        </a>
                      )}
                    </div>
                  </motion.div>
                )}

                {webhook.channel === 'web' && (
                  <div className="p-6 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">
                          Web Chat พร้อมใช้งานทันที ไม่ต้องตั้งค่า webhook
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          เพียงแค่เพิ่ม widget code ในเว็บไซต์ของคุณ
                        </p>
                      </div>
                      <button className="px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-semibold">
                        ดู Widget Code
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
};


