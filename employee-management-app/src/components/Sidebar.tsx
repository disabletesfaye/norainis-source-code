import { Link, useLocation } from 'react-router-dom'
import { getRoleFromToken } from '../utils/auth'
import logo from '../assets/logo.png'
import {
  Home,
  Clock,
  ListChecks,
  FileText,
  Users,
  MapPin,
  BarChart2,
  FileSearch
} from 'lucide-react'

const SidebarLink = ({
  to,
  icon,
  label
}: {
  to: string
  icon: React.ReactNode
  label: string
}) => {
  const location = useLocation()
  const isActive = location.pathname === to
  const activeClass = isActive
    ? 'bg-blue-100 text-blue-700 font-semibold'
    : 'text-gray-700 hover:bg-gray-50'

  return (
    <Link
      to={to}
      className={`flex items-center gap-2 px-4 py-2 rounded ${activeClass}`}
    >
      {icon}
      {label}
    </Link>
  )
}

const SideBar = () => {
  const role = getRoleFromToken()

  return (
    <div className="w-64 bg-white h-screen shadow-md border-r overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-500">
      <div className="p-4 flex items-center space-x-3">
        <img src={logo} alt="Logo" className="h-10 w-10 object-contain" />
        <span className="font-bold text-lg text-primary">Employee Portal</span>
      </div>

      <nav className="custom-navbar flex flex-col px-2 py-4 space-y-1 text-sm">
        <SidebarLink to="/profile" icon={<span>👤</span>} label="Profile" />
        <SidebarLink to="/dashboard" icon={<Home size={16} />} label="Dashboard" />

        {role === 'staff' && (
          <SidebarLink
            to="/clockInPage"
            icon={<Clock size={16} />}
            label="Clock In / Out"
          />
        )}

        {role === 'staff' && (
          <SidebarLink
            to="/attendanceHistory"
            icon={<ListChecks size={16} />}
            label="Attendance History"
          />)}

        <div className="px-4 pt-4 text-xs font-semibold text-gray-500 uppercase">
          Leaves
        </div>

        {role === 'staff' && (
          <>
            <SidebarLink to="/leave" icon={<FileText size={16} />} label="Apply for Leave" />
            <SidebarLink
              to="/leaveHistory"
              icon={<FileText size={16} />}
              label="Leave History"
            />

            <SidebarLink
              to="/myPerformance"
              icon={<BarChart2 size={16} />}
              label="My Performance"
            />
          </>)
        }

        {['admin', 'HR'].includes(role || '') && (
          <SidebarLink
            to="/leaveApproval"
            icon={<FileText size={16} />}
            label="Manage Leave Approval"
          />
        )}

        {['admin', 'HR'].includes(role || '') && (
          <>
            <div className="px-4 pt-4 text-xs font-semibold text-gray-500 uppercase">
              Admin Tools
            </div>
            <SidebarLink
              to="/employees"
              icon={<Users size={16} />}
              label="Manage Employees"
            />
            <SidebarLink
              to="/manageLocations"
              icon={<MapPin size={16} />}
              label="Manage Locations"
            />
            <SidebarLink
              to="/evaluate"
              icon={<BarChart2 size={16} />}
              label="Performance Evaluation"
            />
            <SidebarLink
              to="/performanceList"
              icon={<BarChart2 size={16} />}
              label="Performance List"
            />
            <SidebarLink
              to="/attendanceReport"
              icon={<FileSearch size={16} />}
              label="Attendance Report"
            />
          </>
        )}
      </nav>
    </div>
  )
}

export default SideBar
