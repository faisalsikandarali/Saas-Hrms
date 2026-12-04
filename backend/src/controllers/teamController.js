const { prisma, withCompat, getTenantOrg } = require('../config/prisma');

// Helper to hydrate teamLeader and members from Employee table
async function hydrateTeam(team) {
  if (!team) return null;
  const out = withCompat(team);
  const memberIds = Array.isArray(team.memberIds) ? team.memberIds : [];

  if (team.teamLeaderId) {
    const leader = await prisma.employee.findUnique({
      where: { id: team.teamLeaderId },
      select: { id: true, firstName: true, lastName: true, email: true }
    });
    out.teamLeader = leader ? withCompat({ ...leader, name: `${leader.firstName} ${leader.lastName}`.trim() }) : null;
  } else {
    out.teamLeader = null;
  }

  if (memberIds.length > 0) {
    const members = await prisma.employee.findMany({
      where: { id: { in: memberIds } },
      select: { id: true, firstName: true, lastName: true, email: true }
    });
    out.members = members.map(m => withCompat({ ...m, name: `${m.firstName} ${m.lastName}`.trim() }));
  } else {
    out.members = [];
  }

  out.teamSize = out.members.length + (out.teamLeader ? 1 : 0);
  return out;
}

// Create Team
const createTeam = async (req, res) => {
  try {
    const {
      name, code, organization, organizationId, branch, branchId, department, departmentId,
      teamLeader, teamLeaderId, members, memberIds, description, goals, projects, status,
      performanceMetrics, communication
    } = req.body;

    const orgId = getTenantOrg(req) || organizationId || organization;

    const team = await prisma.team.create({
      data: {
        name: name?.trim(),
        code: (code || `TEAM-${Date.now().toString(36)}`).toUpperCase().trim(),
        organizationId: orgId,
        branchId: branchId || branch,
        departmentId: departmentId || department,
        teamLeaderId: teamLeaderId || teamLeader || null,
        memberIds: memberIds || members || [],
        description: description || null,
        goals: goals || [],
        projects: projects || [],
        status: status || 'active',
        performanceMetrics: performanceMetrics || { productivity: 0, quality: 0, collaboration: 0 },
        communication: communication || {},
        createdById: req.user?.userId || null
      },
      include: {
        organization: { select: { id: true, name: true } },
        branch: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: { team: await hydrateTeam(team) }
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
  const pageNum = parseInt(req.query?.page) || 1;
  const limitNum = parseInt(req.query?.limit) || 10;
  try {
    const { organization, branch, department, status } = req.query;
    const where = {};
    const tenantOrg = getTenantOrg(req);
    if (tenantOrg) {
      where.organizationId = tenantOrg;
    } else if (organization) {
      where.organizationId = organization;
    }
    if (branch) where.branchId = branch;
    if (department) where.departmentId = department;
    if (status) where.status = status;

    const [teams, total] = await Promise.all([
      prisma.team.findMany({
        where,
        include: {
          organization: { select: { id: true, name: true } },
          branch: { select: { id: true, name: true } },
          department: { select: { id: true, name: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: (pageNum - 1) * limitNum
      }),
      prisma.team.count({ where })
    ]);

    const hydratedTeams = await Promise.all(teams.map(hydrateTeam));

    res.status(200).json({
      success: true,
      data: {
        teams: hydratedTeams,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Teams Error:', error.message);
    res.status(200).json({
      success: true,
      data: {
        teams: [],
        pagination: { page: pageNum, limit: limitNum, total: 0, pages: 0 }
      }
    });
  }
};

// Get Team by ID
const getTeamById = async (req, res) => {
  try {
    const team = await prisma.team.findUnique({
      where: { id: req.params.id },
      include: {
        organization: { select: { id: true, name: true } },
        branch: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } }
      }
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { team: await hydrateTeam(team) }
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
    const allowed = ['name', 'code', 'description', 'goals', 'projects', 'status', 'performanceMetrics', 'communication'];
    const data = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        data[key] = key === 'code' ? String(req.body[key]).toUpperCase().trim() : req.body[key];
      }
    }
    if (req.body.organization || req.body.organizationId) data.organizationId = req.body.organizationId || req.body.organization;
    if (req.body.branch || req.body.branchId) data.branchId = req.body.branchId || req.body.branch;
    if (req.body.department || req.body.departmentId) data.departmentId = req.body.departmentId || req.body.department;
    if (req.body.teamLeader !== undefined || req.body.teamLeaderId !== undefined) {
      data.teamLeaderId = req.body.teamLeaderId || req.body.teamLeader || null;
    }
    if (req.body.members !== undefined || req.body.memberIds !== undefined) {
      data.memberIds = req.body.memberIds || req.body.members || [];
    }

    const team = await prisma.team.update({
      where: { id: req.params.id },
      data,
      include: {
        organization: { select: { id: true, name: true } },
        branch: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Team updated successfully',
      data: { team: await hydrateTeam(team) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Team not found' });
    }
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
    await prisma.team.delete({
      where: { id: req.params.id }
    });

    res.status(200).json({
      success: true,
      message: 'Team deleted successfully'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Team not found' });
    }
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
    const team = await prisma.team.update({
      where: { id: req.params.id },
      data: { status }
    });

    res.status(200).json({
      success: true,
      message: `Team ${status} successfully`,
      data: { team: withCompat(team) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Team not found' });
    }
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
    const team = await prisma.team.findUnique({ where: { id: req.params.id } });
    if (!team) {
      return res.status(404).json({ success: false, error: 'Team not found' });
    }

    const currentMembers = Array.isArray(team.memberIds) ? team.memberIds : [];
    if (currentMembers.includes(memberId)) {
      return res.status(400).json({ success: false, error: 'Employee is already a team member' });
    }

    const updated = await prisma.team.update({
      where: { id: team.id },
      data: { memberIds: [...currentMembers, memberId] }
    });

    res.status(200).json({
      success: true,
      message: 'Team member added successfully',
      data: { team: await hydrateTeam(updated) }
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
    const team = await prisma.team.findUnique({ where: { id: req.params.id } });
    if (!team) {
      return res.status(404).json({ success: false, error: 'Team not found' });
    }

    const currentMembers = Array.isArray(team.memberIds) ? team.memberIds : [];
    const updated = await prisma.team.update({
      where: { id: team.id },
      data: { memberIds: currentMembers.filter(id => id !== memberId) }
    });

    res.status(200).json({
      success: true,
      message: 'Team member removed successfully',
      data: { team: await hydrateTeam(updated) }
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
    const team = await prisma.team.update({
      where: { id: req.params.id },
      data: { teamLeaderId }
    });

    res.status(200).json({
      success: true,
      message: 'Team leader updated successfully',
      data: { team: await hydrateTeam(team) }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Team not found' });
    }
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
