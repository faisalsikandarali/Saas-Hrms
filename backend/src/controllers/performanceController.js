const { prisma, withCompat, getTenantOrg } = require('../config/prisma');
const NotificationService = require('../services/notificationService');

const empSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  employeeId: true,
  profilePhoto: true,
};

const empBriefSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
};

// ============ Goal Management ============

// Create Goal
const createGoal = async (req, res) => {
  try {
    const body = req.body || {};
    const employeeId = body.employeeId || body.employee;
    const organizationId = body.organizationId || body.organization || getTenantOrg(req);
    const assignedById = body.assignedById || body.assignedBy || employeeId;
    const reviewerId = body.reviewerId || body.reviewer || null;

    const goal = await prisma.goal.create({
      data: {
        employeeId,
        organizationId,
        title: body.title,
        description: body.description || '',
        category: body.category || 'other',
        priority: body.priority || 'medium',
        startDate: body.startDate ? new Date(body.startDate) : new Date(),
        endDate: body.endDate ? new Date(body.endDate) : new Date(),
        targetProgress: body.targetProgress ?? 100,
        currentProgress: body.currentProgress ?? 0,
        status: body.status || 'not_started',
        assignedById,
        reviewerId,
        comments: body.comments || [],
        progressUpdates: body.progressUpdates || [],
        successCriteria: body.successCriteria || null,
        dependencies: body.dependencies || null,
        notes: body.notes || null,
        createdById: req.user?.userId || null,
      },
      include: {
        employee: { select: empSelect },
        assignedBy: { select: empBriefSelect },
        organization: { select: { id: true, name: true } },
      },
    });

    if (goal.employeeId) {
      await NotificationService.notifyGoalAssigned(goal.id, goal.employeeId).catch(() => {});
    }

    res.status(201).json({
      success: true,
      message: 'Goal created successfully',
      data: { goal: withCompat(goal) },
    });
  } catch (error) {
    console.error('❌ Create Goal Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create goal',
      details: error.message,
    });
  }
};

// Get Goals
const getGoals = async (req, res) => {
  try {
    const { employee, organization, status, priority, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    if (employee) where.employeeId = employee;
    if (organization) where.organizationId = organization;
    if (status) where.status = status;
    if (priority) where.priority = priority;

    const [goals, total] = await Promise.all([
      prisma.goal.findMany({
        where,
        include: {
          employee: { select: empSelect },
          assignedBy: { select: empBriefSelect },
          reviewer: { select: empBriefSelect },
          organization: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum,
      }),
      prisma.goal.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        goals: withCompat(goals),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('❌ Get Goals Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get goals',
      details: error.message,
    });
  }
};

// Update Goal Progress
const updateGoalProgress = async (req, res) => {
  try {
    const { progress, notes } = req.body;

    const existing = await prisma.goal.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Goal not found',
      });
    }

    const updates = Array.isArray(existing.progressUpdates) ? [...existing.progressUpdates] : [];
    updates.push({
      progress,
      notes,
      updatedBy: req.user?.userId || null,
      updatedAt: new Date().toISOString(),
    });

    const goal = await prisma.goal.update({
      where: { id: req.params.id },
      data: {
        currentProgress: progress,
        progressUpdates: updates,
        updatedById: req.user?.userId || null,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Goal progress updated successfully',
      data: { goal: withCompat(goal) },
    });
  } catch (error) {
    console.error('❌ Update Goal Progress Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update goal progress',
      details: error.message,
    });
  }
};

// Add Goal Comment
const addGoalComment = async (req, res) => {
  try {
    const { comment } = req.body;

    const existing = await prisma.goal.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Goal not found',
      });
    }

    const comments = Array.isArray(existing.comments) ? [...existing.comments] : [];
    comments.push({
      author: req.user?.userId || null,
      comment,
      createdAt: new Date().toISOString(),
    });

    const goal = await prisma.goal.update({
      where: { id: req.params.id },
      data: { comments },
    });

    res.status(200).json({
      success: true,
      message: 'Comment added successfully',
      data: { goal: withCompat(goal) },
    });
  } catch (error) {
    console.error('❌ Add Goal Comment Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to add comment',
      details: error.message,
    });
  }
};

// ============ KPI Management ============

// Create KPI
const createKPI = async (req, res) => {
  try {
    const body = req.body || {};
    const organizationId = body.organizationId || body.organization || getTenantOrg(req);

    const kpi = await prisma.kPI.create({
      data: {
        targetFor: body.targetFor || 'employee',
        employeeId: body.employeeId || body.employee || null,
        departmentId: body.departmentId || body.department || null,
        teamId: body.teamId || body.team || null,
        organizationId,
        name: body.name,
        code: body.code || `KPI_${Date.now()}`,
        description: body.description || '',
        category: body.category || 'other',
        measurementType: body.measurementType || 'numeric',
        unit: body.unit || null,
        target: Number(body.target ?? 100),
        actual: Number(body.actual ?? 0),
        weight: Number(body.weight ?? 100),
        score: Number(body.score ?? 0),
        period: body.period || 'quarterly',
        startDate: body.startDate ? new Date(body.startDate) : new Date(),
        endDate: body.endDate ? new Date(body.endDate) : new Date(),
        status: body.status || 'active',
        thresholds: body.thresholds || null,
        formula: body.formula || null,
        performanceReviewId: body.performanceReviewId || body.performanceReview || null,
        history: body.history || [],
        createdById: req.user?.userId || null,
      },
      include: {
        employee: { select: empSelect },
        department: { select: { id: true, name: true } },
        team: { select: { id: true, name: true } },
        organization: { select: { id: true, name: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: 'KPI created successfully',
      data: { kpi: withCompat(kpi) },
    });
  } catch (error) {
    console.error('❌ Create KPI Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create KPI',
      details: error.message,
    });
  }
};

// Get KPIs
const getKPIs = async (req, res) => {
  try {
    const {
      targetFor,
      employee,
      department,
      team,
      organization,
      status,
      period,
      page = 1,
      limit = 10,
    } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    if (targetFor) where.targetFor = targetFor;
    if (employee) where.employeeId = employee;
    if (department) where.departmentId = department;
    if (team) where.teamId = team;
    if (organization) where.organizationId = organization;
    if (status) where.status = status;
    if (period) where.period = period;

    const [kpis, total] = await Promise.all([
      prisma.kPI.findMany({
        where,
        include: {
          employee: { select: empSelect },
          department: { select: { id: true, name: true } },
          team: { select: { id: true, name: true } },
          organization: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum,
      }),
      prisma.kPI.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        kpis: withCompat(kpis),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('❌ Get KPIs Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get KPIs',
      details: error.message,
    });
  }
};

// Update KPI Actual Value
const updateKPIActual = async (req, res) => {
  try {
    const { actual } = req.body;

    const existing = await prisma.kPI.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'KPI not found',
      });
    }

    const history = Array.isArray(existing.history) ? [...existing.history] : [];
    const newScore = existing.target ? Math.min(100, (Number(actual) / existing.target) * 100) : existing.score;
    history.push({
      period: new Date().toISOString().split('T')[0],
      target: existing.target,
      actual,
      score: newScore,
    });

    const kpi = await prisma.kPI.update({
      where: { id: req.params.id },
      data: {
        actual: Number(actual),
        score: newScore,
        history,
        updatedById: req.user?.userId || null,
      },
    });

    res.status(200).json({
      success: true,
      message: 'KPI updated successfully',
      data: { kpi: withCompat(kpi) },
    });
  } catch (error) {
    console.error('❌ Update KPI Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update KPI',
      details: error.message,
    });
  }
};

// ============ Performance Review Management ============

// Create Performance Review
const createPerformanceReview = async (req, res) => {
  try {
    const body = req.body || {};
    const employeeId = body.employeeId || body.employee;
    const organizationId = body.organizationId || body.organization || getTenantOrg(req);
    const reviewerId = body.reviewerId || body.reviewer || employeeId;

    const review = await prisma.performanceReview.create({
      data: {
        employeeId,
        organizationId,
        reviewerId,
        reviewPeriod: body.reviewPeriod || {},
        overallRating: body.overallRating ?? null,
        criteria: body.criteria || null,
        goalsAchievement: body.goalsAchievement || null,
        kpiScores: body.kpiScores || null,
        overallKPIScore: Number(body.overallKPIScore ?? 0),
        strengths: body.strengths || null,
        areasForImprovement: body.areasForImprovement || null,
        managerComments: body.managerComments || '',
        recommendations: body.recommendations || null,
        actionItems: body.actionItems || null,
        status: body.status || 'draft',
        createdById: req.user?.userId || null,
      },
      include: {
        employee: { select: empSelect },
        reviewer: { select: empBriefSelect },
        organization: { select: { id: true, name: true } },
      },
    });

    if (review.employeeId && review.reviewerId) {
      await NotificationService.notifyPerformanceReview(
        review.id,
        review.employeeId,
        review.reviewerId
      ).catch(() => {});
    }

    res.status(201).json({
      success: true,
      message: 'Performance review created successfully',
      data: { review: withCompat(review) },
    });
  } catch (error) {
    console.error('❌ Create Performance Review Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create performance review',
      details: error.message,
    });
  }
};

// Get Performance Reviews
const getPerformanceReviews = async (req, res) => {
  try {
    const { employee, organization, reviewer, status, periodType, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    if (employee) where.employeeId = employee;
    if (organization) where.organizationId = organization;
    if (reviewer) where.reviewerId = reviewer;
    if (status) where.status = status;

    let reviews = await prisma.performanceReview.findMany({
      where,
      include: {
        employee: {
          select: {
            ...empSelect,
            department: { select: { id: true, name: true } },
            team: { select: { id: true, name: true } },
          },
        },
        reviewer: { select: empBriefSelect },
        organization: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (periodType) {
      reviews = reviews.filter((r) => r.reviewPeriod?.type === periodType);
    }

    const total = reviews.length;
    const paged = reviews.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.status(200).json({
      success: true,
      data: {
        reviews: withCompat(paged),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('❌ Get Performance Reviews Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get performance reviews',
      details: error.message,
    });
  }
};

// Submit Performance Review
const submitPerformanceReview = async (req, res) => {
  try {
    const existing = await prisma.performanceReview.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Performance review not found',
      });
    }

    const review = await prisma.performanceReview.update({
      where: { id: req.params.id },
      data: {
        status: 'submitted',
        updatedById: req.user?.userId || null,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Performance review submitted successfully',
      data: { review: withCompat(review) },
    });
  } catch (error) {
    console.error('❌ Submit Performance Review Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to submit performance review',
      details: error.message,
    });
  }
};

// Employee Acknowledge Review
const acknowledgeReview = async (req, res) => {
  try {
    const { feedback } = req.body;

    const existing = await prisma.performanceReview.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Performance review not found',
      });
    }

    const review = await prisma.performanceReview.update({
      where: { id: req.params.id },
      data: {
        employeeFeedback: feedback,
        employeeAcknowledged: true,
        employeeAcknowledgedAt: new Date(),
        status: 'acknowledged',
      },
    });

    res.status(200).json({
      success: true,
      message: 'Review acknowledged successfully',
      data: { review: withCompat(review) },
    });
  } catch (error) {
    console.error('❌ Acknowledge Review Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to acknowledge review',
      details: error.message,
    });
  }
};

// ============ 360-Degree Feedback Management ============

// Create Feedback
const createFeedback = async (req, res) => {
  try {
    const body = req.body || {};
    const employeeId = body.employeeId || body.employee;
    const organizationId = body.organizationId || body.organization || getTenantOrg(req);
    const performanceReviewId = body.performanceReviewId || body.performanceReview;
    const feedbackProviderId = body.feedbackProviderId || body.feedbackProvider || employeeId;

    const feedback = await prisma.feedback.create({
      data: {
        employeeId,
        organizationId,
        performanceReviewId,
        feedbackProviderId,
        relationship: body.relationship || 'peer',
        isAnonymous: Boolean(body.isAnonymous),
        feedbackPeriod: body.feedbackPeriod || {},
        categories: body.categories || null,
        competencies: body.competencies || null,
        overallRating: body.overallRating ?? null,
        strengths: body.strengths || null,
        areasForImprovement: body.areasForImprovement || null,
        comments: body.comments || null,
        status: body.status || 'draft',
      },
      include: {
        employee: { select: empSelect },
        feedbackProvider: { select: empBriefSelect },
        performanceReview: true,
        organization: { select: { id: true, name: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: { feedback: withCompat(feedback) },
    });
  } catch (error) {
    console.error('❌ Create Feedback Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to submit feedback',
      details: error.message,
    });
  }
};

// Get Feedback
const getFeedback = async (req, res) => {
  try {
    const { employee, performanceReview, relationship, status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    if (employee) where.employeeId = employee;
    if (performanceReview) where.performanceReviewId = performanceReview;
    if (relationship) where.relationship = relationship;
    if (status) where.status = status;

    const [feedbackRecords, total] = await Promise.all([
      prisma.feedback.findMany({
        where,
        include: {
          employee: { select: empSelect },
          feedbackProvider: { select: empBriefSelect },
          performanceReview: true,
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum,
      }),
      prisma.feedback.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        feedback: withCompat(feedbackRecords),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('❌ Get Feedback Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get feedback',
      details: error.message,
    });
  }
};

// Get 360-Degree Feedback Summary
const get360FeedbackSummary = async (req, res) => {
  try {
    const { employee, performanceReview } = req.query;

    const where = {};
    if (employee) where.employeeId = employee;
    if (performanceReview) where.performanceReviewId = performanceReview;

    const feedbackRecords = await prisma.feedback.findMany({
      where,
      include: {
        feedbackProvider: { select: empBriefSelect },
      },
    });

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
        professionalism: 0,
      },
    };

    feedbackRecords.forEach((f) => {
      const item = withCompat(f);
      if (f.relationship === 'self') summary.self.push(item);
      else if (f.relationship === 'manager') summary.manager.push(item);
      else if (f.relationship === 'peer') summary.peers.push(item);
      else if (f.relationship === 'subordinate') summary.subordinates.push(item);

      const competencies = f.competencies || {};
      if (competencies.communication?.rating)
        summary.overall.communication += competencies.communication.rating;
      if (competencies.teamwork?.rating) summary.overall.teamwork += competencies.teamwork.rating;
      if (competencies.leadership?.rating)
        summary.overall.leadership += competencies.leadership.rating;
      if (competencies.technicalSkills?.rating)
        summary.overall.technicalSkills += competencies.technicalSkills.rating;
      if (competencies.problemSolving?.rating)
        summary.overall.problemSolving += competencies.problemSolving.rating;
      if (competencies.professionalism?.rating)
        summary.overall.professionalism += competencies.professionalism.rating;
    });

    const count = feedbackRecords.length || 1;
    Object.keys(summary.overall).forEach((key) => {
      summary.overall[key] = (summary.overall[key] / count).toFixed(2);
    });

    res.status(200).json({
      success: true,
      data: { summary },
    });
  } catch (error) {
    console.error('❌ Get 360 Feedback Summary Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get 360 feedback summary',
      details: error.message,
    });
  }
};

// ============ PIP Management ============

// Create PIP
const createPIP = async (req, res) => {
  try {
    const body = req.body || {};
    const employeeId = body.employeeId || body.employee;
    const organizationId = body.organizationId || body.organization || getTenantOrg(req);
    const performanceReviewId = body.performanceReviewId || body.performanceReview;
    const managerId = body.managerId || body.manager || employeeId;

    const pip = await prisma.pIP.create({
      data: {
        employeeId,
        organizationId,
        performanceReviewId,
        managerId,
        pipPeriod: body.pipPeriod || {},
        issueIdentification: body.issueIdentification || {},
        improvementGoals: body.improvementGoals || [],
        actionPlan: body.actionPlan || {},
        progressTracking: body.progressTracking || { weeklyCheckins: [] },
        status: body.status || 'active',
        outcome: body.outcome || {},
        createdById: req.user?.userId || null,
      },
      include: {
        employee: { select: empSelect },
        manager: { select: empBriefSelect },
        performanceReview: true,
        organization: { select: { id: true, name: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: 'PIP created successfully',
      data: { pip: withCompat(pip) },
    });
  } catch (error) {
    console.error('❌ Create PIP Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create PIP',
      details: error.message,
    });
  }
};

// Get PIPs
const getPIPs = async (req, res) => {
  try {
    const { employee, organization, manager, status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const where = {};
    if (employee) where.employeeId = employee;
    if (organization) where.organizationId = organization;
    if (manager) where.managerId = manager;
    if (status) where.status = status;

    const [pips, total] = await Promise.all([
      prisma.pIP.findMany({
        where,
        include: {
          employee: { select: empSelect },
          manager: { select: empBriefSelect },
          performanceReview: true,
          organization: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum,
      }),
      prisma.pIP.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        pips: withCompat(pips),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('❌ Get PIPs Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get PIPs',
      details: error.message,
    });
  }
};

// Activate PIP
const activatePIP = async (req, res) => {
  try {
    const existing = await prisma.pIP.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'PIP not found',
      });
    }

    const progressTracking = {
      ...(existing.progressTracking || {}),
      startedAt: new Date().toISOString(),
    };

    const pip = await prisma.pIP.update({
      where: { id: req.params.id },
      data: {
        status: 'active',
        progressTracking,
        updatedById: req.user?.userId || null,
      },
    });

    res.status(200).json({
      success: true,
      message: 'PIP activated successfully',
      data: { pip: withCompat(pip) },
    });
  } catch (error) {
    console.error('❌ Activate PIP Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to activate PIP',
      details: error.message,
    });
  }
};

// Update PIP Progress
const updatePIPProgress = async (req, res) => {
  try {
    const { goalId, progress } = req.body;

    const existing = await prisma.pIP.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'PIP not found',
      });
    }

    const improvementGoals = Array.isArray(existing.improvementGoals)
      ? existing.improvementGoals.map((g) => {
          if (g.id === goalId) {
            return {
              ...g,
              progress,
              status: progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : g.status,
            };
          }
          return g;
        })
      : [];

    const pip = await prisma.pIP.update({
      where: { id: req.params.id },
      data: {
        improvementGoals,
        updatedById: req.user?.userId || null,
      },
    });

    res.status(200).json({
      success: true,
      message: 'PIP progress updated successfully',
      data: { pip: withCompat(pip) },
    });
  } catch (error) {
    console.error('❌ Update PIP Progress Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update PIP progress',
      details: error.message,
    });
  }
};

// Add Weekly Check-in
const addWeeklyCheckin = async (req, res) => {
  try {
    const { week, notes, managerRating, employeeComments } = req.body;

    const existing = await prisma.pIP.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'PIP not found',
      });
    }

    const progressTracking = { ...(existing.progressTracking || {}) };
    const weeklyCheckins = Array.isArray(progressTracking.weeklyCheckins)
      ? [...progressTracking.weeklyCheckins]
      : [];
    weeklyCheckins.push({
      week,
      checkinDate: new Date().toISOString(),
      notes,
      managerRating,
      employeeComments,
    });
    progressTracking.weeklyCheckins = weeklyCheckins;

    const pip = await prisma.pIP.update({
      where: { id: req.params.id },
      data: {
        progressTracking,
        updatedById: req.user?.userId || null,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Weekly check-in added successfully',
      data: { pip: withCompat(pip) },
    });
  } catch (error) {
    console.error('❌ Add Weekly Check-in Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to add weekly check-in',
      details: error.message,
    });
  }
};

// Complete PIP
const completePIP = async (req, res) => {
  try {
    const { finalStatus, finalRating, nextSteps } = req.body;

    const existing = await prisma.pIP.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'PIP not found',
      });
    }

    const outcome = {
      ...(existing.outcome || {}),
      finalStatus,
      finalRating,
      nextSteps,
      completedAt: new Date().toISOString(),
      ...(finalStatus === 'terminated' ? { terminationDate: new Date().toISOString() } : {}),
    };

    const pip = await prisma.pIP.update({
      where: { id: req.params.id },
      data: {
        outcome,
        status: 'completed',
        updatedById: req.user?.userId || null,
      },
    });

    res.status(200).json({
      success: true,
      message: 'PIP completed successfully',
      data: { pip: withCompat(pip) },
    });
  } catch (error) {
    console.error('❌ Complete PIP Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to complete PIP',
      details: error.message,
    });
  }
};

// ============ Performance Reports ============

// Get Performance Report
const getPerformanceReport = async (req, res) => {
  try {
    const { employee, startDate, endDate } = req.query;

    const report = {
      employee: null,
      department: null,
      period: { startDate, endDate },
      goals: { total: 0, completed: 0, overallCompletion: 0 },
      kpis: { total: 0, averageScore: 0 },
      reviews: { total: 0, averageRating: 0 },
      trends: [],
    };

    if (employee) {
      const [emp, completedGoals, totalGoals, kpis, reviews] = await Promise.all([
        prisma.employee.findUnique({ where: { id: employee } }),
        prisma.goal.findMany({ where: { employeeId: employee, status: 'completed' } }),
        prisma.goal.count({ where: { employeeId: employee } }),
        prisma.kPI.findMany({ where: { employeeId: employee } }),
        prisma.performanceReview.findMany({ where: { employeeId: employee } }),
      ]);

      report.employee = withCompat(emp);
      report.goals.total = totalGoals;
      report.goals.completed = completedGoals.length;
      report.goals.overallCompletion =
        completedGoals.reduce((sum, g) => sum + (g.currentProgress || 0), 0) /
        (completedGoals.length || 1);

      report.kpis.total = kpis.length;
      report.kpis.averageScore =
        kpis.reduce((sum, k) => sum + (k.score || 0), 0) / (kpis.length || 1);

      report.reviews.total = reviews.length;
      report.reviews.averageRating =
        reviews.reduce((sum, r) => sum + (r.overallRating || 0), 0) / (reviews.length || 1);
    }

    res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (error) {
    console.error('❌ Get Performance Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get performance report',
      details: error.message,
    });
  }
};

module.exports = {
  createGoal,
  getGoals,
  updateGoalProgress,
  addGoalComment,
  createKPI,
  getKPIs,
  updateKPIActual,
  createPerformanceReview,
  getPerformanceReviews,
  submitPerformanceReview,
  acknowledgeReview,
  createFeedback,
  getFeedback,
  get360FeedbackSummary,
  createPIP,
  getPIPs,
  activatePIP,
  updatePIPProgress,
  addWeeklyCheckin,
  completePIP,
  getPerformanceReport,
};
