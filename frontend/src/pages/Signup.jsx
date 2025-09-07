import { Link, useNavigate } from 'react-router-dom'
import { fakeSignup } from '../utils/auth'

export default function Signup() {
  const navigate = useNavigate ? useNavigate() : null

  const handleSubmit = (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const name = form.get('name')
    const email = form.get('email')
    const password = form.get('password')
    const user = fakeSignup({ name, email, password })
    if (user) {
      // After signup, go to login per your request
      navigate('/login')
    }
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-sky-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white/80 backdrop-blur rounded-2xl shadow-xl ring-1 ring-slate-200 p-6">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-sky-600/10 grid place-items-center">
            <span className="text-sky-700 font-bold">ER</span>
          </div>
          <h1 className="text-2xl font-semibold text-slate-800">Create your account</h1>
          <p className="text-slate-500 text-sm">Join and manage your construction projects</p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="block text-sm font-medium text-slate-700 mb-1">Full Name</span>
            <input
              type="text"
              name="name"
              placeholder="Jane Doe"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
            />
          </label>

          <label className="block">
            <span className="block text-sm font-medium text-slate-700 mb-1">Email</span>
            <input
              type="email"
              name="email"
              placeholder="you@company.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
            />
          </label>

          <label className="block">
            <span className="block text-sm font-medium text-slate-700 mb-1">Password</span>
            <input
              type="password"
              name="password"
              placeholder="Create a strong password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
            />
          </label>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white text-sm font-medium rounded-lg py-2.5 shadow-sm"
          >
            Create Account
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <span className="text-slate-600">Already have an account? </span>
          <Link to="/login" className="text-sky-700 hover:underline">Sign in</Link>
        </div>
      </div>
    </div>
  )
}


