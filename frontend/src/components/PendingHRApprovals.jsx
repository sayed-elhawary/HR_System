// src/components/PendingHRApprovals.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const PendingHRApprovals = () => {
  const [pendingHR, setPendingHR] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [msgType, setMsgType] = useState(''); // 'success' أو 'error'
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const token = localStorage.getItem('token');

  const fetchPendingHR = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/admin/pending-hr`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPendingHR(res.data);
    } catch (err) {
      showMessage('فشل جلب الحسابات المنتظرة', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingHR();
  }, []);

  const showMessage = (text, type = 'success') => {
    setMessage(text);
    setMsgType(type);
    setTimeout(() => {
      setMessage('');
      setMsgType('');
    }, 5000);
  };

  const handleApprove = async (id) => {
    if (!window.confirm('هل أنت متأكد من الموافقة على هذا الحساب؟')) return;

    try {
      await axios.patch(
        `${API_URL}/api/admin/approve-hr/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showMessage('تمت الموافقة على الحساب بنجاح');
      fetchPendingHR(); // تحديث القائمة
    } catch (err) {
      showMessage('فشل الموافقة', 'error');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('هل أنت متأكد من رفض هذا الحساب؟')) return;

    try {
      await axios.patch(
        `${API_URL}/api/admin/reject-hr/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showMessage('تم رفض الحساب بنجاح');
      fetchPendingHR(); // تحديث القائمة
    } catch (err) {
      showMessage('فشل الرفض', 'error');
    }
  };

  // Variants للأنيميشن نفس اللي في الصفحات السابقة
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
      scale: 1.03,
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
      transition: { duration: 0.25 },
    },
  };

  const messageVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
  };

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 p-4 md:p-8 rtl text-right pt-20"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      style={{ direction: 'rtl' }}
    >
      <motion.div className="max-w-7xl mx-auto">
        <motion.h1
          className="text-3xl md:text-4xl font-bold mb-10 text-center text-white"
          variants={cardVariants}
          custom={0}
        >
          الموافقة على حسابات الموارد البشرية (HR)
        </motion.h1>

        <AnimatePresence>
          {message && (
            <motion.p
              className={`text-center text-lg font-medium mb-8 ${
                msgType === 'success' ? 'text-green-400' : 'text-red-400'
              }`}
              variants={messageVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {message}
            </motion.p>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="text-center text-gray-300 text-xl">جاري تحميل الحسابات المنتظرة...</div>
        ) : pendingHR.length === 0 ? (
          <motion.p
            className="text-center text-gray-400 text-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            لا توجد حسابات HR تحت المراجعة حاليًا
          </motion.p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pendingHR.map((user, index) => (
              <motion.div
                key={user._id}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                whileHover="hover"
                className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-2xl border border-white/20"
              >
                <h3 className="text-xl font-bold text-white mb-2">
                  {user.employeeCode}
                </h3>
                <p className="text-gray-300 mb-1">
                  الدور: <span className="font-medium text-blue-300">HR</span>
                </p>
                <p className="text-gray-300 mb-4">
                  الشركة: <span className="font-medium text-blue-300">
                    {user.company?.name || 'غير محدد'}
                  </span>
                </p>
                <p className="text-sm text-gray-400 mb-6">
                  تاريخ التسجيل: {new Date(user.createdAt).toLocaleDateString('ar-EG')}
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <motion.button
                    onClick={() => handleApprove(user._id)}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium transition duration-300 shadow-md"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    موافقة
                  </motion.button>

                  <motion.button
                    onClick={() => handleReject(user._id)}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-medium transition duration-300 shadow-md"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    رفض
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default PendingHRApprovals;
