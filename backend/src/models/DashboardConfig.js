const mongoose = require('mongoose');

const dashboardConfigSchema = new mongoose.Schema({
  // Organization Reference
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },

  // User Reference (for personalized dashboards)
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  // Role Reference (for role-based dashboards)
  role: {
    type: String,
    enum: ['super_admin', 'hr_manager', 'dept_manager', 'payroll_finance', 'employee', 'ceo_analytics'],
    default: null
  },

  // Dashboard Details
  name: {
    type: String,
    required: true,
    trim: true
  },
  configCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  description: {
    type: String,
    default: null
  },

  // Dashboard Type
  dashboardType: {
    type: String,
    enum: ['default', 'custom', 'role_based', 'user_based'],
    required: true,
    default: 'default'
  },
  isDefault: {
    type: Boolean,
    default: false
  },

  // Layout Configuration
  layout: {
    type: {
      type: String,
      enum: ['grid', 'masonry', 'flex'],
      default: 'grid'
    },
    columns: {
      type: Number,
      default: 3
    },
    gap: {
      type: Number,
      default: 16
    }
  },

  // Widgets Configuration
  widgets: [{
    id: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['stat_card', 'chart', 'table', 'list', 'calendar', 'gauge', 'progress', 'text'],
      required: true
    },
    title: {
      type: String,
      required: true
    },
    position: {
      x: {
        type: Number,
        default: 0
      },
      y: {
        type: Number,
        default: 0
      },
      w: {
        type: Number,
        default: 1
      },
      h: {
        type: Number,
        default: 1
      }
    },
    config: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    dataSource: {
      type: String,
      enum: ['employee', 'attendance', 'leave', 'payroll', 'performance', 'training', 'recruitment', 'custom'],
      default: 'custom'
    },
    query: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    refreshInterval: {
      type: Number,
      default: null
    },
    isVisible: {
      type: Boolean,
      default: true
    }
  }],

  // Theme Configuration
  theme: {
    primaryColor: {
      type: String,
      default: '#1890ff'
    },
    secondaryColor: {
      type: String,
      default: '#52c41a'
    },
    backgroundColor: {
      type: String,
      default: '#f0f2f5'
    },
    cardColor: {
      type: String,
      default: '#ffffff'
    },
    textColor: {
      type: String,
      default: '#000000'
    }
  },

  // Date Range Default
  defaultDateRange: {
    type: String,
    enum: ['today', 'yesterday', 'last_7_days', 'last_30_days', 'this_month', 'last_month', 'this_year', 'last_year', 'custom'],
    default: 'last_30_days'
  },

  // Filters Configuration
  filters: [{
    field: String,
    label: String,
    type: {
      type: String,
      enum: ['text', 'select', 'date', 'date_range', 'multi_select']
    },
    options: [{
      label: String,
      value: mongoose.Schema.Types.Mixed
    }],
    defaultValue: mongoose.Schema.Types.Mixed,
    isVisible: {
      type: Boolean,
      default: true
    }
  }],

  // Permissions
  canEdit: {
    type: Boolean,
    default: true
  },
  canShare: {
    type: Boolean,
    default: false
  },
  canExport: {
    type: Boolean,
    default: true
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
  },

  // Branch/Department/Team References
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    default: null
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    default: null
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null
  },

  // Additional Notes
  notes: {
    type: String,
    default: null
  },

  // Audit
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for efficient queries
dashboardConfigSchema.index({ organization: 1, status: 1 });
dashboardConfigSchema.index({ user: 1, status: 1 });
dashboardConfigSchema.index({ role: 1, status: 1 });
dashboardConfigSchema.index({ configCode: 1 }, { unique: true });

// Update the updatedAt timestamp before saving
dashboardConfigSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for widgetCount
dashboardConfigSchema.virtual('widgetCount').get(function() {
  return this.widgets.length;
});

// Virtual for visibleWidgetCount
dashboardConfigSchema.virtual('visibleWidgetCount').get(function() {
  return this.widgets.filter(w => w.isVisible).length;
});

// Ensure virtuals are included in JSON
dashboardConfigSchema.set('toJSON', { virtuals: true });
dashboardConfigSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('DashboardConfig', dashboardConfigSchema);