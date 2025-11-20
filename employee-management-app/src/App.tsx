import { Routes, Route, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import TopBar from './components/TopBar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import { UnLoggedInRoute } from './components/UnLoggedInRoute';
import { ProtectedRoute } from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import ManageLocationsPage from './pages/ManageLocationPage';
import ClockInPage from './pages/ClockInPage';
import AttendanceHistoryPage from './pages/AttendanceHistoryPage';
import LeaveApplicationPage from './components/LeaveApplicationPage';
import LeaveHistoryPage from './pages/LeaveHistoryPage';
import LeaveApprovalPage from './pages/LeaveApprovalPage';
import PerformanceEvaluationPage from './pages/PerformanceEvaluationPage';
import PerformanceListPage from './pages/PerformanceListPage';
import MyPerformancePage from './pages/MyPerformancePage';
import AttendanceReportPage from './pages/AttendanceReportPage';

const App = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    const publicRoutes = ['/', '/login', '/register'];
    const currentPath = location.pathname;

    if (!token && !publicRoutes.includes(currentPath)) {
      navigate('/');
    }
  }, [token, location.pathname, navigate]);

  return (
    <div className="flex h-screen w-full">
      {token && <Sidebar />}
      <div className="flex-1 flex flex-col">
        {token && <TopBar />}
        <div className="p-4 overflow-y-auto flex-1">
          <Routes>
            <Route path="/" element={<UnLoggedInRoute><Home /></UnLoggedInRoute>} />
            <Route path="/login" element={<UnLoggedInRoute><Login /></UnLoggedInRoute>} />
            <Route path="/register" element={<UnLoggedInRoute><Register /></UnLoggedInRoute>} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/employees" element={
              <ProtectedRoute>
                <Employees />
              </ProtectedRoute>
            } />
            <Route path="/manageLocations" element={
              <ProtectedRoute>
                <ManageLocationsPage />
              </ProtectedRoute>
            } />
            <Route path="/clockInPage" element={
              <ProtectedRoute>
                <ClockInPage />
              </ProtectedRoute>
            } />
            <Route path="/attendanceHistory" element={
              <ProtectedRoute>
                <AttendanceHistoryPage />
              </ProtectedRoute>
            } />
            <Route path="/leave" element={
              <ProtectedRoute>
                <LeaveApplicationPage />
              </ProtectedRoute>
            } />
            <Route path="/leaveHistory" element={
              <ProtectedRoute>
                <LeaveHistoryPage />
              </ProtectedRoute>
            } />
            <Route path="/leaveApproval" element={
              <ProtectedRoute>
                <LeaveApprovalPage />
              </ProtectedRoute>
            } />
            <Route path="/evaluate" element={
              <ProtectedRoute>
                <PerformanceEvaluationPage />
              </ProtectedRoute>
            } />
            <Route path="/performanceList" element={
              <ProtectedRoute>
                <PerformanceListPage />
              </ProtectedRoute>
            } />
            <Route path="/myPerformance" element={
              <ProtectedRoute>
                <MyPerformancePage />
              </ProtectedRoute>
            } />
            <Route path="/attendanceReport" element={
              <ProtectedRoute>
                <AttendanceReportPage />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default App;