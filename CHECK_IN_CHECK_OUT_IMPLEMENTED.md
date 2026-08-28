# Check-In/Check-Out Implementation

## Overview
Implemented real-time check-in/check-out functionality for the Employee Dashboard with API integration. This feature allows employees to mark their attendance directly from the dashboard.

## Features Implemented

### 1. Frontend Changes (Employee Dashboard)

#### State Management
- Added `checkInTime` state to track when employee checked in
- Added `isCheckedIn` state to track current status
- Added `todayAttendance` state to store today's attendance record

#### UI Components
- **Check-In Button**: Green gradient button with icon
- **Check-Out Button**: Red gradient button with icon
- **Check Time Display**: Shows check-in time when checked in
- **Professional Styling**: Modern gradient buttons with hover effects

#### Check-In/Check-Out Functions
- `handleCheckIn()`: Calls `/api/attendance/check-in` endpoint
- `handleCheckOut()`: Calls `/api/attendance/check-out` endpoint
- Both functions refresh attendance data after successful operation
- Display success messages with timestamps
- Error handling with user-friendly alerts

#### Location in Dashboard
- Buttons placed in the welcome section (top of dashboard)
- Visible in the "Overview" tab
- Positioned next to the date display

### 2. Backend Changes (Attendance Controller)

#### Updated Check-In Endpoint
- **Authentication**: Uses `req.user.userId` from JWT token
- **Employee Lookup**: Automatically finds employee from authenticated user
- **Shift Assignment**: 
  - Uses employee's assigned shift if available
  - Falls back to default shift if no shift assigned
- **Late Calculation**: Automatically calculates late arrival based on shift start time
- **Face Recognition Support**: Accepts `faceImage` parameter for future face recognition integration
- **Response**: Returns attendance record with check-in time

#### Updated Check-Out Endpoint
- **Authentication**: Uses `req.user.userId` from JWT token
- **Validation**: Checks if employee has checked in today
- **Working Hours Calculation**: 
  - Calculates total working hours
  - Calculates net working hours (minus breaks)
  - Calculates overtime (regular and double)
- **Early Departure**: Calculates if employee left early
- **Status Determination**: Sets attendance status (present, late, half_day, early_leave)
- **Response**: Returns attendance record with check-out time

#### Updated Daily Report Endpoint
- **Personalized Reports**: Returns current user's attendance when no filters provided
- **Single Record Return**: Returns single attendance record for individual employee
- **Summary Calculation**: Returns summary when multiple records (for managers)

### 3. API Endpoints

#### Check-In
```
POST /api/attendance/check-in
Headers: Authorization: Bearer <token>
Body: {
  location: string,
  device: string,
  method: string,
  notes: string,
  faceImage: string (optional)
}
Response: {
  success: true,
  message: "Check-in successful",
  data: {
    attendance: {...},
    checkIn: timestamp
  }
}
```

#### Check-Out
```
POST /api/attendance/check-out
Headers: Authorization: Bearer <token>
Body: {
  location: string,
  device: string,
  method: string,
  notes: string
}
Response: {
  success: true,
  message: "Check-out successful",
  data: {
    attendance: {...},
    checkOut: timestamp
  }
}
```

#### Daily Report (for today's attendance)
```
GET /api/attendance/reports/daily
Headers: Authorization: Bearer <token>
Response: {
  success: true,
  data: {
    _id: string,
    employee: {...},
    checkIn: {...},
    checkOut: {...},
    workingHours: {...},
    status: string
  }
}
```

### 4. Styling (CSS)

#### Check-In Button
- Green gradient background (#34a853 to #22c55e)
- White text with uppercase styling
- Hover effect with slight lift
- Icon + text layout
- Box shadow for depth

#### Check-Out Button
- Red gradient background (#ea4335 to #ef4444)
- White text with uppercase styling
- Hover effect with slight lift
- Icon + text + check time layout
- Box shadow for depth

## How It Works

### Check-In Flow
1. Employee clicks "Check In" button
2. Frontend calls `/api/attendance/check-in` with authentication token
3. Backend verifies JWT token and extracts employee ID
4. Backend checks if employee is already checked in today
5. Backend finds employee's shift (or default shift)
6. Backend calculates late arrival based on shift start time
7. Backend creates attendance record in database
8. Backend returns attendance record with check-in time
9. Frontend updates state and shows success message
10. Frontend refreshes attendance data

### Check-Out Flow
1. Employee clicks "Check Out" button
2. Frontend calls `/api/attendance/check-out` with authentication token
3. Backend verifies JWT token and extracts employee ID
4. Backend finds today's attendance record
5. Backend calculates working hours and overtime
6. Backend calculates early departure
7. Backend determines attendance status
8. Backend updates attendance record in database
9. Backend returns attendance record with check-out time
10. Frontend updates state and shows success message
11. Frontend refreshes attendance data

## Integration Points

### Current Integration
- ✅ Manual check-in/check-out from dashboard
- ✅ Real-time API calls
- ✅ Authentication via JWT token
- ✅ Automatic shift assignment
- ✅ Late arrival calculation
- ✅ Working hours calculation
- ✅ Overtime calculation
- ✅ Status determination

### Future Integration (Face Recognition)
- 🔄 Face recognition parameter already accepted in API
- 🔄 Frontend will capture face image via camera
- 🔄 Face image will be sent with check-in request
- 🔄 Backend will verify face before allowing check-in
- 🔄 Method will be set to 'face_recognition'

## HR Dashboard Integration

### Current Status
- Check-in/check-out data is stored in attendance records
- HR Dashboard can access attendance data via `/api/attendance` endpoint
- Daily reports endpoint provides real-time attendance status
- Monthly reports provide historical attendance data

### Future Enhancement
- HR Dashboard will show real-time check-in/check-out status
- Live feed of employees checking in/out
- Dashboard widgets for today's attendance
- Notification system for late arrivals

## Files Modified

### Frontend
- `frontend/src/pages/Dashboards/Employee/EmployeeDashboard.jsx`
  - Added check-in/check-out state
  - Added handleCheckIn and handleCheckOut functions
  - Added check-in/check-out buttons in welcome section
  - Updated fetchAttendanceData to fetch today's attendance

- `frontend/src/pages/Dashboards/Employee/EmployeeDashboard.css`
  - Added check-in button styling
  - Added check-out button styling
  - Added attendance actions container styling

### Backend
- `backend/src/controllers/attendanceController.js`
  - Updated checkIn function to use authenticated user
  - Updated checkOut function to use authenticated user
  - Updated getDailyReport to return single record for individual user
  - Added face recognition support
  - Improved error handling

## Database Schema

The attendance record includes:
- `employee`: Reference to employee
- `date`: Date of attendance
- `shift`: Reference to shift
- `checkIn`: Object with time, location, device, method, notes, faceImage
- `checkOut`: Object with time, location, device, method, notes
- `workingHours`: Object with scheduled, actual, net hours
- `lateArrival`: Object with isLate, minutes, threshold
- `earlyDeparture`: Object with isEarly, minutes, threshold
- `overtime`: Object with totalMinutes, regular, double
- `status`: String (present, absent, late, half_day, early_leave, on_leave)

## Testing

### Manual Testing Steps
1. Login as employee
2. Navigate to Employee Dashboard
3. Click "Check In" button
4. Verify success message appears
5. Verify button changes to "Check Out"
6. Check database for attendance record
7. Click "Check Out" button
8. Verify success message appears
9. Verify button changes back to "Check In"
10. Check database for updated attendance record

### Expected Results
- Check-in creates new attendance record
- Check-out updates existing record
- Working hours calculated correctly
- Status determined based on shift rules
- Real-time updates in dashboard

## Next Steps

1. **Face Recognition Integration**
   - Add camera component to capture face
   - Integrate face recognition API
   - Verify face before check-in
   - Store face image with attendance record

2. **HR Dashboard Real-time Updates**
   - Add WebSocket for real-time updates
   - Show live check-in/check-out feed
   - Add today's attendance widget
   - Add late arrival notifications

3. **Additional Features**
   - Break management
   - Geolocation verification
   - IP-based location tracking
   - Attendance correction requests

## Notes

- Currently uses manual check-in/check-out method
- Face recognition placeholder ready for future integration
- Authentication via JWT token required
- Automatic shift assignment logic included
- All calculations performed server-side for accuracy
- Error handling in place for edge cases
