// backend/src/controllers/authController.js
const User = require('../models/User');
const Company = require('../models/Company');
const jwt = require('jsonwebtoken');

/**
 * تسجيل مستخدم جديد
 * ملاحظة أمنية: لا يُسمح بإنشاء حسابات admin من هذا الـ endpoint
 * حسابات الـ HR تُسجل بحالة "pending" وتحتاج موافقة من الأدمن
 */
exports.register = async (req, res) => {
  const { employeeCode, password, role, companyId } = req.body;

  try {
    // منع إنشاء admin من الواجهة
    if (role === 'admin') {
      return res.status(403).json({
        msg: 'غير مسموح بإنشاء حسابات مدير النظام من هذه الواجهة'
      });
    }

    // التحقق من وجود companyId للأدوار غير admin
    if (role !== 'employee' && !companyId) {
      return res.status(400).json({
        msg: 'يجب تحديد الشركة لهذا الدور (HR أو Employee)'
      });
    }

    // التحقق من وجود الشركة إذا تم تحديدها
    let company = null;
    if (companyId) {
      company = await Company.findById(companyId);
      if (!company) {
        return res.status(400).json({ msg: 'الشركة المحددة غير موجودة' });
      }
      if (!company.isActive) {
        return res.status(400).json({ msg: 'الشركة معطلة حاليًا، لا يمكن التسجيل بها' });
      }
    }

    // التحقق من عدم تكرار كود الموظف
    let user = await User.findOne({ employeeCode: employeeCode.trim() });
    if (user) {
      return res.status(400).json({ msg: 'كود الموظف مستخدم من قبل' });
    }

    // إنشاء المستخدم الجديد
    user = new User({
      employeeCode: employeeCode.trim(),
      password, // سيتم تشفيره تلقائيًا بواسطة pre-save hook
      role,
      company: companyId || null,
      // نظام الموافقة خاص بالـ HR فقط
      isApproved: role === 'hr' ? false : true,
      approvalStatus: role === 'hr' ? 'pending' : 'approved',
    });

    await user.save();

    const payload = { userId: user._id, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    // إذا كان HR → لا نرجع توكن فعال، بل رسالة انتظار
    if (role === 'hr') {
      return res.status(201).json({
        msg: 'تم إنشاء الحساب بنجاح. يرجى الانتظار حتى يتم مراجعته وتفعيله من قبل الإدارة.',
        userId: user._id, // اختياري: لعرض تفاصيل أو تتبع
      });
    }

    // للأدوار الأخرى → نرجع التوكن مباشرة
    res.status(201).json({ token });
  } catch (err) {
    console.error('خطأ في عملية التسجيل:', err);

    let errorMessage = 'خطأ في الخادم، حاول مرة أخرى لاحقًا';
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      errorMessage = errors.join('، ');
    } else if (err.code === 11000) {
      errorMessage = 'كود الموظف مستخدم بالفعل';
    }

    res.status(500).json({ msg: errorMessage });
  }
};

/**
 * تسجيل الدخول بكود الموظف
 * يتحقق من حالة الموافقة إذا كان المستخدم HR
 */
exports.login = async (req, res) => {
  const { employeeCode, password } = req.body;

  try {
    const user = await User.findOne({ employeeCode: employeeCode.trim() })
      .select('+password') // نجيب الباسورد عشان المقارنة
      .populate('company');

    if (!user) {
      return res.status(400).json({ msg: 'كود الموظف أو كلمة المرور غير صحيحة' });
    }

    // التحقق من حالة الموافقة للـ HR
    if (user.role === 'hr' && !user.isApproved) {
      return res.status(403).json({
        msg: 'حسابك تحت المراجعة من قبل الإدارة. سيتم تفعيله قريبًا بعد الموافقة.'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'كود الموظف أو كلمة المرور غير صحيحة' });
    }

    // التحقق من حالة الشركة إذا كان مرتبط بشركة
    if (user.company && !user.company.isActive) {
      return res.status(403).json({ msg: 'الحساب موقوف لأن الشركة معطلة' });
    }

    const payload = { userId: user._id, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({ token });
  } catch (err) {
    console.error('خطأ في عملية تسجيل الدخول:', err);
    res.status(500).json({ msg: 'خطأ في الخادم، حاول مرة أخرى لاحقًا' });
  }
};
