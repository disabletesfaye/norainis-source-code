import logo from '../assets/logo.png'
import bgImage from '../assets/bg.jpg'

const Home = () => {
  return (
    <div className="min-h-screen bg-soft flex flex-col justify-center items-center text-center px-4"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}>
      <div className="max-w-xl bg-white rounded-2xl shadow-lg p-8 space-y-6">
        {/* Logo */}
        <div className="flex justify-center">
          <img
            src={logo}
            alt="Norainis Logo"
            className="h-20 w-20 object-contain mx-auto"
          />
        </div>

        <h1 className="text-3xl font-bold text-highlight">Welcome to Norainis Advance Employee Management System</h1>
        <p className="text-gray-600 text-lg">
          An efficient system to manage employee attendance, leave, and performance.
        </p>

        <div className="space-x-4">
          <a
            href="/login"
            className="btn-highlight inline-block"
          >
            Login
          </a>

          {/* Optional register link */}
          {/* <a
            href="/register"
            className="btn-outline-highlight inline-block"
          >
            Register
          </a> */}
        </div>
      </div>
    </div>
  )
}

export default Home
