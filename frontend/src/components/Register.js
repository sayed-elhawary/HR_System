import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Register = () => {
  const [employeeCode, setEmployeeCode] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [companyId, setCompanyId] = useState('');
  const [companies, setCompanies] = useState([]);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState(''); // 'success' أو 'error'
  const [loadingCompanies, setLoadingCompanies] = useState(true); // حالة تحميل الشركات
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoadingCompanies(true);
      setMsg('');
      setMsgType('');

      try {
        const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        // الروت العام غير المحمي
        const res = await axios.get(`${API_URL}/api/companies/public-active`);
        setCompanies(res.data || []);
      } catch (err) {
        console.error('Error fetching companies:', err);
        setMsg('تعذر جلب قائمة الشركات. تأكد من وجود شركات نشطة في النظام.');
        setMsgType('error');
      } finally {
        setLoadingCompanies(false);
      }
    };

    fetchCompanies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setMsgType('');

    // تحقق قبل الإرسال
    if (role !== 'employee' && !companyId) {
      setMsg('يرجى اختيار الشركة');
      setMsgType('error');
      return;
    }

    if (role !== 'employee' && companies.length === 0 && !loadingCompanies) {
      setMsg('لا توجد شركات متاحة حاليًا، تواصل مع الإدارة');
      setMsgType('error');
      return;
    }

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const payload = {
        employeeCode: employeeCode.trim(),
        password,
        role,
        companyId: companyId || undefined,
      };

      const res = await axios.post(`${API_URL}/api/auth/register`, payload);

      setMsg('تم إنشاء الحساب بنجاح');
      setMsgType('success');

      // توجيه بعد 1.5 ثانية
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      console.error('Registration error:', err);
      let errorMessage = 'حدث خطأ أثناء التسجيل';
      if (err.response?.data?.msg) {
        errorMessage = err.response.data.msg;
      } else if (err.message) {
        errorMessage = err.message;
      }
      setMsg(errorMessage);
      setMsgType('error');
    }
  };

  // Variants للأنيميشن (نفس اللي في النسخة السابقة)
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
            إنشاء حساب جديد
          </motion.h2>

          {/* حقل كود الموظف */}
          <div className="mb-6">
            <motion.input
              type="text"
              placeholder="كود الموظف"
              value={employeeCode}
              onChange={(e) => setEmployeeCode(e.target.value.trim())}
              className="w-full px-5 py-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/50 transition duration-300"
              required
              autoComplete="off"
              whileFocus={{ scale: 1.02 }}
            />
          </div>

          {/* حقل كلمة المرور */}
          <div className="mb-6">
            <motion.input
              type="password"
              placeholder="كلمة المرور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/50 transition duration-300"
              required
              autoComplete="new-password"
              minLength={6}
              whileFocus={{ scale: 1.02 }}
            />
          </div>

          {/* اختيار الدور */}
          <div className="mb-6">
            <motion.select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-5 py-4 bg-white/10 border border-white/30 rounded-xl text-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/50 transition duration-300 appearance-none"
              whileFocus={{ scale: 1.02 }}
            >
              <option value="hr" className="bg-gray-900 text-white">موظف موارد بشرية (HR)</option>
              <option value="employee" className="bg-gray-900 text-white">موظف (Employee)</option>
            </motion.select>
          </div>

          {/* اختيار الشركة */}
          <div className="mb-8">
            <motion.select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className="w-full px-5 py-4 bg-white/10 border border-white/30 rounded-xl text-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/50 transition duration-300 appearance-none"
              required={role !== 'employee'}
              disabled={loadingCompanies || companies.length === 0}
              whileFocus={{ scale: 1.02 }}
            >
              <option value="" className="bg-gray-900 text-gray-400">
                {loadingCompanies ? 'جاري تحميل الشركات...' : 'اختر الشركة'}
              </option>

              {companies.length === 0 && !loadingCompanies ? (
                <option disabled className="bg-gray-900 text-gray-400">
                  لا توجد شركات متاحة حاليًا
                </option>
              ) : (
                companies.map((comp) => (
                  <option key={comp._id} value={comp._id} className="bg-gray-900 text-white">
                    {comp.name}
                  </option>
                ))
              )}
            </motion.select>
          </div>

          {/* زر الإنشاء */}
          <motion.button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-4 rounded-xl shadow-lg transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:bg-green-800/50 disabled:cursor-not-allowed"
            disabled={loadingCompanies || (role !== 'employee' && !companyId)}
            whileHover={{ scale: loadingCompanies ? 1 : 1.05 }}
            whileTap={{ scale: loadingCompanies ? 1 : 0.98 }}
          >
            {loadingCompanies ? 'جاري التحميل...' : 'إنشاء الحساب'}
          </motion.button>

          {/* رسالة النجاح / الخطأ */}
          <AnimatePresence>
            {msg && (
              <motion.p
                className={`mt-6 text-center font-medium text-lg ${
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
                {msg}
              </motion.p>
            )}
          </AnimatePresence>

          {/* رابط تسجيل الدخول */}
          <motion.p
            className="mt-8 text-center text-gray-300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            لديك حساب بالفعل؟{' '}
            <Link
              to="/"
              className="text-green-400 hover:text-green-300 font-medium underline transition duration-200"
            >
              تسجيل الدخول
            </Link>
          </motion.p>
        </motion.form>
      </motion.div>
    </motion.div>
  );
};

export default Register;
