import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const AdminDashboard = () => {
  const [companies, setCompanies] = useState([]);
  const [newName, setNewName] = useState('');
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [message, setMessage] = useState('');
  const [msgType, setMsgType] = useState(''); // 'success' أو 'error'
  const [loading, setLoading] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const token = localStorage.getItem('token');

  const fetchCompanies = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/companies`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCompanies(res.data || []);
    } catch (err) {
      setMessage('فشل جلب الشركات');
      setMsgType('error');
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const showMessage = (text, type = 'success') => {
    setMessage(text);
    setMsgType(type);
    setTimeout(() => {
      setMessage('');
      setMsgType('');
    }, 5000);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/api/companies`,
        { name: newName.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewName('');
      showMessage('تم إنشاء الشركة بنجاح');
      fetchCompanies();
    } catch (err) {
      const errorMsg = err.response?.data?.msg || 'فشل إنشاء الشركة';
      showMessage(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id) => {
    if (!editName.trim()) return;

    try {
      await axios.patch(
        `${API_URL}/api/companies/${id}`,
        { name: editName.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEditId(null);
      setEditName('');
      showMessage('تم تعديل الاسم بنجاح');
      fetchCompanies();
    } catch (err) {
      showMessage('فشل التعديل', 'error');
    }
  };

  const toggleActive = async (id, currentActive) => {
    try {
      await axios.patch(
        `${API_URL}/api/companies/${id}`,
        { isActive: !currentActive },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showMessage(`تم ${!currentActive ? 'تفعيل' : 'تعطيل'} الشركة بنجاح`);
      fetchCompanies();
    } catch (err) {
      showMessage('فشل تغيير الحالة', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف الشركة؟ سيتم حذفها نهائيًا.')) return;

    try {
      await axios.delete(`${API_URL}/api/companies/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showMessage('تم حذف الشركة بنجاح');
      fetchCompanies();
    } catch (err) {
      showMessage('فشل الحذف', 'error');
    }
  };

  // Variants للأنيميشن نفس اللي في الصفحات السابقة
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  };

  const sectionVariants = {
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
      className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 p-4 md:p-8 rtl text-right pt-20"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      style={{ direction: 'rtl' }}
    >
      <motion.div
        className="max-w-7xl mx-auto"
        variants={containerVariants}
      >
        <motion.h1
          className="text-3xl md:text-4xl font-bold mb-10 text-center text-white"
          variants={sectionVariants}
        >
          لوحة تحكم المدير
        </motion.h1>

        {/* نموذج إنشاء شركة جديدة */}
        <motion.div
          className="bg-white/10 backdrop-blur-lg p-6 md:p-8 rounded-2xl shadow-2xl border border-white/20 mb-10"
          variants={sectionVariants}
        >
          <h2 className="text-2xl font-bold mb-6 text-center text-white">إنشاء شركة جديدة</h2>
          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-4">
            <motion.input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم الشركة"
              className="flex-1 px-5 py-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 transition duration-300"
              required
              minLength={3}
              disabled={loading}
              whileFocus={{ scale: 1.02 }}
            />
            <motion.button
              type="submit"
              disabled={loading || !newName.trim()}
              className={`px-8 py-4 rounded-xl text-white font-medium shadow-lg transition duration-300 transform focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                loading || !newName.trim()
                  ? 'bg-blue-500/50 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 hover:scale-105 focus:ring-blue-500'
              }`}
              whileHover={{ scale: loading || !newName.trim() ? 1 : 1.05 }}
              whileTap={{ scale: loading || !newName.trim() ? 1 : 0.98 }}
            >
              {loading ? 'جاري الإنشاء...' : 'إنشاء'}
            </motion.button>
          </form>
        </motion.div>

        {/* قائمة الشركات */}
        <motion.div
          className="bg-white/10 backdrop-blur-lg p-6 md:p-8 rounded-2xl shadow-2xl border border-white/20 overflow-hidden"
          variants={sectionVariants}
        >
          <h2 className="text-2xl font-bold mb-6 text-center text-white">الشركات الحالية</h2>

          {companies.length === 0 ? (
            <p className="text-gray-300 text-center text-lg">لا توجد شركات بعد</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700/50">
                <thead>
                  <tr>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-200 bg-white/5">الاسم</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-200 bg-white/5">الحالة</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-200 bg-white/5">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/30">
                  {companies.map((comp) => (
                    <motion.tr
                      key={comp._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4 }}
                      className="hover:bg-white/5 transition duration-200"
                    >
                      <td className="px-6 py-5 whitespace-nowrap text-white">
                        {editId === comp._id ? (
                          <motion.input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full px-3 py-2 bg-white/10 border border-white/30 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50"
                            whileFocus={{ scale: 1.02 }}
                          />
                        ) : (
                          comp.name
                        )}
                      </td>

                      <td className="px-6 py-5 whitespace-nowrap">
                        <span
                          className={`px-4 py-2 rounded-full text-sm font-medium ${
                            comp.isActive
                              ? 'bg-green-600/30 text-green-300 border border-green-500/30'
                              : 'bg-red-600/30 text-red-300 border border-red-500/30'
                          }`}
                        >
                          {comp.isActive ? 'نشطة' : 'معطلة'}
                        </span>
                      </td>

                      <td className="px-6 py-5 whitespace-nowrap text-right space-x-3 space-x-reverse">
                        {editId === comp._id ? (
                          <>
                            <motion.button
                              onClick={() => handleUpdate(comp._id)}
                              className="text-green-400 hover:text-green-300 font-medium transition duration-200"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              حفظ
                            </motion.button>
                            <motion.button
                              onClick={() => {
                                setEditId(null);
                                setEditName('');
                              }}
                              className="text-gray-400 hover:text-gray-300 font-medium transition duration-200"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              إلغاء
                            </motion.button>
                          </>
                        ) : (
                          <motion.button
                            onClick={() => {
                              setEditId(comp._id);
                              setEditName(comp.name);
                            }}
                            className="text-blue-400 hover:text-blue-300 font-medium transition duration-200"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            تعديل
                          </motion.button>
                        )}

                        <motion.button
                          onClick={() => toggleActive(comp._id, comp.isActive)}
                          className={`font-medium transition duration-200 ${
                            comp.isActive ? 'text-orange-400 hover:text-orange-300' : 'text-green-400 hover:text-green-300'
                          }`}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {comp.isActive ? 'تعطيل' : 'تفعيل'}
                        </motion.button>

                        <motion.button
                          onClick={() => handleDelete(comp._id)}
                          className="text-red-400 hover:text-red-300 font-medium transition duration-200"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          حذف
                        </motion.button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* رسالة نجاح / خطأ */}
          <AnimatePresence>
            {message && (
              <motion.p
                className={`mt-8 text-center text-lg font-medium ${
                  msgType === 'success' ? 'text-green-400' : 'text-red-400'
                }`}
                variants={{
                  hidden: { opacity: 0, y: -20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
                }}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                {message}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default AdminDashboard;
