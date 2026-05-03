import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { login, googleLogin, reset } from '../features/auth/authSlice'
import { useNavigate, Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { GoogleLogin } from '@react-oauth/google'

const GOOGLE_BUTTON_WIDTH = 360

const Login = () => {

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const { email, password } = formData

  const navigate = useNavigate()
  const dispatch = useDispatch()

  const { user, isLoading, isError, isSuccess, message } = useSelector((state) => state.auth)

  useEffect(() => {
    if (isError) {
      toast.error(message);
      dispatch(reset())
    }

    if (isSuccess || user) {
      navigate('/');
      dispatch(reset())
    }


  }, [user, isError, isSuccess, message, navigate, dispatch])



  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value
    }))
  }

  const onSubmit = (e) => {
    e.preventDefault()

    const userData = {

      email,
      password
    }
    dispatch(login(userData))

  }

  const handleGoogleSuccess = (credentialResponse) => {
    if (credentialResponse.credential) {
      dispatch(googleLogin(credentialResponse.credential))
    } else {
      toast.error('Something went wrong. Please try again.')
    }
  }

  if (isLoading) {
    return (
      <div className='flex justify-center items-center h-screen'>
        <div className='animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500'></div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-72px)] flex items-center justify-center py-10 sm:py-14">
      <div className="w-full max-w-md px-4">
        <div className="glass-strong panel p-7 sm:p-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 badge mb-4">
              <span className="font-black tracking-[0.35em]">TRIYA</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Welcome <span className="text-indigo-300">back</span>
            </h1>
            <p className="text-slate-300/90 mt-3 text-sm sm:text-base">
              Sign in to continue your interview practice.
            </p>
          </div>

          <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={email}
                className="field"
                placeholder="you@example.com"
                onChange={onChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={password}
                className="field"
                placeholder="Enter your password"
                onChange={onChange}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="btn-primary w-full mt-2">
              Login to account
            </button>
          </form>

          <div className="my-7 flex items-center">
            <div className="flex-grow border-t border-white/10" />
            <span className="mx-4 text-slate-400 text-[10px] font-black tracking-widest uppercase">
              Social login
            </span>
            <div className="flex-grow border-t border-white/10" />
          </div>

          <div className="w-full flex items-center justify-center">
            <div className="w-full max-w-[360px] flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => toast.error('Google login failed')}
                theme="outline"
                size="large"
                width={GOOGLE_BUTTON_WIDTH}
                text="continue_with"
                shape="rectangular"
                logo_alignment="left"
              />
            </div>
          </div>

          <p className="mt-7 text-center text-sm text-slate-300/80">
            New here?{' '}
            <Link to="/register" className="text-indigo-300 font-bold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>


  )
}

export default Login
