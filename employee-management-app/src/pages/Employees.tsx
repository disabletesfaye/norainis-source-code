// src/pages/Employees.tsx
import { useEffect, useState } from 'react'
import api from '../api'
import { getRoleFromToken } from '../utils/auth'
import { useNavigate } from 'react-router-dom'
import EditEmployeeDialog from '../components/EditEmployeeDialog'
import toast from 'react-hot-toast'

interface Employee {
  id: number
  name: string
  role: string
}

export default function Employees() {

  const navigate = useNavigate()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [selected, setSelected] = useState<Employee | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [showDialog, setShowDialog] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<null | { id: number; name: string }>(null)


  const perPage = 15

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees', {
        params: { page: currentPage, limit: perPage },
      })
      setEmployees(res.data.employees)
      setTotalPages(Math.ceil(res.data.total / perPage))
    } catch (err) {
      toast.error('Failed to load employees')
    }
  }

  useEffect(() => {
    const role = getRoleFromToken()
    if (!['admin', 'HR'].includes(role || '')) {
      navigate('/dashboard')
      return
    }
    fetchEmployees()
  }, [currentPage])

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <h1 className="page-title">Manage Employees</h1>
        <button
          onClick={() => {
            setSelected(null)
            setShowDialog(true)
          }}
          className="btn-highlight"
        >
          + Add Staff
        </button>
      </div>

      {/* Employee Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow border">
        <table className="min-w-full text-left text-sm">
          <thead className="table-header">
            <tr>
              <th className="px-4 py-3 border-b">#</th>
              <th className="px-4 py-3 border-b">Name</th>
              <th className="px-4 py-3 border-b">Role</th>
              <th className="px-4 py-3 border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp, index) => (
              <tr key={emp.id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3 border-b">{(currentPage - 1) * perPage + index + 1}</td>
                <td className="px-4 py-3 border-b">{emp.name}</td>
                <td className="px-4 py-3 border-b capitalize">{emp.role}</td>
                <td className="px-4 py-3 border-b space-x-2">
                  <button
                    className="btn-outline-primary text-sm"
                    onClick={() => {
                      setSelected(emp)
                      setShowDialog(true)
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget({ id: emp.id, name: emp.name })}
                    className="btn-outline-danger text-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-6 text-gray-500">
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-end flex-wrap gap-2 pt-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-3 py-1 rounded-md text-sm border ${page === currentPage
                  ? 'bg-highlight text-white'
                  : 'hover:bg-gray-100 text-gray-600'
                }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}

      {/* Edit/Add Dialog */}
      {showDialog && (
        <EditEmployeeDialog
          user={selected}
          onClose={() => {
            setShowDialog(false)
            fetchEmployees()
          }}
        />
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm space-y-4">
            <h2 className="text-lg font-semibold text-gray-800">Confirm Deletion</h2>
            <p className="text-gray-600">
              Are you sure you want to delete{' '}
              <span className="font-medium text-red-600">{deleteTarget.name}</span>?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="btn-outline-primary"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await api.delete(`/employees/${deleteTarget.id}`)
                    toast.success('Employee deleted')
                    setDeleteTarget(null)
                    fetchEmployees()
                  } catch (err) {
                    toast.error('Failed to delete employee')
                  }
                }}
                className="btn-danger"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
