const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// ──────────────────────────────────────────────
// روت عام غير محمي: لصفحة التسجيل (يجيب الشركات النشطة فقط)
// ──────────────────────────────────────────────
/**
 * @route GET /api/companies/public-active
 * @desc جلب الشركات النشطة فقط (لاستخدامها في صفحة التسجيل)
 * @access Public (غير محمي)
 */
router.get('/public-active', async (req, res) => {
  try {
    const companies = await companyController.getActiveCompanies(); // هتعمل الدالة دي في الـ controller
    res.json(companies);
  } catch (err) {
    console.error('خطأ في جلب الشركات العامة:', err);
    res.status(500).json({ msg: 'خطأ في جلب قائمة الشركات' });
  }
});

// ──────────────────────────────────────────────
// باقي الروتات: محمية ومخصصة للأدمن فقط
// ──────────────────────────────────────────────

/**
 * @route GET /api/companies
 * @desc جلب كل الشركات (مع إمكانية فلترة بسيطة لاحقًا)
 * @access Private (Admin only)
 */
router.get('/', protect, adminOnly, companyController.getCompanies);

/**
 * @route POST /api/companies
 * @desc إنشاء شركة جديدة
 * @access Private (Admin only)
 */
router.post('/', protect, adminOnly, companyController.createCompany);

/**
 * @route PATCH /api/companies/:id
 * @desc تعديل شركة (اسم + حالة التفعيل/التعطيل)
 * @access Private (Admin only)
 */
router.patch('/:id', protect, adminOnly, companyController.updateCompany);

/**
 * @route DELETE /api/companies/:id
 * @desc حذف شركة نهائيًا
 * @access Private (Admin only)
 */
router.delete('/:id', protect, adminOnly, companyController.deleteCompany);

module.exports = router;
