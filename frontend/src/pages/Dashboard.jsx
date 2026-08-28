import { Users, Clock, UserCheck, TrendingUp } from 'lucide-react'
import './Dashboard.css'

const Dashboard = () => {
  const stats = [
    {
      title: 'Total Employees',
      value: '156',
      icon: Users,
      color: 'bg-blue-500',
      change: '+12% from last month'
    },
    {
      title: 'Present Today',
      value: '142',
      icon: UserCheck,
      color: 'bg-green-500',
      change: '91% attendance rate'
    },
    {
      title: 'On Leave',
      value: '8',
      icon: Clock,
      color: 'bg-orange-500',
      change: '5% on leave'
    },
    {
      title: 'New Hires',
      value: '6',
      icon: TrendingUp,
      color: 'bg-purple-500',
      change: 'This month'
    }
  ]

  const recentActivities = [
    { id: 1, employee: 'John Doe', action: 'Checked in', time: '9:00 AM', status: 'present' },
    { id: 2, employee: 'Jane Smith', action: 'Checked in', time: '9:15 AM', status: 'present' },
    { id: 3, employee: 'Mike Johnson', action: 'On leave', time: '8:00 AM', status: 'leave' },
    { id: 4, employee: 'Sarah Williams', action: 'Checked in', time: '9:30 AM', status: 'present' },
    { id: 5, employee: 'Tom Brown', action: 'Late arrival', time: '10:00 AM', status: 'late' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.title} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-800 mt-２">{stat.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Employee</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Action</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Time</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentActivities.map((activity) => (
                <tr key={activity.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{activity.employee}</td>
                  <td className="py-3 px-4">{activity.action}</td>
                  <td className="py-3 px-4">{activity.time}</td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      activity.status === 'present' ? 'bg-green-100 text-green-700' :
                      activity.status === 'leave' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {activity.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <h3 className="font-semibold mb-2">Register New Employee</h3>
          <p className="text-blue-100 text-sm mb-4">Add a new employee to the system</p>
          <button className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors">
            Add Employee
          </button>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
          <h3 className="font-semibold mb-2">Mark Attendance</h3>
          <p className="text-green-100 text-sm mb-4">Record employee attendance</p>
          <button className="bg-white text-green-600 px-4 py-2 rounded-lg font-medium hover:bg-green-50 transition-colors">
            Mark Attendance
          </button>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <h3 className="font-semibold mb-2">Face Registration</h3>
          <p className="text-purple-100 text-sm mb-4">Register face for biometric attendance</p>
          <button className="bg-white text-purple-600 px-4 py-2 rounded-lg font-medium hover:bg-purple-50 transition-colors">
            Register Face
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
