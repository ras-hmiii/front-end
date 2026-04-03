import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import apiClient from '../lib/api'
import { storeTokens } from '../lib/auth'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { X } from 'lucide-react'

const Login = () => {
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (data) => {
    setLoading(true)
    setError('')
    try {
      const response = await apiClient.post('/auth/login', {
        email: data.email,
        password: data.password,
      })

      storeTokens(response.data.accessToken, response.data.refreshToken)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.msg || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-white overflow-hidden">
      {/* Left Sidebar - 50% width */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#002732] p-16 flex-col justify-center relative">
        <div className="max-w-[440px] mx-auto animate-fade-in relative z-10">
          <h1 className="text-5xl font-extrabold text-white leading-tight mb-8">
            Manage Your <br /> Dashboard
          </h1>
          <div className="w-24 h-2 bg-[#00ff84] rounded-full mb-10"></div>
          <p className="text-white/80 text-2xl font-medium leading-relaxed">
            Welcome back to the UserDirectory platform. Sign in to access all registration tools.
          </p>
        </div>
        {/* Subtle background decoration */}
        <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden text-white/5 font-bold uppercase text-[20vw] leading-none select-none flex items-center justify-center">
          LOGIN
        </div>
      </div>

      {/* Right Content - 50% width */}
      <div className="flex-1 lg:w-1/2 flex flex-col relative p-8 sm:p-12 md:p-16 lg:p-24 items-center justify-center bg-white">
        {/* Close Button */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-10 right-10 text-slate-400 hover:text-slate-900 transition-colors p-2"
        >
          <X size={28} />
        </button>

        <div className="w-full max-w-[420px] animate-slide-in">
          <div className="mb-12 text-center lg:text-left">
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-3">Sign In</h2>
            <p className="text-slate-500 font-medium">Please enter your credentials to login</p>
            <div className="lg:hidden w-16 h-1.5 bg-[#00ff84] mt-4 rounded-full mx-auto"></div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 mt-10">
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1" htmlFor="email">Work Email</label>
              <Input
                id="email"
                type="email"
                placeholder="name@company.com"
                className="h-14 border-slate-200 focus:border-[#00ff84] focus:ring-[#00ff84]/10 rounded-xl text-lg shadow-sm"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address',
                  },
                })}
              />
              {errors.email && <p className="text-red-500 text-xs font-semibold pl-1">{errors.email.message}</p>}
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1" htmlFor="password">Password</label>
                <a href="#" className="text-xs font-bold text-blue-600 hover:text-blue-800">FORGOT?</a>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="h-14 border-slate-200 focus:border-[#00ff84] focus:ring-[#00ff84]/10 rounded-xl text-lg shadow-sm"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Minimum 6 characters' }
                })}
              />
              {errors.password && <p className="text-red-500 text-xs font-semibold pl-1">{errors.password.message}</p>}
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-bold animate-shake text-center">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-14 bg-[#00ff84] hover:bg-[#00e58b] text-[#002732] font-black text-xl rounded-xl shadow-xl shadow-green-100 hover:shadow-green-200 transition-all active:scale-[0.98]"
              disabled={loading}
            >
              {loading ? 'Processing...' : 'SIGN IN'}
            </Button>
          </form>

          <p className="mt-12 text-center text-slate-500 font-bold">
            New here?{' '}
            <Link to="/register" className="text-blue-600 hover:text-blue-800 underline underline-offset-8 decoration-2">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login



