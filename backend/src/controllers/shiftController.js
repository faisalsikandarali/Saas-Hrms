const Shift = require('../models/Shift');

// Create Shift
const createShift = async (req, res) => {
  try {
    const shiftData = {
      ...req.body,
      createdBy: req.user.userId
    };

    const shift = new Shift(shiftData);
    await shift.save();

    // Populate the shift data before returning
    await shift.populate('organization', 'name');
    await shift.populate('branch', 'name');
    await shift.populate('assignedEmployees', 'fullName email');
    await shift.populate('assignedTeams', 'name');
    await shift.populate('assignedDepartments', 'name');

    res.status(201).json({
      success: true,
      message: 'Shift created successfully',
      data: { shift }
    });
  } catch (error) {
    console.error('❌ Create Shift Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create shift',
      details: error.message
    });
  }
};

// Get All Shifts
const getAllShifts = async (req, res) => {
  try {
    const { 
      organization, 
      branch, 
      shiftType, 
      status, 
      page = 1, 
      limit = 10 
    } = req.query;
    
    const query = {};
    if (organization) query.organization = organization;
    if (branch) query.branch = branch;
    if (shiftType) query.shiftType = shiftType;
    if (status) query.status = status;

    const shifts = await Shift.find(query)
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('assignedEmployees', 'fullName email')
      .populate('assignedTeams', 'name')
      .populate('assignedDepartments', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Shift.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        shifts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('❌ Get Shifts Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get shifts',
      details: error.message
    });
  }
};

// Get Shift by ID
const getShiftById = async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id)
      .populate('organization', 'name')
      .populate('branch', 'name')
      .populate('assignedEmployees', 'fullName email')
      .populate('assignedTeams', 'name')
      .populate('assignedDepartments', 'name')
      .populate('rotation.shifts.shiftId', 'name code');

    if (!shift) {
      return res.status(404).json({
        success: false,
        error: 'Shift not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { shift }
    });
  } catch (error) {
    console.error('❌ Get Shift Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to get shift',
      details: error.message
    });
  }
};

// Update Shift
const updateShift = async (req, res) => {
  try {
    const shift = await Shift.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!shift) {
      return res.status(404).json({
        success: false,
        error: 'Shift not found'
      });
    }

    // Populate the updated shift data
    await shift.populate('organization', 'name');
    await shift.populate('branch', 'name');
    await shift.populate('assignedEmployees', 'fullName email');
    await shift.populate('assignedTeams', 'name');
    await shift.populate('assignedDepartments', 'name');

    res.status(200).json({
      success: true,
      message: 'Shift updated successfully',
      data: { shift }
    });
  } catch (error) {
    console.error('❌ Update Shift Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update shift',
      details: error.message
    });
  }
};

// Delete Shift
const deleteShift = async (req, res) => {
  try {
    const shift = await Shift.findByIdAndDelete(req.params.id);

    if (!shift) {
      return res.status(404).json({
        success: false,
        error: 'Shift not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Shift deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Shift Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to delete shift',
      details: error.message
    });
  }
};

// Toggle Shift Status
const toggleShiftStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const shift = await Shift.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!shift) {
      return res.status(404).json({
        success: false,
        error: 'Shift not found'
      });
    }

    res.status(200).json({
      success: true,
      message: `Shift ${status} successfully`,
      data: { shift }
    });
  } catch (error) {
    console.error('❌ Toggle Shift Status Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle shift status',
      details: error.message
    });
  }
};

// Assign Employee to Shift
const assignEmployee = async (req, res) => {
  try {
    const { employeeId } = req.body;
    
    const shift = await Shift.findById(req.params.id);
    if (!shift) {
      return res.status(404).json({
        success: false,
        error: 'Shift not found'
      });
    }

    if (!shift.assignedEmployees.includes(employeeId)) {
      shift.assignedEmployees.push(employeeId);
      await shift.save();
    }

    await shift.populate('assignedEmployees', 'fullName email');

    res.status(200).json({
      success: true,
      message: 'Employee assigned to shift successfully',
      data: { shift }
    });
  } catch (error) {
    console.error('❌ Assign Employee Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to assign employee to shift',
      details: error.message
    });
  }
};

// Remove Employee from Shift
const removeEmployee = async (req, res) => {
  try {
    const { employeeId } = req.body;
    
    const shift = await Shift.findById(req.params.id);
    if (!shift) {
      return res.status(404).json({
        success: false,
        error: 'Shift not found'
      });
    }

    shift.assignedEmployees = shift.assignedEmployees.filter(
      id => id.toString() !== employeeId
    );
    await shift.save();

    await shift.populate('assignedEmployees', 'fullName email');

    res.status(200).json({
      success: true,
      message: 'Employee removed from shift successfully',
      data: { shift }
    });
  } catch (error) {
    console.error('❌ Remove Employee Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to remove employee from shift',
      details: error.message
    });
  }
};

// Assign Team to Shift
const assignTeam = async (req, res) => {
  try {
    const { teamId } = req.body;
    
    const shift = await Shift.findById(req.params.id);
    if (!shift) {
      return res.status(404).json({
        success: false,
        error: 'Shift not found'
      });
    }

    if (!shift.assignedTeams.includes(teamId)) {
      shift.assignedTeams.push(teamId);
      await shift.save();
    }

    await shift.populate('assignedTeams', 'name');

    res.status(200).json({
      success: true,
      message: 'Team assigned to shift successfully',
      data: { shift }
    });
  } catch (error) {
    console.error('❌ Assign Team Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to assign team to shift',
      details: error.message
    });
  }
};

// Remove Team from Shift
const removeTeam = async (req, res) => {
  try {
    const { teamId } = req.body;
    
    const shift = await Shift.findById(req.params.id);
    if (!shift) {
      return res.status(404).json({
        success: false,
        error: 'Shift not found'
      });
    }

    shift.assignedTeams = shift.assignedTeams.filter(
      id => id.toString() !== teamId
    );
    await shift.save();

    await shift.populate('assignedTeams', 'name');

    res.status(200).json({
      success: true,
      message: 'Team removed from shift successfully',
      data: { shift }
    });
  } catch (error) {
    console.error('❌ Remove Team Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to remove team from shift',
      details: error.message
    });
  }
};

// Update Overtime Rules
const updateOvertimeRules = async (req, res) => {
  try {
    const { overtimeRules } = req.body;
    
    const shift = await Shift.findByIdAndUpdate(
      req.params.id,
      { overtimeRules, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!shift) {
      return res.status(404).json({
        success: false,
        error: 'Shift not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Overtime rules updated successfully',
      data: { shift }
    });
  } catch (error) {
    console.error('❌ Update Overtime Rules Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update overtime rules',
      details: error.message
    });
  }
};

// Update Attendance Rules
const updateAttendanceRules = async (req, res) => {
  try {
    const { attendanceRules } = req.body;
    
    const shift = await Shift.findByIdAndUpdate(
      req.params.id,
      { attendanceRules, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!shift) {
      return res.status(404).json({
        success: false,
        error: 'Shift not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Attendance rules updated successfully',
      data: { shift }
    });
  } catch (error) {
    console.error('❌ Update Attendance Rules Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to update attendance rules',
      details: error.message
    });
  }
};

module.exports = {
  createShift,
  getAllShifts,
  getShiftById,
  updateShift,
  deleteShift,
  toggleShiftStatus,
  assignEmployee,
  removeEmployee,
  assignTeam,
  removeTeam,
  updateOvertimeRules,
  updateAttendanceRules
};