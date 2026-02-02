import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import CreateCompany from './components/CreateCompany';
import AdminDashboard from './components/AdminDashboard';
import PendingHRApprovals from './components/PendingHRApprovals'; // ← أضفنا ده
import Navbar from './components/Navbar';

// دالة مساعدة: استخراج الدور من التوكن
const getRole = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.role;
  } catch (error) {
    console.error('خطأ في قراءة التوكن:', error);
    return null;
  }
};

// دالة مساعدة: هل المستخدم أدمن؟
const isAdmin = () => getRole() === 'admin';

// Protected Route: لأي مستخدم مسجل دخول (admin, hr, employee)
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/" replace />;
};

// Admin-only Route: فقط للأدمن
const AdminRoute = ({ children }) => {
  return isAdmin() ? children : <Navigate to="/dashboard" replace />;
};

function App() {
  // حالة تسجيل الدخول (ديناميكية)
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));

  // مراقبة تغيير التوكن في localStorage
  useEffect(() => {
    const checkToken = () => {
      const tokenExists = !!localStorage.getItem('token');
      setIsLoggedIn(tokenExists);
    };

    // استماع لتغييرات localStorage (من تب آخر)
    window.addEventListener('storage', checkToken);

    // استماع لتغيير التوكن في نفس التب (من Login/Register)
    window.addEventListener('tokenChange', checkToken);

    // تحقق فوري عند تحميل الصفحة
    checkToken();

    // تنظيف الـ listeners عند الخروج من الكومبوننت
    return () => {
      window.removeEventListener('storage', checkToken);
      window.removeEventListener('tokenChange', checkToken);
    };
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        {/* الناف بار تظهر فقط إذا كان مسجل دخول */}
        {isLoggedIn && <Navbar />}

        {/* مسافة علشان الناف بار ما تغطيش المحتوى */}
        <div className={isLoggedIn ? 'pt-16' : ''}>
          <Routes>
            {/* صفحات عامة (غير محمية) */}
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* داش بورد عام لكل المستخدمين المسجلين */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* صفحات الأدمن فقط */}
            <Route
              path="/create-company"
              element={
                <AdminRoute>
                  <CreateCompany />
                </AdminRoute>
              }
            />

            <Route
              path="/admin-dashboard"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />

            {/* صفحة الموافقة على حسابات HR - محمية للأدمن فقط */}
            <Route
              path="/admin/pending-hr"
              element={
                <AdminRoute>
                  <PendingHRApprovals />
                </AdminRoute>
              }
            />

            {/* أي رابط غير معروف → يرجع لصفحة اللوجن */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
