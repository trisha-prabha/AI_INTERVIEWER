import {useState,useEffect} from 'react'
import {useSelector,useDispatch} from 'react-redux'
import {register,reset} from '../features/auth/authSlice'
import { useNavigate,Link } from 'react-router-dom'
import {toast} from 'react-toastify'



const Register = () => {

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password2: ''
  })

  const {name,email,password,password2} = formData

  const navigate = useNavigate()
  const dispatch = useDispatch()

  const {user,isLoading,isError,isSuccess,message} = useSelector((state) => state.auth)

  useEffect(() => {
    if(isError){
      toast.error(message)
      dispatch(reset())
    }
    if(isSuccess ){
      toast.success('User Registered Successfully')
      navigate('/')
      dispatch(reset())
    }
    if(user && !isSuccess){
      navigate('/')
      
    }
  }, [user,isError,isSuccess,message,navigate,dispatch])


  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value
    }))
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if(password !== password2){
      toast.error('Passwords do not match')
    }else{
      const userData = {
        name,
        email,
        password
      }
      dispatch(register(userData))
    }
  }

  if(isLoading){
    return(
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
              Create your <span className="text-indigo-300">account</span>
            </h1>
            <p className="text-slate-300/90 mt-3 text-sm sm:text-base">
              Practice job interviews with AI and get instant feedback.
            </p>
          </div>

          <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                Full name
              </label>
              <input
                type="text"
                name="name"
                value={name}
                className="field"
                placeholder="Your name"
                onChange={onChange}
                autoComplete="name"
                required
              />
            </div>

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={password}
                  className="field"
                  placeholder="Password"
                  onChange={onChange}
                  autoComplete="new-password"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                  Confirm
                </label>
                <input
                  type="password"
                  name="password2"
                  value={password2}
                  className="field"
                  placeholder="Confirm"
                  onChange={onChange}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full mt-2">
              Create an account
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-300/80">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-300 font-bold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
