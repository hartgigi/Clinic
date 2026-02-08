import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AppLayout } from '../../components/Layout/AppLayout';
import { useAuth } from '../../contexts/AuthContext';
import { conversationService, messageService, customerService } from '../../services/firestore';
import type { Conversation, Message, ConversationStatus, Customer } from '../../types';
import { serverTimestamp } from 'firebase/firestore';

export const ConversationDetailPage = () => {
  const { conversationId } = useParams<{ conversationId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { userData } = useAuth();
  
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const conversationIdFromQuery = searchParams.get('conversationId');
    const id = conversationId || conversationIdFromQuery;
    
    if (!id) {
      navigate('/app/conversations');
      return;
    }

    fetchConversationData(id);
  }, [conversationId, searchParams]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversationData = async (id: string) => {
    try {
      setLoading(true);
      
      const conv = await conversationService.getById(id);
      if (!conv) {
        navigate('/app/conversations');
        return;
      }

      setConversation(conv);

      // Fetch customer
      if (conv.customerId) {
        try {
          const cust = await customerService.getById(conv.customerId);
          setCustomer(cust);
        } catch (err) {
          console.warn('Could not fetch customer:', err);
        }
      }

      // Fetch messages
      const msgs = await messageService.getByConversation(id);
      setMessages(msgs);
    } catch (err) {
      console.error('Error fetching conversation:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !conversation || sending) return;

    try {
      setSending(true);
      
      // Create message
      const messageData: Omit<Message, 'id' | 'timestamp' | 'createdAt'> = {
        conversationId: conversation.id,
        sender: 'user',
        content: newMessage.trim(),
        branchId: conversation.branchId,
      };

      await messageService.create(messageData);

      // Update conversation lastMessageAt
      await conversationService.update(conversation.id, {
        lastMessageAt: new Date().toISOString(),
      });

      // Refresh messages
      const updatedMessages = await messageService.getByConversation(conversation.id);
      setMessages(updatedMessages);

      setNewMessage('');
    } catch (err) {
      console.error('Error sending message:', err);
      alert('เกิดข้อผิดพลาดในการส่งข้อความ');
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (newStatus: ConversationStatus) => {
    if (!conversation || updatingStatus) return;

    try {
      setUpdatingStatus(true);
      await conversationService.updateStatus(conversation.id, newStatus);
      
      const updated = await conversationService.getById(conversation.id);
      if (updated) setConversation(updated);
    } catch (err) {
      console.error('Error updating status:', err);
      alert('เกิดข้อผิดพลาดในการอัพเดทสถานะ');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const channelIcons: Record<string, string> = {
    web: '🌐',
    line: '💬',
    facebook: '📘',
    instagram: '📷',
    tiktok: '🎵',
  };

  const statusLabels: Record<string, { label: string; color: string; bgColor: string }> = {
    new: { label: 'ใหม่', color: 'text-blue-800', bgColor: 'bg-blue-100' },
    following: { label: 'กำลังติดตาม', color: 'text-amber-800', bgColor: 'bg-amber-100' },
    booked: { label: 'จองแล้ว', color: 'text-green-800', bgColor: 'bg-green-100' },
    done: { label: 'เสร็จสิ้น', color: 'text-gray-800', bgColor: 'bg-gray-100' },
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'เมื่อสักครู่';
    if (diffMins < 60) return `${diffMins} นาทีที่แล้ว`;
    if (diffHours < 24) return `${diffHours} ชั่วโมงที่แล้ว`;
    if (diffDays < 7) return `${diffDays} วันที่แล้ว`;
    
    return date.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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

  if (!conversation) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-gray-500 text-lg">ไม่พบการสนทนา</p>
            <button
              onClick={() => navigate('/app/conversations')}
              className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              กลับไปหน้ารายการ
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const statusInfo = statusLabels[conversation.status] || statusLabels.new;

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
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/app/conversations')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{channelIcons[conversation.channel] || '💬'}</span>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      {customer?.name || `แชท #${conversation.id.slice(-6)}`}
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                      {conversation.channel.toUpperCase()} • {formatDate(conversation.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={conversation.status}
                onChange={(e) => handleStatusChange(e.target.value as ConversationStatus)}
                disabled={updatingStatus}
                className={`px-4 py-2 rounded-xl font-semibold border-2 transition-all ${
                  statusInfo.bgColor
                } ${statusInfo.color} border-transparent hover:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-500`}
              >
                <option value="new">ใหม่</option>
                <option value="following">กำลังติดตาม</option>
                <option value="booked">จองแล้ว</option>
                <option value="done">เสร็จสิ้น</option>
              </select>
            </div>
          </div>

          {/* Customer Info */}
          {customer && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">ชื่อลูกค้า</p>
                  <p className="font-semibold text-gray-900">{customer.name || '-'}</p>
                </div>
                {customer.phone && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">เบอร์โทร</p>
                    <p className="font-semibold text-gray-900">{customer.phone}</p>
                  </div>
                )}
                {customer.email && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">อีเมล</p>
                    <p className="font-semibold text-gray-900">{customer.email}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>

        {/* Messages */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-200 flex flex-col"
          style={{ height: 'calc(100vh - 400px)', minHeight: '500px' }}
        >
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <AnimatePresence>
              {messages.map((message, index) => {
                const isUser = message.sender === 'user';
                const isAI = message.sender === 'ai';
                
                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-start gap-3 max-w-[70%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                      {/* Avatar */}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isUser 
                          ? 'bg-primary-600 text-white' 
                          : isAI 
                          ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}>
                        {isUser ? '👤' : isAI ? '🤖' : '💬'}
                      </div>

                      {/* Message Content */}
                      <div className={`rounded-2xl px-4 py-3 ${
                        isUser
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                        <p className={`text-xs mt-2 ${
                          isUser ? 'text-primary-100' : 'text-gray-500'
                        }`}>
                          {formatDate(message.createdAt || message.timestamp)}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="border-t border-gray-200 p-4 bg-gray-50">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="พิมพ์ข้อความ..."
                  rows={1}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-none"
                  style={{ minHeight: '48px', maxHeight: '120px' }}
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || sending}
                className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold flex items-center gap-2"
              >
                {sending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    <span>กำลังส่ง...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    <span>ส่ง</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
};

