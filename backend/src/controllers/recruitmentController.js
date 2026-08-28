const JobRequisition = require('../models/JobRequisition');
const JobOpening = require('../models/JobOpening');
const Candidate = require('../models/Candidate');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const InterviewEvaluation = require('../models/InterviewEvaluation');
const JobOffer = require('../models/JobOffer');
const RecruitmentSource = require('../models/RecruitmentSource');
const Employee = require('../models/Employee');
const NotificationService = require('../services/notificationService');

// ============ Job Requisition Management ============

// Create Job Requisition
const createJobRequisition = async (req, res) => {
  try {
    const requisitionData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const requisition = new JobRequisition(requisitionData);
    await requisition.save();

    await requisition.populate('hiringManager', 'fullName email');
    await requisition.populate('department', 'name');
    await requisition.populate('branch', 'name');
    await requisition.populate('designation', 'title');
    await requisition.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Job requisition created successfully',
      data: { requisition }
    });
  } catch (error) {
    console.error('❌ Create Job Requisition Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create job requisition',
      details: error.message
    });
  }
};

// Get Job Requisitions
const getJobRequisitions = async (req, res) => {
  try {
    const { organization, department, hiringManager, status, priority, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (hiringManager) query.hiringManager = hiringManager;
    if (status) query.status = status;
    if (priority) query.priority = priority;

    const requisitions = await JobRequisition.find(query)
      .populate('hiringManager', 'fullName email')
      .populate('department', 'name')
      .populate('branch', 'name')
      .populate('designation', 'title')
      .populate('organization', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await JobRequisition.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        requisitions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Job Requisitions Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get job requisitions',
      details: error.message
    });
  }
};

// Submit Job Requisition
const submitJobRequisition = async (req, res) => {
  try {
    const requisition = await JobRequisition.findById(req.params.id);
    if (!requisition) {
      return res.status(404).json({
        success: false,
        error: 'Job requisition not found'
      });
    }

    requisition.status = 'submitted';
    requisition.submittedBy = req.user.userId;
    requisition.submittedAt = new Date();

    await requisition.save();

    res.status(200).json({
      success: true,
      message: 'Job requisition submitted successfully',
      data: { requisition }
    });
  } catch (error) {
    console.error('❌ Submit Job Requisition Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to submit job requisition',
      details: error.message
    });
  }
};

// Approve Job Requisition
const approveJobRequisition = async (req, res) => {
  try {
    const requisition = await JobRequisition.findById(req.params.id);
    if (!requisition) {
      return res.status(404).json({
        success: false,
        error: 'Job requisition not found'
      });
    }

    requisition.status = 'approved';
    requisition.approvedBy = req.user.userId;
    requisition.approvedAt = new Date();

    await requisition.save();

    res.status(200).json({
      success: true,
      message: 'Job requisition approved successfully',
      data: { requisition }
    });
  } catch (error) {
    console.error('❌ Approve Job Requisition Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to approve job requisition',
      details: error.message
    });
  }
};

// Reject Job Requisition
const rejectJobRequisition = async (req, res) => {
  try {
    const { rejectionReason } = req.body;
    
    const requisition = await JobRequisition.findById(req.params.id);
    if (!requisition) {
      return res.status(404).json({
        success: false,
        error: 'Job requisition not found'
      });
    }

    requisition.status = 'rejected';
    requisition.rejectedBy = req.user.userId;
    requisition.rejectedAt = new Date();
    requisition.rejectionReason = rejectionReason;

    await requisition.save();

    res.status(200).json({
      success: true,
      message: 'Job requisition rejected successfully',
      data: { requisition }
    });
  } catch (error) {
    console.error('❌ Reject Job Requisition Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to reject job requisition',
      details: error.message
    });
  }
};

// ============ Job Opening Management ============

// Create Job Opening from Requisition
const createJobOpening = async (req, res) => {
  try {
    const requisition = await JobRequisition.findById(req.body.requisitionId);
    if (!requisition || requisition.status !== 'approved') {
      return res.status(400).json({
        success: false,
        error: 'Requisition not found or not approved'
      });
    }

    const openingData = {
      ...req.body,
      jobRequisition: requisition._id,
      department: requisition.department,
      branch: requisition.branch,
      team: requisition.team,
      designation: requisition.designation,
      hiringManager: requisition.hiringManager,
      jobTitle: requisition.jobTitle,
      description: requisition.description,
      requiredSkills: requisition.requiredSkills,
      preferredSkills: requisition.preferredSkills,
      qualifications: requisition.qualifications,
      experience: requisition.experience,
      employmentType: requisition.employmentType,
      workLocation: requisition.workLocation,
      location: requisition.location,
      salaryRange: requisition.salaryRange,
      createdBy: req.user.userId
    };

    const opening = new JobOpening(openingData);
    await opening.save();

    // Link opening to requisition
    requisition.jobOpening = opening._id;
    await requisition.save();

    await opening.populate('hiringManager', 'fullName email');
    await opening.populate('department', 'name');
    await opening.populate('branch', 'name');
    await opening.populate('designation', 'title');
    await opening.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Job opening created successfully',
      data: { opening }
    });
  } catch (error) {
    console.error('❌ Create Job Opening Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create job opening',
      details: error.message
    });
  }
};

// Get Job Openings
const getJobOpenings = async (req, res) => {
  try {
    const { organization, department, status, employmentType, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (status) query.status = status;
    if (employmentType) query.employmentType = employmentType;

    const openings = await JobOpening.find(query)
      .populate('hiringManager', 'fullName email')
      .populate('department', 'name')
      .populate('branch', 'name')
      .populate('designation', 'title')
      .populate('organization', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await JobOpening.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        openings,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Job Openings Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get job openings',
      details: error.message
    });
  }
};

// Publish Job Opening
const publishJobOpening = async (req, res) => {
  try {
    const opening = await JobOpening.findById(req.params.id);
    if (!opening) {
      return res.status(404).json({
        success: false,
        error: 'Job opening not found'
      });
    }

    opening.status = 'published';
    opening.publishedAt = new Date();

    await opening.save();

    res.status(200).json({
      success: true,
      message: 'Job opening published successfully',
      data: { opening }
    });
  } catch (error) {
    console.error('❌ Publish Job Opening Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to publish job opening',
      details: error.message
    });
  }
};

// ============ Candidate Management ============

// Create Candidate
const createCandidate = async (req, res) => {
  try {
    const candidateData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const candidate = new Candidate(candidateData);
    await candidate.save();

    await candidate.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Candidate created successfully',
      data: { candidate }
    });
  } catch (error) {
    console.error('❌ Create Candidate Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create candidate',
      details: error.message
    });
  }
};

// Get Candidates
const getCandidates = async (req, res) => {
  try {
    const { organization, status, source, skill, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (status) query.status = status;
    if (source) query.source = source;
    if (skill) query['skills.skill'] = skill;

    const candidates = await Candidate.find(query)
      .populate('organization', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Candidate.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        candidates,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Candidates Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get candidates',
      details: error.message
    });
  }
};

// ============ Application Management ============

// Create Application
const createApplication = async (req, res) => {
  try {
    const applicationData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const application = new Application(applicationData);
    await application.save();

    // Update job opening statistics
    const jobOpening = await JobOpening.findById(application.jobOpening);
    if (jobOpening) {
      jobOpening.statistics.totalApplications += 1;
      await jobOpening.save();
    }

    // Update candidate application history
    const candidate = await Candidate.findById(application.candidate);
    if (candidate) {
      candidate.applicationHistory.push(application._id);
      await candidate.save();
    }

    await application.populate('candidate', 'fullName email');
    await application.populate('jobOpening', 'jobTitle');

    res.status(201).json({
      success: true,
      message: 'Application created successfully',
      data: { application }
    });
  } catch (error) {
    console.error('❌ Create Application Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create application',
      details: error.message
    });
  }
};

// Get Applications
const getApplications = async (req, res) => {
  try {
    const { jobOpening, candidate, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (jobOpening) query.jobOpening = jobOpening;
    if (candidate) query.candidate = candidate;
    if (status) query.status = status;

    const applications = await Application.find(query)
      .populate('candidate', 'fullName email')
      .populate('jobOpening', 'jobTitle')
      .sort({ applicationDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Application.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        applications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Applications Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get applications',
      details: error.message
    });
  }
};

// Update Application Status
const updateApplicationStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found'
      });
    }

    application.status = status;
    application.updatedBy = req.user.userId;

    if (notes) {
      application.statusHistory[application.statusHistory.length - 1].notes = notes;
    }

    // Update job opening statistics
    const jobOpening = await JobOpening.findById(application.jobOpening);
    if (jobOpening) {
      if (status === 'shortlisted') jobOpening.statistics.shortlisted += 1;
      if (status === 'interview') jobOpening.statistics.interviewed += 1;
      if (status === 'selected') jobOpening.statistics.selected += 1;
      if (status === 'rejected') jobOpening.statistics.rejected += 1;
      if (status === 'hired') jobOpening.statistics.hired += 1;
      await jobOpening.save();
    }

    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      data: { application }
    });
  } catch (error) {
    console.error('❌ Update Application Status Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update application status',
      details: error.message
    });
  }
};

// ============ Interview Management ============

// Schedule Interview
const scheduleInterview = async (req, res) => {
  try {
    const interviewData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const interview = new Interview(interviewData);
    await interview.save();

    // Update application
    const application = await Application.findById(interview.application);
    if (application) {
      application.interviews.push(interview._id);
      application.currentInterviewRound = interview.interviewRound;
      application.totalInterviewRounds = interview.interviewRound;
      if (application.status === 'shortlisted') {
        application.status = 'interview';
      }
      await application.save();
    }

    // Send notification to interviewers
    const interviewerIds = [interview.primaryInterviewer, ...interview.interviewPanel].filter(id => id);
    if (interview.candidate) {
      await NotificationService.notifyInterviewScheduled(interview._id, interview.candidate, interviewerIds);
    }

    await interview.populate('candidate', 'fullName email');
    await interview.populate('primaryInterviewer', 'fullName email');
    await interview.populate('jobOpening', 'jobTitle');

    res.status(201).json({
      success: true,
      message: 'Interview scheduled successfully',
      data: { interview }
    });
  } catch (error) {
    console.error('❌ Schedule Interview Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to schedule interview',
      details: error.message
    });
  }
};

// Get Interviews
const getInterviews = async (req, res) => {
  try {
    const { application, candidate, status, interviewer, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (application) query.application = application;
    if (candidate) query.candidate = candidate;
    if (status) query.status = status;
    if (interviewer) query['interviewers.interviewer'] = interviewer;

    const interviews = await Interview.find(query)
      .populate('candidate', 'fullName email')
      .populate('primaryInterviewer', 'fullName email')
      .populate('jobOpening', 'jobTitle')
      .sort({ scheduledDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Interview.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        interviews,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Interviews Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get interviews',
      details: error.message
    });
  }
};

// ============ Interview Evaluation Management ============

// Create Interview Evaluation
const createInterviewEvaluation = async (req, res) => {
  try {
    const evaluationData = {
      ...req.body,
      interviewer: req.user.userId
    };

    const evaluation = new InterviewEvaluation(evaluationData);
    await evaluation.save();

    await evaluation.populate('interviewer', 'fullName email');
    await evaluation.populate('candidate', 'fullName email');

    res.status(201).json({
      success: true,
      message: 'Interview evaluation created successfully',
      data: { evaluation }
    });
  } catch (error) {
    console.error('❌ Create Interview Evaluation Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create interview evaluation',
      details: error.message
    });
  }
};

// Get Interview Evaluations
const getInterviewEvaluations = async (req, res) => {
  try {
    const { interview, candidate, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (interview) query.interview = interview;
    if (candidate) query.candidate = candidate;
    if (status) query.status = status;

    const evaluations = await InterviewEvaluation.find(query)
      .populate('interviewer', 'fullName email')
      .populate('candidate', 'fullName email')
      .sort({ evaluationDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await InterviewEvaluation.countDocuments(query);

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
    console.error('❌ Get Interview Evaluations Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get interview evaluations',
      details: error.message
    });
  }
};

// ============ Job Offer Management ============

// Create Job Offer
const createJobOffer = async (req, res) => {
  try {
    const offerData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const offer = new JobOffer(offerData);
    await offer.save();

    // Update application
    const application = await Application.findById(offer.application);
    if (application) {
      application.jobOffer = offer._id;
      if (application.status === 'selected') {
        application.status = 'selected';
      }
      await application.save();
    }

    // Send notification to candidate
    if (offer.candidate) {
      await NotificationService.notifyJobOffer(offer._id, offer.candidate);
    }

    await offer.populate('candidate', 'fullName email');
    await offer.populate('jobOpening', 'jobTitle');

    res.status(201).json({
      success: true,
      message: 'Job offer created successfully',
      data: { offer }
    });
  } catch (error) {
    console.error('❌ Create Job Offer Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create job offer',
      details: error.message
    });
  }
};

// Get Job Offers
const getJobOffers = async (req, res) => {
  try {
    const { application, candidate, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (application) query.application = application;
    if (candidate) query.candidate = candidate;
    if (status) query.status = status;

    const offers = await JobOffer.find(query)
      .populate('candidate', 'fullName email')
      .populate('jobOpening', 'jobTitle')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await JobOffer.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        offers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Job Offers Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get job offers',
      details: error.message
    });
  }
};

// Send Job Offer
const sendJobOffer = async (req, res) => {
  try {
    const offer = await JobOffer.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({
        success: false,
        error: 'Job offer not found'
      });
    }

    offer.status = 'sent';
    offer.sentAt = new Date();
    offer.sentBy = req.user.userId;

    await offer.save();

    res.status(200).json({
      success: true,
      message: 'Job offer sent successfully',
      data: { offer }
    });
  } catch (error) {
    console.error('❌ Send Job Offer Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to send job offer',
      details: error.message
    });
  }
};

// ============ Recruitment Source Management ============

// Create Recruitment Source
const createRecruitmentSource = async (req, res) => {
  try {
    const sourceData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const source = new RecruitmentSource(sourceData);
    await source.save();

    await source.populate('organization', 'name');

    res.status(201).json({
      success: true,
      message: 'Recruitment source created successfully',
      data: { source }
    });
  } catch (error) {
    console.error('❌ Create Recruitment Source Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create recruitment source',
      details: error.message
    });
  }
};

// Get Recruitment Sources
const getRecruitmentSources = async (req, res) => {
  try {
    const { organization, type, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (type) query.type = type;
    if (status) query.status = status;

    const sources = await RecruitmentSource.find(query)
      .populate('organization', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await RecruitmentSource.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        sources,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Recruitment Sources Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get recruitment sources',
      details: error.message
    });
  }
};

// ============ Recruitment Analytics ============

// Get Recruitment Analytics
const getRecruitmentAnalytics = async (req, res) => {
  try {
    const { organization, department, startDate, endDate } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (department) query.department = department;
    if (startDate) query.createdAt = { $gte: new Date(startDate) };
    if (endDate) query.createdAt = { ...query.createdAt, $lte: new Date(endDate) };

    const openings = await JobOpening.find(query);
    const applications = await Application.find({ organization, ...(department ? { department } : {}) });
    const offers = await JobOffer.find({ organization, ...(department ? { department } : {}) });

    const analytics = {
      totalOpenings: openings.length,
      totalApplications: applications.length,
      shortlisted: applications.filter(a => a.status === 'shortlisted').length,
      interviewed: applications.filter(a => a.status === 'interview').length,
      selected: applications.filter(a => a.status === 'selected').length,
      rejected: applications.filter(a => a.status === 'rejected').length,
      hired: applications.filter(a => a.status === 'hired').length,
      offersSent: offers.filter(o => o.status === 'sent').length,
      offersAccepted: offers.filter(o => o.status === 'accepted').length,
      offersRejected: offers.filter(o => o.status === 'rejected').length,
      timeToHire: 0,
      hiringCost: 0,
      sourceEffectiveness: {}
    };

    // Calculate time to hire (average days from application to hire)
    const hiredApplications = applications.filter(a => a.status === 'hired');
    if (hiredApplications.length > 0) {
      const totalDays = hiredApplications.reduce((sum, app) => {
        const days = app.daysInProcess || 0;
        return sum + days;
      }, 0);
      analytics.timeToHire = totalDays / hiredApplications.length;
    }

    // Source effectiveness
    const sourceCounts = {};
    applications.forEach(app => {
      const source = app.applicationSource;
      sourceCounts[source] = (sourceCounts[source] || 0) + 1;
    });
    analytics.sourceEffectiveness = sourceCounts;

    res.status(200).json({
      success: true,
      data: { analytics }
    });
  } catch (error) {
    console.error('❌ Get Recruitment Analytics Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get recruitment analytics',
      details: error.message
    });
  }
};

module.exports = {
  // Job Requisition
  createJobRequisition,
  getJobRequisitions,
  submitJobRequisition,
  approveJobRequisition,
  rejectJobRequisition,
  
  // Job Opening
  createJobOpening,
  getJobOpenings,
  publishJobOpening,
  
  // Candidate
  createCandidate,
  getCandidates,
  
  // Application
  createApplication,
  getApplications,
  updateApplicationStatus,
  
  // Interview
  scheduleInterview,
  getInterviews,
  
  // Interview Evaluation
  createInterviewEvaluation,
  getInterviewEvaluations,
  
  // Job Offer
  createJobOffer,
  getJobOffers,
  sendJobOffer,
  
  // Recruitment Source
  createRecruitmentSource,
  getRecruitmentSources,
  
  // Analytics
  getRecruitmentAnalytics
};