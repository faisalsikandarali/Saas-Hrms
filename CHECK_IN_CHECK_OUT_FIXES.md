# Check-In/Check-Out Fixes Applied

## Problem
User reported that check-in/check-out buttons were not working properly when clicked.

## Root Causes Identified

### 1. User ID vs Employee ID Mismatch
- **Issue**: Backend was using `req.user.userId` (User ID) directly as Employee ID
- **Reality**: JWT token contains User ID, but Employee model has a `user` field that references User
- **Fix**: Changed to find Employee by `user` reference first, then use Employee._id

### 2. Shift Assignment Issues
- **Issue**: Employee model stores shift as string in `workSchedule.shift`, not ObjectId reference
- **Issue**: Shift might not exist in database
- **Fix**: 
  - Look up shift by name from employee's workSchedule
  - Fall back to default shift
  - If no default shift exists, use hardcoded default shift values

### 3. Attendance Model Constraints
- **Issue**: Shift field was marked as `required` in Attendance model
- **Fix**: Changed to `default: null` to allow attendance without shift

### 4. Missing Notifications
- **Issue**: No notifications sent to HR managers when employees check in/out
- **Fix**: Added notification functions for check-in and check-out events

## Changes Made

### 1. Backend: attendanceController.js

#### Check-In Function
```javascript
// Before: Used req.user.userId directly as employeeId
const employeeId = req.user.userId;

// After: Find employee by user reference
const employee = await Employee.findOne({ user: req.user.userId });
const employeeId = employee._id;
```

#### Check-Out Function
```javascript
// Before: Used req.user.userId directly as employeeId
const employeeId = req.user.userId;

// After: Find employee by user reference
const employee = await Employee.findOne({ user: req.user.userId });
const employeeId = employee._id;
```

#### Daily Report Function
```javascript
// Before: Used req.user.userId directly
query.employee = req.user.userId;

// After: Find employee by user reference
const employee = await Employee.findOne({ user: req.user.userId });
if (employee) {
  query.employee = employee._id;
}
```

#### Shift Handling
```javascript
// Before: Expected employee.shift to be ObjectId
let shift = await Shift.findById(employee.shift);

// After: Look up by name from workSchedule
let shift = null;
if (employee.workSchedule?.shift) {
  shift = await Shift.findOne({ name: employee.workSchedule.shift });
}

// Fallback to default shift
if (!shift) {
  shift = await Shift.findOne({ isDefault: true });
}

// Fallback to hardcoded default
if (!shift) {
  shift = {
    name: 'Default Shift',
    startTime: '09:00',
    endTime: '18:00',
    workingHours: 9,
    gracePeriod: 15,
    // ... other defaults
  };
}
```

#### Notification System
```javascript
// Check-in notification
const User = require('../models/User');
const hrManagers = await User.find({ 
  role: { $in: ['hr_manager', 'super_admin'] }
}).select('_id');

const managerIds = hrManagers.map(u => u._id);
await NotificationService.notifyCheckIn(attendance._id, employeeId, managerIds);

// Check-out notification
await NotificationService.notifyCheckOut(attendance._id, employeeId, managerIds);
```

### 2. Backend: Attendance Model

```javascript
// Before: Shift was required
shift: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Shift',
  required: true
}

// After: Shift is optional
shift: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Shift',
  default: null
}
```

### 3. Backend: Notification Service

Added two new notification functions:

```javascript
static async notifyCheckIn(attendanceId, employeeId, managerIds) {
  const employee = await User.findById(employeeId);
  
  const notificationData = {
    title: 'Employee Checked In',
    message: `${employee.name} has checked in`,
    type: 'attendance_checkin',
    module: 'attendance',
    referenceId: attendanceId,
    priority: 'low',
    actionUrl: `/attendance/${attendanceId}`,
    metadata: { employeeId, employeeName: employee.name }
  };

  await this.sendBulkNotifications(managerIds, notificationData);
}

static async notifyCheckOut(attendanceId, employeeId, managerIds) {
  const employee = await User.findById(employeeId);
  
  const notificationData = {
    title: 'Employee Checked Out',
    message: `${employee.name} has checked out`,
    type: 'attendance_checkout',
    module: 'attendance',
    referenceId: attendanceId,
    priority: 'low',
    actionUrl: `/attendance/${attendanceId}`,
    metadata: { employeeId, employeeName: employee.name }
  };

  await this.sendBulkNotifications(managerIds, notificationData);
}
```

### 4. Frontend: Employee Dashboard

Added console logging for debugging:

```javascript
console.log('Attempting check-in...');
console.log('Response status:', response.status);
console.log('Response data:', data);
```

This helps identify any API errors in the browser console.

## How It Works Now

### Check-In Flow
1. User clicks "Check In" button
2. Frontend sends request with JWT token
3. Backend extracts User ID from token
4. Backend finds Employee by User reference
5. Backend checks for existing attendance today
6. Backend finds employee's shift (or uses default)
7. Backend calculates late arrival
8. Backend creates attendance record
9. Backend sends notification to HR managers
10. Backend returns success with attendance data
11. Frontend updates UI and shows success message

### Check-Out Flow
1. User clicks "Check Out" button
2. Frontend sends request with JWT token
3. Backend extracts User ID from token
4. Backend finds Employee by User reference
5. Backend finds today's attendance record
6. Backend calculates working hours and overtime
7. Backend updates attendance record
8. Backend sends notification to HR managers
9. Backend returns success with attendance data
10. Frontend updates UI and shows success message

### HR Manager Notifications
- HR Managers and Super Admins receive notifications when:
  - Employee checks in
  - Employee checks out
  - Employee is late (already implemented)
- Notifications appear in their notification center
- Notifications include employee name and action URL

## Testing Steps

1. **Clear Browser Console**: Open browser DevTools and clear console
2. **Login as Employee**: Login with employee credentials
3. **Navigate to Dashboard**: Go to Employee Dashboard
4. **Click Check-In**: Click the green "Check In" button
5. **Check Console**: Look for logs showing API call and response
6. **Verify Success**: Should see success alert and button change to "Check Out"
7. **Check Database**: Verify attendance record created in database
8. **Check HR Dashboard**: Login as HR Manager and check notifications
9. **Click Check-Out**: Click the red "Check Out" button
10. **Verify Success**: Should see success alert and button change back to "Check In"
11. **Check Database**: Verify attendance record updated with check-out time
12. **Check HR Dashboard**: Verify notification for check-out

## Error Handling

If check-in/check-out still fails, check:

1. **Browser Console**: Look for error messages
2. **Backend Console**: Check server logs for errors
3. **Database**: Verify:
   - Employee record exists with valid user reference
   - User record exists in database
   - JWT token is valid and not expired
4. **Network Tab**: Check API response status and body

## Future Enhancements

1. **Face Recognition**: Add camera integration for face-based check-in
2. **Geolocation**: Add GPS location verification
3. **IP Validation**: Add IP-based location restrictions
4. **Biometric**: Add fingerprint/iris scanner integration
5. **Offline Mode**: Add offline check-in with sync when online
6. **Real-time Dashboard**: Add WebSocket for live updates in HR dashboard

## Files Modified

- `backend/src/controllers/attendanceController.js` - Fixed user/employee ID mapping, added notifications
- `backend/src/models/Attendance.js` - Made shift optional
- `backend/src/services/notificationService.js` - Added check-in/check-out notification functions
- `frontend/src/pages/Dashboards/Employee/EmployeeDashboard.jsx` - Added console logging for debugging
