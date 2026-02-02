const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const User = require('../models/User');

// جلب كل الـ HR المنتظرين الموافقة
router.get('/pending-hr', protect, adminOnly, async (req, res) => {
  try {
    const pendingHR = await User.find({ 
      role: 'hr', 
      isApproved: false,
      approvalStatus: 'pending' 
    }).populate('company', 'name');
    
    res.json(pendingHR);
  } catch (err) {
    res.status(500).json({ msg: 'خطأ في الخادم' });
  }
});

// الموافقة على حساب HR
router.patch('/approve-hr/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'hr') {
      return res.status(404).json({ msg: 'الحساب غير موجود أو ليس HR' });
    }

    user.isApproved = true;
    user.approvalStatus = 'approved';
    await user.save();

    res.json({ msg: 'تمت الموافقة على الحساب' });
  } catch (err) {
    res.status(500).json({ msg: 'خطأ في الخادم' });
  }
});

// رفض حساب HR
router.patch('/reject-hr/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'hr') {
      return res.status(404).json({ msg: 'الحساب غير موجود أو ليس HR' });
    }

    user.approvalStatus = 'rejected';
    user.isApproved = false;
    await user.save();

    res.json({ msg: 'تم رفض الحساب' });
  } catch (err) {
    res.status(500).json({ msg: 'خطأ في الخادم' });
  }
});

module.exports = router;
