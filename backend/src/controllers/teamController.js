const Team = require('../models/Team');

// Create Team
const createTeam = async (req, res) => {
  try {
    const teamData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const team = new Team(teamData);
    await team.save();

    // Populate the team data before returning
    await team.populate('organization', 'name');
    await team.populate('branch', 'name');
    await team.populate('department', 'name');
    await team.populate('teamLeader', 'name email');
    await team.populate('members', 'name email');

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: { team }
    });
  } catch (error) {
    console.error('❌ Create Team Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create team',
      details: error.message
    });
  }
};

// Get All Teams
const getAllTeams = async (req, res) => {
  try {
    const { organization, branch, department, status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (branch) query.branch = branch;
    if (department) query.department = department;
    if (status) query.status = status;

    const teams = await Team.find(query)
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('teamLeader', 'name email')
      .populate('members', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Team.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        teams,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Teams Error:', error.message);
    res.status(200).json({
      success: true,
      data: {
        teams: [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: 0,
          pages: 0
        }
      }
    });
  }
};

// Get Team by ID
const getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('department', 'name')
      .populate('teamLeader', 'name email')
      .populate('members', 'name email')
      .populate('projects', 'name');

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { team }
    });
  } catch (error) {
    console.error('❌ Get Team Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get team',
      details: error.message
    });
  }
};

// Update Team
const updateTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Populate the updated team data
    await team.populate('organization', 'name');
    await team.populate('branch', 'name');
    await team.populate('department', 'name');
    await team.populate('teamLeader', 'name email');
    await team.populate('members', 'name email');

    res.status(200).json({
      success: true,
      message: 'Team updated successfully',
      data: { team }
    });
  } catch (error) {
    console.error('❌ Update Team Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update team',
      details: error.message
    });
  }
};

// Delete Team
const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Team deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Team Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete team',
      details: error.message
    });
  }
};

// Toggle Team Status
const toggleTeamStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const team = await Team.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    res.status(200).json({
      success: true,
      message: `Team ${status} successfully`,
      data: { team }
    });
  } catch (error) {
    console.error('❌ Toggle Team Status Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle team status',
      details: error.message
    });
  }
};

// Add Team Member
const addTeamMember = async (req, res) => {
  try {
    const { memberId } = req.body;
    
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    if (team.members.includes(memberId)) {
      return res.status(400).json({
        success: false,
        error: 'Employee is already a team member'
      });
    }

    team.members.push(memberId);
    await team.save();

    await team.populate('members', 'name email');

    res.status(200).json({
      success: true,
      message: 'Team member added successfully',
      data: { team }
    });
  } catch (error) {
    console.error('❌ Add Team Member Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to add team member',
      details: error.message
    });
  }
};

// Remove Team Member
const removeTeamMember = async (req, res) => {
  try {
    const { memberId } = req.body;
    
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    team.members = team.members.filter(id => id.toString() !== memberId);
    await team.save();

    await team.populate('members', 'name email');

    res.status(200).json({
      success: true,
      message: 'Team member removed successfully',
      data: { team }
    });
  } catch (error) {
    console.error('❌ Remove Team Member Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to remove team member',
      details: error.message
    });
  }
};

// Update Team Leader
const updateTeamLeader = async (req, res) => {
  try {
    const { teamLeaderId } = req.body;
    
    const team = await Team.findByIdAndUpdate(
      req.params.id,
      { teamLeader: teamLeaderId, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    await team.populate('teamLeader', 'name email');

    res.status(200).json({
      success: true,
      message: 'Team leader updated successfully',
      data: { team }
    });
  } catch (error) {
    console.error('❌ Update Team Leader Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update team leader',
      details: error.message
    });
  }
};

module.exports = {
  createTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  toggleTeamStatus,
  addTeamMember,
  removeTeamMember,
  updateTeamLeader
};