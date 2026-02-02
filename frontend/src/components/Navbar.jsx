import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = token ? JSON.parse(atob(token.split('.')[1])).role : null;

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  if (!token) return null;

  // Variants نفسها من الصفحات السابقة
  const navVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: (i) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.4,
        ease: 'easeOut',
      },
    }),
    hover: { scale: 1.05, transition: { duration: 0.2 } },
    tap: { scale: 0.98, transition: { duration: 0.1 } },
  };

  const menuItems = [
    { to: '/dashboard', label: 'الداش بورد' },
    ...(role === 'admin'
      ? [
          { to: '/create-company', label: 'إنشاء شركة' },
          { to: '/admin-dashboard', label: 'إدارة الشركات' },
        ]
      : []),
  ];

  return (
    <motion.nav
      className="bg-gradient-to-r from-blue-900 to-blue-800 text-white shadow-2xl fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-opacity-90 border-b border-blue-700/50"
      initial="hidden"
      animate="visible"
      variants={navVariants}
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* اللوجو + الروابط اللي جمبه مباشرة (من اليمين) */}
          <div className="flex items-center space-x-8 space-x-reverse">
            {/* اللوجو */}
            <motion.div
              className="flex-shrink-0"
              variants={itemVariants}
              custom={0}
            >
              <Link
                to="/dashboard"
                className="text-2xl font-bold tracking-wider text-white hover:text-blue-300 transition duration-300"
              >
                HR System
              </Link>
            </motion.div>

            {/* الروابط تبدأ من ناحية اللوجو */}
            {menuItems.map((item, index) => (
              <motion.div
                key={item.to}
                variants={itemVariants}
                custom={index + 1}
                whileHover="hover"
                whileTap="tap"
              >
                <Link
                  to={item.to}
                  className="hover:bg-blue-700/50 px-4 py-2 rounded-lg text-sm font-medium transition duration-300"
                >
                  {item.label}
                </Link>
              </motion.div>
            ))}
          </div>

          {/* زر الهامبرجر على الموبايل */}
          <div className="md:hidden">
            <motion.button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-blue-700/50 focus:outline-none transition duration-200"
              aria-expanded={isMenuOpen}
              whileTap={{ scale: 0.95 }}
            >
              <span className="sr-only">فتح القائمة الرئيسية</span>
              <svg
                className={`h-6 w-6 ${isMenuOpen ? 'hidden' : 'block'}`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
              <svg
                className={`h-6 w-6 ${isMenuOpen ? 'block' : 'hidden'}`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </motion.button>
          </div>

          {/* زر تسجيل الخروج - ثابت في أقصى اليسار على الشاشات الكبيرة */}
          <div className="hidden md:block">
            <motion.button
              onClick={handleLogout}
              className="bg-red-600/80 hover:bg-red-700 px-5 py-2 rounded-lg text-sm font-medium transition duration-300 shadow-md"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
            >
              تسجيل الخروج
            </motion.button>
          </div>
        </div>
      </div>

      {/* القائمة المنسدلة على الموبايل */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            className="md:hidden overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
          >
            <div className="px-4 pt-2 pb-4 space-y-2 bg-blue-900/90 border-t border-blue-700/50">
              {menuItems.map((item) => (
                <motion.div
                  key={item.to}
                  whileHover={{ x: 8 }}
                  transition={{ duration: 0.2 }}
                >
                  <Link
                    to={item.to}
                    className="block hover:bg-blue-700/50 px-4 py-3 rounded-lg text-base font-medium transition duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}

              <motion.button
                onClick={handleLogout}
                className="block w-full text-right hover:bg-red-700/80 px-4 py-3 rounded-lg text-base font-medium transition duration-200 bg-red-600/70"
              >
                تسجيل الخروج
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
