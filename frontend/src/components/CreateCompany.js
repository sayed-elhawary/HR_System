import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const CreateCompany = () => {
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState(''); // 'success' أو 'error'
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setMsgType('');

    if (!name.trim()) return;

    setLoading(true);

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const token = localStorage.getItem('token');

      await axios.post(
        `${API_URL}/api/companies`,
        { name: name.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMsg('تم إنشاء الشركة بنجاح');
      setMsgType('success');
      setName('');

      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      console.error('Create company error:', err);

      const errorMsg = err.response?.data?.msg || err.message || 'حدث خطأ أثناء الإنشاء';
      setMsg(errorMsg);
      setMsgType('error');
    } finally {
      setLoading(false);
    }
  };

  // Variants للأنيميشن مشابهة للـ Login/Register/Dashboard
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
            إنشاء شركة جديدة
          </motion.h2>

          {/* حقل اسم الشركة */}
          <div className="mb-8">
            <motion.input
              type="text"
              placeholder="اسم الشركة"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-5 py-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 transition duration-300"
              required
              minLength={2}
              disabled={loading}
              whileFocus={{ scale: 1.02 }}
            />
          </div>

          {/* زر الإنشاء */}
          <motion.button
            type="submit"
            disabled={loading || !name.trim()}
            className={`w-full py-4 rounded-xl text-white font-medium shadow-lg transition duration-300 transform focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${
              loading || !name.trim()
                ? 'bg-blue-500/50 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 hover:scale-105 focus:ring-blue-500'
            }`}
            whileHover={{ scale: loading || !name.trim() ? 1 : 1.05 }}
            whileTap={{ scale: loading || !name.trim() ? 1 : 0.98 }}
          >
            {loading ? 'جاري الإنشاء...' : 'إنشاء الشركة'}
          </motion.button>

          {/* رسالة النجاح / الخطأ */}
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
        </motion.form>
      </motion.div>
    </motion.div>
  );
};

export default CreateCompany;
