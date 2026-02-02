import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// Custom Illustrations (نفس الأيقونات اللي استخدمناها قبل كده)
const DashboardIllustration = ({ color }) => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const CreateCompanyIllustration = ({ color }) => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h-4m-4 0H5m12 0h2m-2 0h-2m-4-8a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const AdminDashboardIllustration = ({ color }) => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M9 17V7m0 10h6m-6 0H3m6 0h6m0 0v-4m0 4h6m-6 0h6" />
  </svg>
);

// أيقونة جديدة للموافقة على HR
const PendingHRIllustration = ({ color }) => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM6 17a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = token ? JSON.parse(atob(token.split('.')[1])).role : 'employee';

  const iconColor = 'rgb(59, 130, 246)';

  const menuItems = {
    admin: [
      { path: '/dashboard', label: 'الداش بورد', Icon: DashboardIllustration, borderColor: iconColor },
      { path: '/create-company', label: 'إنشاء شركة', Icon: CreateCompanyIllustration, borderColor: iconColor },
      { path: '/admin-dashboard', label: 'إدارة الشركات', Icon: AdminDashboardIllustration, borderColor: iconColor },
      { path: '/admin/pending-hr', label: 'موافقة على حسابات HR', Icon: PendingHRIllustration, borderColor: iconColor },
    ],
    hr: [
      { path: '/dashboard', label: 'الداش بورد', Icon: DashboardIllustration, borderColor: iconColor },
    ],
    employee: [
      { path: '/dashboard', label: 'الداش بورد', Icon: DashboardIllustration, borderColor: iconColor },
    ],
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.95 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
        type: 'spring',
        stiffness: 120,
        damping: 15,
        delay: i * 0.1,
      },
    }),
    hover: {
      scale: 1.05,
      boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
      transition: { duration: 0.2 },
    },
    tap: { scale: 0.98, transition: { duration: 0.1 } },
  };

  useEffect(() => {
    if (!token) {
      navigate('/');
    }
  }, [navigate, token]);

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 p-4 rtl text-right pt-20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      style={{ direction: 'rtl' }}
    >
      <motion.div
        className="max-w-7xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="text-center mb-10"
          variants={cardVariants}
          custom={0}
        >
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">مرحباً بك في الداش بورد</h1>
          <p className="text-lg text-gray-300">
            هنا يمكنك الوصول إلى جميع الخدمات المتاحة لدورك
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          variants={containerVariants}
        >
          {menuItems[role]?.map((item, index) => (
            <motion.a
              key={item.path}
              custom={index}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              whileHover="hover"
              whileTap="tap"
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                navigate(item.path);
              }}
              className="bg-white/10 backdrop-blur-lg rounded-2xl overflow-hidden shadow-2xl cursor-pointer relative no-underline block border border-white/20"
              style={{ borderTop: `4px solid ${item.borderColor}` }}
              role="button"
              aria-label={item.label}
            >
              <div className="p-6 flex flex-col items-center text-center">
                <item.Icon color={item.borderColor} />
                <h3 className="mt-4 text-lg font-semibold text-white">{item.label}</h3>
                <p className="mt-2 text-sm text-gray-300">
                  انقر للانتقال إلى {item.label}
                </p>
              </div>
              <motion.div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                initial={{ border: '2px solid transparent' }}
                whileHover={{
                  border: `2px solid ${item.borderColor}`,
                  transition: { duration: 0.3, ease: 'easeInOut' },
                }}
              />
            </motion.a>
          )) || (
            <motion.p
              className="text-gray-400 text-center col-span-full text-xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              لا توجد خيارات متاحة لهذا الدور حاليًا
            </motion.p>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default Dashboard;
