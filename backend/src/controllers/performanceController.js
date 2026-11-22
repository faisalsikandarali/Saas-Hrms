const Goal = require('../models/Goal');
const KPI = require('../models/KPI');
const PerformanceReview = require('../models/PerformanceReview');
const Feedback = require('../models/Feedback');
const PIP = require('../models/PIP');
const Employee = require('../models/Employee');
const NotificationService = require('../services/notificationService');

// ============ Goal Management ============

// Create Goal
const createGoal = async (req, res) => {
  try {
    const goalData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const goal = new Goal(goalData);
    await goal.save();

    // Send notification to employee
    if (goal.employee) {
      await NotificationService.notifyGoalAssigned(goal._id, goal.employee);
    }

    await goal.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await goal.populate('assignedBy', 'fullName email');
    await goal.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Goal created successfully',
      data: { goal }
    });
  } catch (error) {
    console.error('❌ Create Goal Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create goal',
      details: error.message
    });
  }
};

// Get Goals
const getGoals = async (req, res) => {
  try {
    const { employee, organization, status, priority, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (employee) query.employee = employee;
    if (organization) query.organization = organization;
    if (status) query.status = status;
    if (priority) query.priority = priority;

    const goals = await Goal.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('assignedBy', 'fullName email')
      .populate('reviewer', 'fullName email')
      .populate('organization', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Goal.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        goals,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Goals Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get goals',
      details: error.message
    });
  }
};

// Update Goal Progress
const updateGoalProgress = async (req, res) => {
  try {
    const { progress, notes } = req.body;
    
    const goal = await Goal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({
        success: false,
        error: 'Goal not found'
      });
    }

    goal.currentProgress = progress;
    goal.progressUpdates.push({
      progress,
      notes,
      updatedBy: req.user.userId
    });

    await goal.save();

    res.status(200).json({
      success: true,
      message: 'Goal progress updated successfully',
      data: { goal }
    });
  } catch (error) {
    console.error('❌ Update Goal Progress Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update goal progress',
      details: error.message
    });
  }
};

// Add Goal Comment
const addGoalComment = async (req, res) => {
  try {
    const { comment } = req.body;
    
    const goal = await Goal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({
        success: false,
        error: 'Goal not found'
      });
    }

    goal.comments.push({
      author: req.user.userId,
      comment
    });

    await goal.save();

    res.status(200).json({
      success: true,
      message: 'Comment added successfully',
      data: { goal }
    });
  } catch (error) {
    console.error('❌ Add Goal Comment Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to add comment',
      details: error.message
    });
  }
};

// ============ KPI Management ============

// Create KPI
const createKPI = async (req, res) => {
  try {
    const kpiData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const kpi = new KPI(kpiData);
    await kpi.save();

    await kpi.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await kpi.populate('department', 'name');
    await kpi.populate('team', 'name');
    await kpi.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'KPI created successfully',
      data: { kpi }
    });
  } catch (error) {
    console.error('❌ Create KPI Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create KPI',
      details: error.message
    });
  }
};

// Get KPIs
const getKPIs = async (req, res) => {
  try {
    const { targetFor, employee, department, team, organization, status, period, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (targetFor) query.targetFor = targetFor;
    if (employee) query.employee = employee;
    if (department) query.department = department;
    if (team) query.team = team;
    if (organization) query.organization = organization;
    if (status) query.status = status;
    if (period) query.period = period;

    const kpis = await KPI.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('department', 'name')
      .populate('team', 'name')
      .populate('organization', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await KPI.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        kpis,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get KPIs Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get KPIs',
      details: error.message
    });
  }
};

// Update KPI Actual Value
const updateKPIActual = async (req, res) => {
  try {
    const { actual } = req.body;
    
    const kpi = await KPI.findById(req.params.id);
    if (!kpi) {
      return res.status(404).json({
        success: false,
        error: 'KPI not found'
      });
    }

    kpi.actual = actual;
    
    // Add to history
    kpi.history.push({
      period: new Date().toISOString().split('T')[0],
      target: kpi.target,
      actual,
      score: kpi.score
    });

    await kpi.save();

    res.status(200).json({
      success: true,
      message: 'KPI updated successfully',
      data: { kpi }
    });
  } catch (error) {
    console.error('❌ Update KPI Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update KPI',
      details: error.message
    });
  }
};

// ============ Performance Review Management ============

// Create Performance Review
const createPerformanceReview = async (req, res) => {
  try {
    const reviewData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const review = new PerformanceReview(reviewData);
    await review.save();

    // Send notification to employee
    if (review.employee && review.reviewer) {
      await NotificationService.notifyPerformanceReview(review._id, review.employee, review.reviewer);
    }

    await review.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await review.populate('reviewer', 'fullName email');
    await review.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Performance review created successfully',
      data: { review }
    });
  } catch (error) {
    console.error('❌ Create Performance Review Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create performance review',
      details: error.message
    });
  }
};

// Get Performance Reviews
const getPerformanceReviews = async (req, res) => {
  try {
    const { employee, organization, reviewer, status, periodType, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (employee) query.employee = employee;
    if (organization) query.organization = organization;
    if (reviewer) query.reviewer = reviewer;
    if (status) query.status = status;
    if (periodType) query['reviewPeriod.type'] = periodType;

    const reviews = await PerformanceReview.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('reviewer', 'fullName email')
      .populate('organization', 'name')
      .populate('department', 'name')
      .populate('team', 'name')
      .sort({ 'reviewPeriod.startDate': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await PerformanceReview.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        reviews,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Performance Reviews Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get performance reviews',
      details: error.message
    });
  }
};

// Submit Performance Review
const submitPerformanceReview = async (req, res) => {
  try {
    const review = await PerformanceReview.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Performance review not found'
      });
    }

    review.status = 'submitted';
    review.submittedAt = new Date();

    await review.save();

    res.status(200).json({
      success: true,
      message: 'Performance review submitted successfully',
      data: { review }
    });
  } catch (error) {
    console.error('❌ Submit Performance Review Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to submit performance review',
      details: error.message
    });
  }
};

// Employee Acknowledge Review
const acknowledgeReview = async (req, res) => {
  try {
    const { feedback } = req.body;
    
    const review = await PerformanceReview.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Performance review not found'
      });
    }

    review.employeeFeedback = feedback;
    review.employeeAcknowledged = true;
    review.employeeAcknowledgedAt = new Date();
    review.status = 'acknowledged';

    await review.save();

    res.status(200).json({
      success: true,
      message: 'Review acknowledged successfully',
      data: { review }
    });
  } catch (error) {
    console.error('❌ Acknowledge Review Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to acknowledge review',
      details: error.message
    });
  }
};

// ============ 360-Degree Feedback Management ============

// Create Feedback
const createFeedback = async (req, res) => {
  try {
    const feedbackData = {
      ...req.body,
      feedbackProvider: req.user.userId
    };

    const feedback = new Feedback(feedbackData);
    await feedback.save();

    await feedback.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await feedback.populate('feedbackProvider', 'fullName email');
    await feedback.populate('performanceReview');
    await feedback.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: { feedback }
    });
  } catch (error) {
    console.error('❌ Create Feedback Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to submit feedback',
      details: error.message
    });
  }
};

// Get Feedback
const getFeedback = async (req, res) => {
  try {
    const { employee, performanceReview, relationship, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (employee) query.employee = employee;
    if (performanceReview) query.performanceReview = performanceReview;
    if (relationship) query.relationship = relationship;
    if (status) query.status = status;

    const feedbackRecords = await Feedback.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('feedbackProvider', 'fullName email')
      .populate('performanceReview')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Feedback.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        feedback: feedbackRecords,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Feedback Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get feedback',
      details: error.message
    });
  }
};

// Get 360-Degree Feedback Summary
const get360FeedbackSummary = async (req, res) => {
  try {
    const { employee, performanceReview } = req.query;
    
    const query = { employee };
    if (performanceReview) query.performanceReview = performanceReview;

    const feedbackRecords = await Feedback.find(query)
      .populate('feedbackProvider', 'fullName email');

    // Group by relationship
    const summary = {
      self: [],
      manager: [],
      peers: [],
      subordinates: [],
      overall: {
        communication: 0,
        teamwork: 0,
        leadership: 0,
        technicalSkills: 0,
        problemSolving: 0,
        professionalism: 0
      }
    };

    feedbackRecords.forEach(f => {
      if (f.relationship === 'self') summary.self.push(f);
      else if (f.relationship === 'manager') summary.manager.push(f);
      else if (f.relationship === 'peer') summary.peers.push(f);
      else if (f.relationship === 'subordinate') summary.subordinates.push(f);

      // Calculate averages
      const competencies = f.competencies;
      if (competencies.communication.rating) summary.overall.communication += competencies.communication.rating;
      if (competencies.teamwork.rating) summary.overall.teamwork += competencies.teamwork.rating;
      if (competencies.leadership.rating) summary.overall.leadership += competencies.leadership.rating;
      if (competencies.technicalSkills.rating) summary.overall.technicalSkills += competencies.technicalSkills.rating;
      if (competencies.problemSolving.rating) summary.overall.problemSolving += competencies.problemSolving.rating;
      if (competencies.professionalism.rating) summary.overall.professionalism += competencies.professionalism.rating;
    });

    // Calculate averages
    const count = feedbackRecords.length || 1;
    Object.keys(summary.overall).forEach(key => {
      summary.overall[key] = (summary.overall[key] / count).toFixed(2);
    });

    res.status(200).json({
      success: true,
      data: { summary }
    });
  } catch (error) {
    console.error('❌ Get 360 Feedback Summary Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get 360 feedback summary',
      details: error.message
    });
  }
};

// ============ PIP Management ============

// Create PIP
const createPIP = async (req, res) => {
  try {
    const pipData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const pip = new PIP(pipData);
    await pip.save();

    await pip.populate('employee', 'firstName lastName fullName email employeeId profilePhoto');
    await pip.populate('manager', 'fullName email');
    await pip.populate('performanceReview');
    await pip.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'PIP created successfully',
      data: { pip }
    });
  } catch (error) {
    console.error('❌ Create PIP Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create PIP',
      details: error.message
    });
  }
};

// Get PIPs
const getPIPs = async (req, res) => {
  try {
    const { employee, organization, manager, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (employee) query.employee = employee;
    if (organization) query.organization = organization;
    if (manager) query.manager = manager;
    if (status) query.status = status;

    const pips = await PIP.find(query)
      .populate('employee', 'firstName lastName fullName email employeeId profilePhoto')
      .populate('manager', 'fullName email')
      .populate('performanceReview')
      .populate('organization', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await PIP.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        pips,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get PIPs Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get PIPs',
      details: error.message
    });
  }
};

// Activate PIP
const activatePIP = async (req, res) => {
  try {
    const pip = await PIP.findById(req.params.id);
    if (!pip) {
      return res.status(404).json({
        success: false,
        error: 'PIP not found'
      });
    }

    pip.status = 'active';
    pip.startedAt = new Date();

    await pip.save();

    res.status(200).json({
      success: true,
      message: 'PIP activated successfully',
      data: { pip }
    });
  } catch (error) {
    console.error('❌ Activate PIP Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to activate PIP',
      details: error.message
    });
  }
};

// Update PIP Progress
const updatePIPProgress = async (req, res) => {
  try {
    const { goalId, progress, notes } = req.body;
    
    const pip = await PIP.findById(req.params.id);
    if (!pip) {
      return res.status(404).json({
        success: false,
        error: 'PIP not found'
      });
    }

    const goal = pip.improvementGoals.find(g => g.id === goalId);
    if (goal) {
      goal.progress = progress;
      if (progress === 100) {
        goal.status = 'completed';
      } else if (progress > 0) {
        goal.status = 'in_progress';
      }
    }

    await pip.save();

    res.status(200).json({
      success: true,
      message: 'PIP progress updated successfully',
      data: { pip }
    });
  } catch (error) {
    console.error('❌ Update PIP Progress Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update PIP progress',
      details: error.message
    });
  }
};

// Add Weekly Check-in
const addWeeklyCheckin = async (req, res) => {
  try {
    const { week, notes, managerRating, employeeComments } = req.body;
    
    const pip = await PIP.findById(req.params.id);
    if (!pip) {
      return res.status(404).json({
        success: false,
        error: 'PIP not found'
      });
    }

    pip.progressTracking.weeklyCheckins.push({
      week,
      checkinDate: new Date(),
      notes,
      managerRating,
      employeeComments
    });

    await pip.save();

    res.status(200).json({
      success: true,
      message: 'Weekly check-in added successfully',
      data: { pip }
    });
  } catch (error) {
    console.error('❌ Add Weekly Check-in Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to add weekly check-in',
      details: error.message
    });
  }
};

// Complete PIP
const completePIP = async (req, res) => {
  try {
    const { finalStatus, finalRating, nextSteps } = req.body;
    
    const pip = await PIP.findById(req.params.id);
    if (!pip) {
      return res.status(404).json({
        success: false,
        error: 'PIP not found'
      });
    }

    pip.outcome.finalStatus = finalStatus;
    pip.outcome.finalRating = finalRating;
    pip.outcome.nextSteps = nextSteps;
    pip.status = 'completed';
    pip.completedAt = new Date();

    if (finalStatus === 'terminated') {
      pip.outcome.terminationDate = new Date();
    }

    await pip.save();

    res.status(200).json({
      success: true,
      message: 'PIP completed successfully',
      data: { pip }
    });
  } catch (error) {
    console.error('❌ Complete PIP Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to complete PIP',
      details: error.message
    });
  }
};

// ============ Performance Reports ============

// Get Performance Report
const getPerformanceReport = async (req, res) => {
  try {
    const { employee, department, startDate, endDate } = req.query;
    
    const report = {
      employee: null,
      department: null,
      period: { startDate, endDate },
      goals: { total: 0, completed: 0, overallCompletion: 0 },
      kpis: { total: 0, averageScore: 0 },
      reviews: { total: 0, averageRating: 0 },
      trends: []
    };

    if (employee) {
      const emp = await Employee.findById(employee);
      report.employee = emp;

      // Get goals
      const goals = await Goal.find({ employee, status: 'completed' });
      report.goals.total = await Goal.countDocuments({ employee });
      report.goals.completed = goals.length;
      report.goals.overallCompletion = goals.reduce((sum, g) => sum + g.currentProgress, 0) / (goals.length || 1);

      // Get KPIs
      const kpis = await KPI.find({ employee });
      report.kpis.total = kpis.length;
      report.kpis.averageScore = kpis.reduce((sum, k) => sum + k.score, 0) / (kpis.length || 1);

      // Get reviews
      const reviews = await PerformanceReview.find({ employee });
      report.reviews.total = reviews.length;
      report.reviews.averageRating = reviews.reduce((sum, r) => sum + (r.overallRating || 0), 0) / (reviews.length || 1);
    }

    res.status(200).json({
      success: true,
      data: { report }
    });
  } catch (error) {
    console.error('❌ Get Performance Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get performance report',
      details: error.message
    });
  }
};

module.exports = {
  // Goal Management
  createGoal,
  getGoals,
  updateGoalProgress,
  addGoalComment,
  
  // KPI Management
  createKPI,
  getKPIs,
  updateKPIActual,
  
  // Performance Review
  createPerformanceReview,
  getPerformanceReviews,
  submitPerformanceReview,
  acknowledgeReview,
  
  // 360-Degree Feedback
  createFeedback,
  getFeedback,
  get360FeedbackSummary,
  
  // PIP Management
  createPIP,
  getPIPs,
  activatePIP,
  updatePIPProgress,
  addWeeklyCheckin,
  completePIP,
  
  // Reports
  getPerformanceReport
};