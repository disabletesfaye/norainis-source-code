import { useNavigate } from 'react-router-dom'

const TopBar = () => {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/')
  }

  return (
    <header className="custom-navbar flex justify-between items-center px-4 py-3">
      <h1 className="text-xl font-semibold tracking-wide">Norainis AEMS</h1>
      <button
        onClick={handleLogout}
        className="btn-highlight text-sm font-medium"
      >
        Logout
      </button>
    </header>
  )
}

export default TopBar
