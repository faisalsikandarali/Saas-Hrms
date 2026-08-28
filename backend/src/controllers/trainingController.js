const Training = require('../models/Training');
const Enrollment = require('../models/Enrollment');
const TrainingAttendance = require('../models/TrainingAttendance');
const SkillAssessment = require('../models/SkillAssessment');
const Certification = require('../models/Certification');
const LearningPath = require('../models/LearningPath');
const TrainingEvaluation = require('../models/TrainingEvaluation');
const Employee = require('../models/Employee');
const NotificationService = require('../services/notificationService');

// ============ Training Management ============

// Create Training
const createTraining = async (req, res) => {
  try {
    const trainingData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const training = new Training(trainingData);
    await training.save();

    await training.populate('trainer', 'fullName email');
    await training.populate('organization', 'name');
    await training.populate('learningPath', 'name');

    res.status(201).json({
      success: true,
      message: 'Training created successfully',
      data: { training }
    });
  } catch (error) {
    console.error('❌ Create Training Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create training',
      details: error.message
    });
  }
};

// Get Trainings
const getTrainings = async (req, res) => {
  try {
    const { organization, category, trainingType, status, learningPath, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (category) query.category = category;
    if (trainingType) query.trainingType = trainingType;
    if (status) query.status = status;
    if (learningPath) query.learningPath = learningPath;

    const trainings = await Training.find(query)
      .populate('trainer', 'fullName email')
      .populate('organization', 'name')
      .populate('learningPath', 'name')
      .sort({ startDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Training.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        trainings,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Trainings Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get trainings',
      details: error.message
    });
  }
};

// Update Training
const updateTraining = async (req, res) => {
  try {
    const training = await Training.findById(req.params.id);
    if (!training) {
      return res.status(404).json({
        success: false,
        error: 'Training not found'
      });
    }

    Object.assign(training, req.body);
    training.updatedBy = req.user.userId;
    await training.save();

    res.status(200).json({
      success: true,
      message: 'Training updated successfully',
      data: { training }
    });
  } catch (error) {
    console.error('❌ Update Training Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update training',
      details: error.message
    });
  }
};

// ============ Enrollment Management ============

// Enroll Employees in Training
const enrollEmployees = async (req, res) => {
  try {
    const { trainingId, employeeIds } = req.body;
    
    const training = await Training.findById(trainingId);
    if (!training) {
      return res.status(404).json({
        success: false,
        error: 'Training not found'
      });
    }

    const enrollments = [];
    const errors = [];

    for (const employeeId of employeeIds) {
      try {
        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({
          training: trainingId,
          employee: employeeId
        });

        if (existingEnrollment) {
          errors.push({ employeeId, error: 'Already enrolled' });
          continue;
        }

        // Check capacity
        if (training.enrolledCount >= training.capacity) {
          errors.push({ employeeId, error: 'Training is full' });
          continue;
        }

        const enrollment = new Enrollment({
          employee: employeeId,
          training: trainingId,
          organization: training.organization,
          enrolledBy: req.user.userId
        });

        await enrollment.save();
        enrollments.push(enrollment);

        // Update training enrolled count
        training.enrolledCount += 1;
      } catch (err) {
        errors.push({ employeeId, error: err.message });
      }
    }

    await training.save();

    // Send notification to enrolled employees
    if (enrollments.length > 0) {
      await NotificationService.notifyTrainingAssigned(trainingId, employeeIds);
    }

    res.status(201).json({
      success: true,
      message: `${enrollments.length} employees enrolled successfully`,
      data: {
        enrollments,
        errors,
        training
      }
    });
  } catch (error) {
    console.error('❌ Enroll Employees Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to enroll employees',
      details: error.message
    });
  }
};

// Get Enrollments
const getEnrollments = async (req, res) => {
  try {
    const { employee, training, organization, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (employee) query.employee = employee;
    if (training) query.training = training;
    if (organization) query.organization = organization;
    if (status) query.status = status;

    const enrollments = await Enrollment.find(query)
      .populate('employee', 'fullName email')
      .populate('training', 'title startDate endDate')
      .populate('organization', 'name')
      .sort({ enrollmentDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Enrollment.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        enrollments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Enrollments Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get enrollments',
      details: error.message
    });
  }
};

// Update Enrollment Progress
const updateEnrollmentProgress = async (req, res) => {
  try {
    const { modulesCompleted, totalModules, timeSpent } = req.body;
    
    const enrollment = await Enrollment.findById(req.params.id);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        error: 'Enrollment not found'
      });
    }

    if (modulesCompleted !== undefined) enrollment.progress.modulesCompleted = modulesCompleted;
    if (totalModules !== undefined) enrollment.progress.totalModules = totalModules;
    if (timeSpent !== undefined) enrollment.progress.timeSpent = timeSpent;
    enrollment.progress.lastAccessed = new Date();

    await enrollment.save();

    res.status(200).json({
      success: true,
      message: 'Enrollment progress updated successfully',
      data: { enrollment }
    });
  } catch (error) {
    console.error('❌ Update Enrollment Progress Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update enrollment progress',
      details: error.message
    });
  }
};

// ============ Training Attendance ============

// Mark Attendance
const markAttendance = async (req, res) => {
  try {
    const { enrollmentId, sessionNumber, sessionDate, sessionStartTime, sessionEndTime, status, checkInTime, checkOutTime } = req.body;
    
    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        error: 'Enrollment not found'
      });
    }

    const attendance = new TrainingAttendance({
      training: enrollment.training,
      enrollment: enrollmentId,
      employee: enrollment.employee,
      organization: enrollment.organization,
      sessionNumber,
      sessionDate,
      sessionStartTime,
      sessionEndTime,
      status,
      checkInTime,
      checkOutTime,
      markedBy: req.user.userId
    });

    await attendance.save();

    // Update enrollment attendance summary
    enrollment.attendanceSummary.totalSessions += 1;
    if (status === 'present' || status === 'late') {
      enrollment.attendanceSummary.attendedSessions += 1;
    }
    await enrollment.save();

    res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      data: { attendance }
    });
  } catch (error) {
    console.error('❌ Mark Attendance Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to mark attendance',
      details: error.message
    });
  }
};

// Get Training Attendance
const getTrainingAttendance = async (req, res) => {
  try {
    const { training, employee, sessionDate, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (training) query.training = training;
    if (employee) query.employee = employee;
    if (sessionDate) query.sessionDate = sessionDate;
    if (status) query.status = status;

    const attendanceRecords = await TrainingAttendance.find(query)
      .populate('employee', 'fullName email')
      .populate('training', 'title')
      .sort({ sessionDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await TrainingAttendance.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        attendance: attendanceRecords,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Training Attendance Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get training attendance',
      details: error.message
    });
  }
};

// ============ Skill Assessment ============

// Create Skill Assessment
const createSkillAssessment = async (req, res) => {
  try {
    const assessmentData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const assessment = new SkillAssessment(assessmentData);
    await assessment.save();

    await assessment.populate('employee', 'fullName email');
    await assessment.populate('organization', 'name');
    await assessment.populate('training', 'title');
    await assessment.populate('performanceReview');

    res.status(201).json({
      success: true,
      message: 'Skill assessment created successfully',
      data: { assessment }
    });
  } catch (error) {
    console.error('❌ Create Skill Assessment Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create skill assessment',
      details: error.message
    });
  }
};

// Get Skill Assessments
const getSkillAssessments = async (req, res) => {
  try {
    const { employee, organization, assessmentType, training, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (employee) query.employee = employee;
    if (organization) query.organization = organization;
    if (assessmentType) query.assessmentType = assessmentType;
    if (training) query.training = training;
    if (status) query.status = status;

    const assessments = await SkillAssessment.find(query)
      .populate('employee', 'fullName email')
      .populate('organization', 'name')
      .populate('training', 'title')
      .populate('performanceReview')
      .sort({ assessmentDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await SkillAssessment.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        assessments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Skill Assessments Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get skill assessments',
      details: error.message
    });
  }
};

// Compare Assessments (Before/After Training)
const compareAssessments = async (req, res) => {
  try {
    const { beforeAssessmentId, afterAssessmentId } = req.query;
    
    const beforeAssessment = await SkillAssessment.findById(beforeAssessmentId);
    const afterAssessment = await SkillAssessment.findById(afterAssessmentId);

    if (!beforeAssessment || !afterAssessment) {
      return res.status(404).json({
        success: false,
        error: 'Assessments not found'
      });
    }

    const comparison = {
      before: beforeAssessment,
      after: afterAssessment,
      improvement: afterAssessment.overallScore - beforeAssessment.overallScore,
      skillImprovements: []
    };

    beforeAssessment.skills.forEach(beforeSkill => {
      const afterSkill = afterAssessment.skills.find(s => s.skill === beforeSkill.skill);
      if (afterSkill) {
        comparison.skillImprovements.push({
          skill: beforeSkill.skill,
          before: beforeSkill.currentLevel,
          after: afterSkill.currentLevel,
          improvement: afterSkill.currentLevel - beforeSkill.currentLevel
        });
      }
    });

    res.status(200).json({
      success: true,
      data: { comparison }
    });
  } catch (error) {
    console.error('❌ Compare Assessments Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to compare assessments',
      details: error.message
    });
  }
};

// ============ Certification Management ============

// Create Certification
const createCertification = async (req, res) => {
  try {
    const certificationData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const certification = new Certification(certificationData);
    await certification.save();

    await certification.populate('employee', 'fullName email');
    await certification.populate('organization', 'name');
    await certification.populate('training', 'title');

    res.status(201).json({
      success: true,
      message: 'Certification created successfully',
      data: { certification }
    });
  } catch (error) {
    console.error('❌ Create Certification Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create certification',
      details: error.message
    });
  }
};

// Get Certifications
const getCertifications = async (req, res) => {
  try {
    const { employee, organization, category, status, expirySoon, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (employee) query.employee = employee;
    if (organization) query.organization = organization;
    if (category) query.category = category;
    if (status) query.status = status;

    const certifications = await Certification.find(query)
      .populate('employee', 'fullName email')
      .populate('organization', 'name')
      .populate('training', 'title')
      .sort({ issueDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    let filtered = certifications;
    if (expirySoon === 'true') {
      filtered = certifications.filter(c => c.isExpiringSoon);
    }

    const total = await Certification.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        certifications: filtered,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Certifications Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get certifications',
      details: error.message
    });
  }
};

// Get Expiring Certifications
const getExpiringCertifications = async (req, res) => {
  try {
    const { organization, days = 30 } = req.query;
    
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + parseInt(days));

    const query = {
      expiryDate: { $lte: expiryDate },
      status: 'active'
    };
    if (organization) query.organization = organization;

    const certifications = await Certification.find(query)
      .populate('employee', 'fullName email')
      .populate('organization', 'name')
      .sort({ expiryDate: 1 });

    res.status(200).json({
      success: true,
      data: { certifications }
    });
  } catch (error) {
    console.error('❌ Get Expiring Certifications Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get expiring certifications',
      details: error.message
    });
  }
};

// ============ Learning Path Management ============

// Create Learning Path
const createLearningPath = async (req, res) => {
  try {
    const pathData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const learningPath = new LearningPath(pathData);
    await learningPath.save();

    await learningPath.populate('organization', 'name');
    await learningPath.populate('department', 'name');
    await learningPath.populate('modules.training', 'title');

    res.status(201).json({
      success: true,
      message: 'Learning path created successfully',
      data: { learningPath }
    });
  } catch (error) {
    console.error('❌ Create Learning Path Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create learning path',
      details: error.message
    });
  }
};

// Get Learning Paths
const getLearningPaths = async (req, res) => {
  try {
    const { organization, pathType, targetRole, status, department, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (pathType) query.pathType = pathType;
    if (targetRole) query.targetRole = targetRole;
    if (status) query.status = status;
    if (department) query.department = department;

    const learningPaths = await LearningPath.find(query)
      .populate('organization', 'name')
      .populate('department', 'name')
      .populate('modules.training', 'title')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await LearningPath.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        learningPaths,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Learning Paths Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get learning paths',
      details: error.message
    });
  }
};

// Enroll Employee in Learning Path
const enrollInLearningPath = async (req, res) => {
  try {
    const { employeeId } = req.body;
    
    const learningPath = await LearningPath.findById(req.params.id);
    if (!learningPath) {
      return res.status(404).json({
        success: false,
        error: 'Learning path not found'
      });
    }

    if (learningPath.enrolledEmployees.includes(employeeId)) {
      return res.status(400).json({
        success: false,
        error: 'Employee already enrolled in this learning path'
      });
    }

    learningPath.enrolledEmployees.push(employeeId);
    await learningPath.save();

    // Enroll employee in all mandatory trainings
    const mandatoryTrainings = learningPath.modules.filter(m => m.isMandatory);
    for (const module of mandatoryTrainings) {
      const existingEnrollment = await Enrollment.findOne({
        training: module.training,
        employee: employeeId
      });

      if (!existingEnrollment) {
        const enrollment = new Enrollment({
          employee: employeeId,
          training: module.training,
          organization: learningPath.organization,
          enrolledBy: req.user.userId
        });
        await enrollment.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Employee enrolled in learning path successfully',
      data: { learningPath }
    });
  } catch (error) {
    console.error('❌ Enroll in Learning Path Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to enroll in learning path',
      details: error.message
    });
  }
};

// ============ Training Evaluation ============

// Create Training Evaluation
const createTrainingEvaluation = async (req, res) => {
  try {
    const evaluationData = {
      ...req.body,
      employee: req.user.userId
    };

    const evaluation = new TrainingEvaluation(evaluationData);
    await evaluation.save();

    await evaluation.populate('employee', 'fullName email');
    await evaluation.populate('training', 'title');
    await evaluation.populate('enrollment');

    res.status(201).json({
      success: true,
      message: 'Training evaluation submitted successfully',
      data: { evaluation }
    });
  } catch (error) {
    console.error('❌ Create Training Evaluation Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to submit training evaluation',
      details: error.message
    });
  }
};

// Get Training Evaluations
const getTrainingEvaluations = async (req, res) => {
  try {
    const { training, employee, organization, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (training) query.training = training;
    if (employee) query.employee = employee;
    if (organization) query.organization = organization;
    if (status) query.status = status;

    const evaluations = await TrainingEvaluation.find(query)
      .populate('employee', 'fullName email')
      .populate('training', 'title')
      .sort({ evaluationDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await TrainingEvaluation.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        evaluations,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Training Evaluations Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get training evaluations',
      details: error.message
    });
  }
};

// Get Training Effectiveness Report
const getTrainingEffectivenessReport = async (req, res) => {
  try {
    const { trainingId } = req.query;
    
    const evaluations = await TrainingEvaluation.find({ training: trainingId });
    const enrollments = await Enrollment.find({ training: trainingId });

    const report = {
      training: trainingId,
      totalEnrollments: enrollments.length,
      totalEvaluations: evaluations.length,
      evaluationRate: enrollments.length > 0 ? (evaluations.length / enrollments.length) * 100 : 0,
      averageRatings: {
        trainer: 0,
        course: 0,
        overallSatisfaction: 0,
        overallEffectiveness: 0
      },
      learningOutcomes: {
        achievedObjectives: 0,
        improvedSkills: 0,
        applicableToWork: 0,
        confidenceIncrease: 0
      },
      recommendations: 0
    };

    if (evaluations.length > 0) {
      report.averageRatings.trainer = evaluations.reduce((sum, e) => sum + e.averageTrainerRating, 0) / evaluations.length;
      report.averageRatings.course = evaluations.reduce((sum, e) => sum + e.averageCourseRating, 0) / evaluations.length;
      report.averageRatings.overallSatisfaction = evaluations.reduce((sum, e) => sum + e.overallSatisfaction, 0) / evaluations.length;
      report.averageRatings.overallEffectiveness = evaluations.reduce((sum, e) => sum + e.overallEffectiveness, 0) / evaluations.length;

      report.learningOutcomes.achievedObjectives = evaluations.filter(e => e.learningOutcomes.achievedObjectives).length / evaluations.length * 100;
      report.learningOutcomes.improvedSkills = evaluations.filter(e => e.learningOutcomes.improvedSkills).length / evaluations.length * 100;
      report.learningOutcomes.applicableToWork = evaluations.filter(e => e.learningOutcomes.applicableToWork).length / evaluations.length * 100;
      report.learningOutcomes.confidenceIncrease = evaluations.filter(e => e.learningOutcomes.confidenceIncrease).length / evaluations.length * 100;

      report.recommendations = evaluations.filter(e => e.wouldRecommend).length / evaluations.length * 100;
    }

    res.status(200).json({
      success: true,
      data: { report }
    });
  } catch (error) {
    console.error('❌ Get Training Effectiveness Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get training effectiveness report',
      details: error.message
    });
  }
};

// ============ Training Reports ============

// Get Employee Training Report
const getEmployeeTrainingReport = async (req, res) => {
  try {
    const { employeeId } = req.query;
    
    const enrollments = await Enrollment.find({ employee: employeeId })
      .populate('training', 'title category')
      .populate('certification');

    const certifications = await Certification.find({ employee: employeeId });
    const skillAssessments = await SkillAssessment.find({ employee: employeeId })
      .sort({ assessmentDate: -1 });

    const report = {
      employee: employeeId,
      totalTrainings: enrollments.length,
      completedTrainings: enrollments.filter(e => e.status === 'completed').length,
      inProgressTrainings: enrollments.filter(e => e.status === 'in_progress').length,
      totalCertifications: certifications.length,
      activeCertifications: certifications.filter(c => c.status === 'active').length,
      skillAssessments: skillAssessments.length,
      recentSkillScore: skillAssessments.length > 0 ? skillAssessments[0].overallScore : 0
    };

    res.status(200).json({
      success: true,
      data: { report }
    });
  } catch (error) {
    console.error('❌ Get Employee Training Report Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get employee training report',
      details: error.message
    });
  }
};

module.exports = {
  // Training Management
  createTraining,
  getTrainings,
  updateTraining,
  
  // Enrollment Management
  enrollEmployees,
  getEnrollments,
  updateEnrollmentProgress,
  
  // Training Attendance
  markAttendance,
  getTrainingAttendance,
  
  // Skill Assessment
  createSkillAssessment,
  getSkillAssessments,
  compareAssessments,
  
  // Certification Management
  createCertification,
  getCertifications,
  getExpiringCertifications,
  
  // Learning Path Management
  createLearningPath,
  getLearningPaths,
  enrollInLearningPath,
  
  // Training Evaluation
  createTrainingEvaluation,
  getTrainingEvaluations,
  getTrainingEffectivenessReport,
  
  // Reports
  getEmployeeTrainingReport
};