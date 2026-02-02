// backend/src/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  employeeCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: [1, 'كود الموظف يجب أن يكون 4 أحرف على الأقل'],
    maxlength: [20, 'كود الموظف طويل جدًا (الحد الأقصى 20 حرف)'],
  },
  password: {
    type: String,
    required: true,
    minlength: [6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'],
    select: false, // ما يترجعش في الـ queries عادة (أمان)
  },
  role: {
    type: String,
    enum: ['admin', 'hr', 'employee'],
    required: true,
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
  },
  // نظام الموافقة على حسابات الـ HR
  isApproved: {
    type: Boolean,
    default: true, // الافتراضي true لـ admin و employee
    required: function () {
      return this.role === 'hr';
    },
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: function () {
      return this.role === 'hr' ? 'pending' : 'approved';
    },
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  approvalDate: {
    type: Date,
    default: null,
  },
  rejectionReason: {
    type: String,
    default: null,
    trim: true,
    maxlength: [500, 'سبب الرفض طويل جدًا (الحد الأقصى 500 حرف)'],
  },
}, {
  timestamps: true,
});

// تشفير كلمة المرور قبل الحفظ
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (err) {
    next(err);
  }
});

// مقارنة كلمة المرور
userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

// Virtual field مفيد: هل الحساب مفعّل فعليًا (موافق + الشركة نشطة)
userSchema.virtual('isActive').get(function () {
  return this.isApproved && (this.company ? this.company.isActive : true);
});

// منع إرجاع الباسورد في أي استعلام (زيادة أمان)
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
