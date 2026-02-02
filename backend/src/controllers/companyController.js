// backend/src/controllers/companyController.js
const Company = require('../models/Company');
const User = require('../models/User'); // لو هتحتاج تحديث المستخدمين عند الحذف

/**
 * إنشاء شركة جديدة
 * @route POST /api/companies
 * @access Private (Admin only)
 */
exports.createCompany = async (req, res) => {
  const { name } = req.body;

  try {
    // التحقق من الإدخال
    if (!name || name.trim().length < 3) {
      return res.status(400).json({
        msg: 'اسم الشركة مطلوب ويجب أن يكون 3 حروف على الأقل'
      });
    }

    // التحقق من عدم تكرار الاسم
    let company = await Company.findOne({ name: name.trim() });
    if (company) {
      return res.status(400).json({ msg: 'اسم الشركة مستخدم بالفعل' });
    }

    // إنشاء الشركة
    company = new Company({
      name: name.trim(),
      createdBy: req.user.userId,
      isActive: true // الشركة تُنشأ نشطة افتراضيًا
    });

    await company.save();

    res.status(201).json(company);
  } catch (err) {
    console.error('خطأ في إنشاء الشركة:', err);
    res.status(500).json({ msg: 'خطأ في الخادم أثناء إنشاء الشركة' });
  }
};

/**
 * جلب كل الشركات (مع ترتيب تنازلي حسب تاريخ الإنشاء)
 * @route GET /api/companies
 * @access Private (Admin only)
 */
exports.getCompanies = async (req, res) => {
  try {
    const companies = await Company.find()
      .sort({ createdAt: -1 }) // الأحدث أولاً
      .populate('createdBy', 'employeeCode role'); // إضافة معلومات المنشئ (اختياري)

    res.json(companies);
  } catch (err) {
    console.error('خطأ في جلب الشركات:', err);
    res.status(500).json({ msg: 'خطأ في الخادم أثناء جلب الشركات' });
  }
};

/**
 * جلب الشركات النشطة فقط (للاستخدام العام في صفحة التسجيل)
 * @returns {Array} مصفوفة بالشركات النشطة (فقط _id و name)
 */
exports.getActiveCompanies = async () => {
  try {
    return await Company.find({ isActive: true })
      .select('_id name')
      .sort({ name: 1 }) // ترتيب أبجدي
      .lean(); // أسرع وأخف
  } catch (err) {
    console.error('خطأ في جلب الشركات النشطة:', err);
    throw new Error('خطأ في جلب قائمة الشركات النشطة');
  }
};

/**
 * تعديل شركة (اسم أو حالة التفعيل)
 * @route PATCH /api/companies/:id
 * @access Private (Admin only)
 */
exports.updateCompany = async (req, res) => {
  const { id } = req.params;
  const { name, isActive } = req.body;

  try {
    const company = await Company.findById(id);
    if (!company) {
      return res.status(404).json({ msg: 'الشركة غير موجودة' });
    }

    // تعديل الاسم إذا تم إرساله
    if (name !== undefined) {
      if (name.trim().length < 3) {
        return res.status(400).json({ msg: 'الاسم قصير جدًا (يجب أن يكون 3 حروف على الأقل)' });
      }

      // التحقق من عدم تكرار الاسم
      const existing = await Company.findOne({
        name: name.trim(),
        _id: { $ne: id }
      });
      if (existing) {
        return res.status(400).json({ msg: 'اسم الشركة مستخدم بالفعل' });
      }

      company.name = name.trim();
    }

    // تعديل حالة التفعيل إذا تم إرسالها
    if (isActive !== undefined) {
      company.isActive = !!isActive;
    }

    company.updatedAt = Date.now();
    await company.save();

    res.json(company);
  } catch (err) {
    console.error('خطأ في تعديل الشركة:', err);
    res.status(500).json({ msg: 'خطأ في الخادم أثناء تعديل الشركة' });
  }
};

/**
 * حذف شركة نهائيًا
 * @route DELETE /api/companies/:id
 * @access Private (Admin only)
 */
exports.deleteCompany = async (req, res) => {
  const { id } = req.params;

  try {
    const company = await Company.findById(id);
    if (!company) {
      return res.status(404).json({ msg: 'الشركة غير موجودة' });
    }

    // اختياري: تعطيل أو حذف المستخدمين المرتبطين بالشركة
    // await User.updateMany({ company: id }, { $set: { company: null, isActive: false } });

    // حذف الشركة
    await Company.findByIdAndDelete(id);

    res.json({ msg: 'تم حذف الشركة بنجاح' });
  } catch (err) {
    console.error('خطأ في حذف الشركة:', err);
    res.status(500).json({ msg: 'خطأ في الخادم أثناء حذف الشركة' });
  }
};
