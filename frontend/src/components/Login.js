import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Login = () => {
  const [employeeCode, setEmployeeCode] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState(''); // 'success' أو 'error'
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setMsgType('');

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

      const res = await axios.post(`${API_URL}/api/auth/login`, {
        employeeCode,
        password,
      });

      // حفظ التوكن
      localStorage.setItem('token', res.data.token);

      setMsg('تم تسجيل الدخول بنجاح');
      setMsgType('success');

      // توجيه بعد 1.5 ثانية
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      console.error('Login error:', err);

      let errorMessage = 'حدث خطأ أثناء تسجيل الدخول';

      if (err.response && err.response.data && err.response.data.msg) {
        errorMessage = err.response.data.msg;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setMsg(errorMessage);
      setMsgType('error');
    }
  };

  // Variants للأنيميشن مشابه للـ Dashboard
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  };

  const formVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
        type: 'spring',
        stiffness: 120,
        damping: 15,
      },
    },
  };

  const messageVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
  };

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex items-center justify-center p-4 rtl text-right"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      style={{ direction: 'rtl' }}
    >
      <motion.div
        className="w-full max-w-md"
        variants={formVariants}
      >
        <motion.form
          onSubmit={handleSubmit}
          className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-2xl border border-white/20"
        >
          <motion.h2
            className="text-3xl font-bold mb-8 text-center text-white"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            تسجيل الدخول
          </motion.h2>

          <div className="mb-6">
            <motion.input
              type="text"
              placeholder="كود الموظف"
              value={employeeCode}
              onChange={(e) => setEmployeeCode(e.target.value.trim())}
              className="w-full px-5 py-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 transition duration-300"
              required
              autoComplete="off"
              whileFocus={{ scale: 1.02 }}
            />
          </div>

          <div className="mb-8">
            <motion.input
              type="password"
              placeholder="كلمة المرور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 transition duration-300"
              required
              autoComplete="current-password"
              whileFocus={{ scale: 1.02 }}
            />
          </div>

          <motion.button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-4 rounded-xl shadow-lg transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            تسجيل الدخول
          </motion.button>

          <AnimatePresence>
            {msg && (
              <motion.p
                className={`mt-6 text-center font-medium text-lg ${
                  msgType === 'success' ? 'text-green-400' : 'text-red-400'
                }`}
                variants={messageVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                {msg}
              </motion.p>
            )}
          </AnimatePresence>

          <motion.p
            className="mt-8 text-center text-gray-300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            ليس لديك حساب؟{' '}
            <Link
              to="/register"
              className="text-blue-400 hover:text-blue-300 font-medium underline transition duration-200"
            >
              إنشاء حساب جديد
            </Link>
          </motion.p>
        </motion.form>
      </motion.div>
    </motion.div>
  );
};

export default Login;
