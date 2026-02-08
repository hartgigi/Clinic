import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PublicLayout } from '../../components/Layout/PublicLayout';
import { FadeIn, StaggerContainer, StaggerItem } from '../../components/Animations/FadeIn';

export const LandingPage = () => {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-50 via-white to-primary-50 py-20 lg:py-32 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <FadeIn direction="down" delay={0.1}>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="inline-block mb-6"
              >
                <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-primary-100 text-primary-700 border border-primary-200">
                  <span className="w-2 h-2 bg-primary-600 rounded-full mr-2 animate-pulse"></span>
                  AI-Powered Customer Service
                </span>
              </motion.div>
            </FadeIn>

            <FadeIn direction="up" delay={0.2}>
              <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-6 leading-tight">
                AI Chatbot ที่ตอบเหมือน
                <br />
                <span className="bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
                  พนักงานจริง
                </span>
              </h1>
            </FadeIn>

            <FadeIn direction="up" delay={0.3}>
              <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
                ไม่ใช่บอทแข็ง ๆ แต่เป็น <span className="font-semibold text-gray-900">AI Agent</span> ที่เข้าใจบริบท
                <br />
                ตอบคำถามได้เหมือนมนุษย์ ช่วยคลินิคความงาม ทันตกรรม และสปา ตอบแชทลูกค้า 24/7
              </p>
            </FadeIn>

            <FadeIn direction="up" delay={0.4}>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    to="/register"
                    className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-500 rounded-xl shadow-lg shadow-primary-500/50 hover:shadow-xl hover:shadow-primary-500/50 transition-all duration-300 overflow-hidden"
                  >
                    <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-primary-700 to-primary-600 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></span>
                    <span className="relative flex items-center">
                      เริ่มใช้งานฟรี
                      <svg className="ml-2 w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </span>
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    to="/features"
                    className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-primary-600 bg-white rounded-xl border-2 border-primary-200 hover:border-primary-300 hover:bg-primary-50 transition-all duration-300 shadow-sm hover:shadow-md"
                  >
                    ดูฟีเจอร์ทั้งหมด
                  </Link>
                </motion.div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Features Preview */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn direction="down">
            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                ทำไมต้อง <span className="text-primary-600">ClinicAI</span>?
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                AI ที่เข้าใจธุรกิจคลินิคจริง ๆ ไม่ใช่แค่ตอบคำถาม แต่เข้าใจบริบทและช่วยเพิ่มยอดขาย
              </p>
            </div>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: '🤖',
                title: 'AI Agent หลายตัว',
                description: 'ตอบคำถามทั่วไป Follow-up ลูกค้า Post-care หลังทำบริการ และส่งโปรโมชันอัตโนมัติ',
                gradient: 'from-blue-50 to-indigo-50',
                border: 'border-blue-200',
              },
              {
                icon: '💬',
                title: 'รองรับหลายช่องทาง',
                description: 'Web Chat, LINE, Facebook, Instagram, TikTok จัดการทุกแชทในที่เดียว',
                gradient: 'from-purple-50 to-pink-50',
                border: 'border-purple-200',
              },
              {
                icon: '🏢',
                title: 'Multi-tenant',
                description: 'รองรับแฟรนไชส์ → คลินิค → สาขา ข้อมูลแยกกันชัดเจน',
                gradient: 'from-emerald-50 to-teal-50',
                border: 'border-emerald-200',
              },
            ].map((feature, index) => (
              <StaggerItem key={index} delay={index * 0.1}>
                <motion.div
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={`p-8 rounded-2xl bg-gradient-to-br ${feature.gradient} border ${feature.border} shadow-soft hover:shadow-xl transition-all duration-300 cursor-pointer group`}
                >
                  <motion.div
                    initial={{ scale: 1 }}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="text-5xl mb-6 inline-block"
                  >
                    {feature.icon}
                  </motion.div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-primary-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <FadeIn direction="down">
            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                ทำงานอย่างไร?
              </h2>
              <p className="text-xl text-gray-600">ง่าย ๆ เพียง 4 ขั้นตอน</p>
            </div>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '1', title: 'ตั้งค่า', desc: 'เพิ่มข้อมูลคลินิค บริการ ราคา', color: 'from-blue-500 to-indigo-500' },
              { step: '2', title: 'เชื่อมต่อ', desc: 'เชื่อม LINE, Facebook, Instagram', color: 'from-purple-500 to-pink-500' },
              { step: '3', title: 'เปิดใช้งาน', desc: 'AI Agent เริ่มตอบแชทอัตโนมัติ', color: 'from-emerald-500 to-teal-500' },
              { step: '4', title: 'ติดตาม', desc: 'ดูสถิติและจัดการแชทใน Dashboard', color: 'from-orange-500 to-red-500' },
            ].map((item, index) => (
              <StaggerItem key={item.step} delay={index * 0.1}>
                <motion.div
                  whileHover={{ y: -8 }}
                  className="text-center group"
                >
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className={`w-20 h-20 bg-gradient-to-br ${item.color} text-white rounded-2xl flex items-center justify-center text-3xl font-bold mx-auto mb-6 shadow-lg group-hover:shadow-xl transition-all duration-300`}
                  >
                    {item.step}
                  </motion.div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-primary-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 relative overflow-hidden">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}
        ></div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <FadeIn direction="up">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-5xl font-bold text-white mb-6"
            >
              พร้อมเริ่มใช้งานแล้วหรือยัง?
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-xl md:text-2xl text-primary-100 mb-10"
            >
              เริ่มทดลองใช้งานฟรี ไม่ต้องใส่บัตรเครดิต
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Link
                to="/register"
                className="group inline-flex items-center justify-center px-10 py-5 text-lg font-semibold text-primary-600 bg-white rounded-xl shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300"
              >
                สมัครใช้งานตอนนี้
                <svg className="ml-2 w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            </motion.div>
          </FadeIn>
        </div>
      </section>
    </PublicLayout>
  );
};
