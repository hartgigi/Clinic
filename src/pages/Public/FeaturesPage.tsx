import { motion } from 'framer-motion';
import { PublicLayout } from '../../components/Layout/PublicLayout';
import { Link } from 'react-router-dom';
import { FadeIn, StaggerContainer, StaggerItem } from '../../components/Animations/FadeIn';

export const FeaturesPage = () => {
  const features = [
    {
      icon: '🤖',
      title: 'AI Agent หลายตัว',
      description: 'มี AI Agent เฉพาะทางสำหรับแต่ละงาน: ตอบคำถามทั่วไป, Follow-up, Post-care, ส่งโปรโมชัน',
      gradient: 'from-blue-500/10 to-indigo-500/10',
      iconBg: 'from-blue-500 to-indigo-500',
    },
    {
      icon: '💬',
      title: 'รองรับหลายช่องทาง',
      description: 'Web Chat, LINE, Facebook Messenger, Instagram, TikTok - จัดการทุกแชทในที่เดียว',
      gradient: 'from-purple-500/10 to-pink-500/10',
      iconBg: 'from-purple-500 to-pink-500',
    },
    {
      icon: '🎨',
      title: 'ปรับแต่ง Tone',
      description: 'เลือกได้ว่าจะให้ AI ตอบแบบเป็นกันเอง สุภาพ หรือตามสไตล์แบรนด์ของคุณ',
      gradient: 'from-rose-500/10 to-orange-500/10',
      iconBg: 'from-rose-500 to-orange-500',
    },
    {
      icon: '⏰',
      title: 'ตั้งเวลาทำงาน',
      description: 'กำหนด Office Hours ให้ AI รู้ว่าควรตอบแชทเมื่อไหร่ และบอกลูกค้าเมื่ออยู่นอกเวลาทำงาน',
      gradient: 'from-emerald-500/10 to-teal-500/10',
      iconBg: 'from-emerald-500 to-teal-500',
    },
    {
      icon: '📊',
      title: 'Dashboard ครบครัน',
      description: 'ดูสถิติแชท ลูกค้าใหม่ Follow-up ที่ยังไม่ปิด และกราฟรายวัน/รายเดือน',
      gradient: 'from-cyan-500/10 to-blue-500/10',
      iconBg: 'from-cyan-500 to-blue-500',
    },
    {
      icon: '🏢',
      title: 'Multi-tenant Architecture',
      description: 'รองรับโครงสร้างแฟรนไชส์ → คลินิค → สาขา ข้อมูลแยกกันชัดเจน',
      gradient: 'from-violet-500/10 to-purple-500/10',
      iconBg: 'from-violet-500 to-purple-500',
    },
    {
      icon: '👥',
      title: 'จัดการทีม',
      description: 'กำหนดสิทธิ์ผู้ใช้: Super Admin, Franchise Owner, Branch Admin',
      gradient: 'from-amber-500/10 to-yellow-500/10',
      iconBg: 'from-amber-500 to-yellow-500',
    },
    {
      icon: '🔒',
      title: 'ปลอดภัย',
      description: 'ข้อมูลลูกค้าและแชทถูกแยกตาม Branch ไม่ share ข้อมูลกันข้ามสาขา',
      gradient: 'from-red-500/10 to-rose-500/10',
      iconBg: 'from-red-500 to-rose-500',
    },
    {
      icon: '📈',
      title: 'Market Insight',
      description: 'AI วิเคราะห์ข้อมูลและให้คำแนะนำเพื่อเพิ่มยอดขาย',
      gradient: 'from-green-500/10 to-emerald-500/10',
      iconBg: 'from-green-500 to-emerald-500',
    },
  ];

  return (
    <PublicLayout>
      <div className="bg-gradient-to-b from-white to-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn direction="down">
            <div className="text-center mb-20">
              <motion.span
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="inline-block mb-4 px-4 py-2 rounded-full text-sm font-medium bg-primary-100 text-primary-700 border border-primary-200"
              >
                ฟีเจอร์ครบครัน
              </motion.span>
              <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6">
                ทุกสิ่งที่คุณต้องการ
                <br />
                <span className="bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
                  ในที่เดียว
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                ClinicAI ไม่ใช่แค่ Chatbot แต่เป็น AI Agent ที่เข้าใจธุรกิจคลินิคจริง ๆ
                <br />
                พร้อมฟีเจอร์ที่ออกแบบมาเพื่อช่วยให้ธุรกิจของคุณเติบโต
              </p>
            </div>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {features.map((feature, index) => (
              <StaggerItem key={index} delay={index * 0.05}>
                <motion.div
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="group relative p-8 rounded-2xl bg-white border border-gray-200 hover:border-primary-300 shadow-soft hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: `linear-gradient(135deg, ${feature.gradient.split(' ')[0].replace('/10', '')}20, ${feature.gradient.split(' ')[2].replace('/10', '')}20)` }}></div>
                  <div className="relative z-10">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.iconBg} flex items-center justify-center text-3xl mb-6 shadow-lg`}
                    >
                      {feature.icon}
                    </motion.div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-primary-600 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <FadeIn direction="up" delay={0.3}>
            <div className="text-center">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/pricing"
                  className="inline-flex items-center justify-center px-10 py-4 text-lg font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 rounded-xl shadow-lg shadow-primary-500/50 hover:shadow-xl hover:shadow-primary-500/50 transition-all duration-300"
                >
                  ดูแพ็กเกจและราคา
                  <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              </motion.div>
            </div>
          </FadeIn>
        </div>
      </div>
    </PublicLayout>
  );
};
