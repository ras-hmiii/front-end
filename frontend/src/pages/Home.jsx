import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import apiClient from '../lib/api'
import { clearTokens } from '../lib/auth'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Label } from '../components/ui/Label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import { LogOut, Search, ChevronLeft, ChevronRight, User, Mail, Phone, MapPin, Loader2, Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react'

const Home = () => {
  const navigate = useNavigate()
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [hasNext, setHasNext] = useState(false)
  const [hasPrev, setHasPrev] = useState(false)
  const limit = 12

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('create') // 'create' | 'edit'
  const [selectedProfile, setSelectedProfile] = useState(null)
  
  // Delete State
  const [profileToDelete, setProfileToDelete] = useState(null)

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm()

  const fetchProfiles = async (searchQuery = '', pageNum = 1) => {
    setLoading(true)
    setError('')
    try {
      const response = await apiClient.get('/profiles', {
        params: {
          page: pageNum,
          limit,
          search: searchQuery,
        },
      })
      setProfiles(response.data.data)
      setTotalPages(response.data.total_pages)
      setHasNext(response.data.has_next)
      setHasPrev(response.data.has_prev)
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to fetch profiles')
      if (err.response?.status === 401) {
        handleLogout()
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfiles(search, page)
  }, [page])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    fetchProfiles(search, 1)
  }

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken')
      if (refreshToken) {
        await apiClient.post('/auth/logout', { token: refreshToken })
      }
    } catch (err) {
      console.error('Logout API failed:', err)
    } finally {
      clearTokens()
      navigate('/login')
    }
  }

  // CRUD Operations
  const openCreateModal = () => {
    setModalMode('create')
    setSelectedProfile(null)
    reset({ name: '', email: '', phone: '', address: '', bio: '' })
    setIsModalOpen(true)
  }

  const openEditModal = (profile) => {
    setModalMode('edit')
    setSelectedProfile(profile)
    reset({
      name: profile.name,
      email: profile.email,
      phone: profile.phone || '',
      address: profile.address || '',
      bio: profile.bio || ''
    })
    setIsModalOpen(true)
  }

  const onSubmit = async (data) => {
    setActionLoading(true)
    try {
      if (modalMode === 'create') {
        await apiClient.post('/profiles', data)
      } else {
        await apiClient.put(`/profiles/${selectedProfile.id}`, data)
      }
      setIsModalOpen(false)
      fetchProfiles(search, page)
    } catch (err) {
      alert(err.response?.data?.msg || 'Operation failed')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!profileToDelete) return
    setActionLoading(true)
    try {
      await apiClient.delete(`/profiles/${profileToDelete.id}`)
      setProfileToDelete(null)
      fetchProfiles(search, page)
    } catch (err) {
      alert(err.response?.data?.msg || 'Delete failed')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header - Dark Navy */}
      <header className="sticky top-0 z-30 w-full bg-[#002732] text-white border-b border-white/10 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#00ff84] flex items-center justify-center text-[#002732] shadow-lg shadow-[#00ff84]/20 animate-pulse-slow">
                <User size={24} />
              </div>
              <h1 className="text-xl font-black tracking-tight hidden sm:block uppercase">Directory.</h1>
            </div>
            
            <div className="flex items-center gap-3 sm:gap-4">
              <Button onClick={openCreateModal} className="flex items-center gap-2 shadow-lg shadow-[#00ff84]/30">
                <Plus size={18} />
                <span className="hidden sm:inline">Add Profile</span>
              </Button>
              <div className="h-6 w-px bg-white/10 mx-2 hidden sm:block" />
              <button onClick={handleLogout} className="flex items-center gap-2 text-white/70 hover:text-[#00ff84] transition-colors font-bold text-sm">
                <LogOut size={16} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 animate-fade-in relative z-10">
        {/* Dashboard Header */}
        <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <h2 className="text-5xl font-black text-[#002732] tracking-tight">Profiles.</h2>
            <div className="w-24 h-1.5 bg-[#00ff84] mt-4 rounded-full"></div>
          </div>
        </div>

        {/* Search Bar */}
        <Card className="mb-12 border-none shadow-2xl shadow-slate-200/60 overflow-hidden">
          <CardContent className="p-0">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row">
              <div className="flex-1 relative group bg-white">
                <Search className="absolute left-6 top-5 text-slate-300 group-focus-within:text-[#00ff84] transition-colors" size={24} />
                <Input
                  type="text"
                  placeholder="Search by name, email, or phone..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-16 h-16 border-none focus:ring-0 text-lg placeholder:text-slate-300"
                />
              </div>
              <Button type="submit" className="h-16 px-12 min-w-[200px] rounded-none shadow-none" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" size={24} /> : 'SEARCH'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {error && (
          <div className="mb-8 p-5 rounded-2xl bg-red-50 border border-red-100 text-red-600 font-bold flex items-center gap-3">
             <AlertCircle size={20} />
             {error}
          </div>
        )}

        {loading && profiles.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 rounded-3xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : profiles.length === 0 ? (
          <Card glass className="border-dashed border-2 border-slate-200 bg-transparent shadow-none">
            <CardContent className="p-24 text-center">
              <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-6 text-slate-300">
                <Search size={40} />
              </div>
              <h3 className="text-2xl font-black text-[#002732]">No results found.</h3>
              <p className="text-slate-400 mt-2 font-medium">Refine your search parameters and try again.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Profiles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              {profiles.map((profile, index) => (
                <Card key={profile.id} className="group hover:shadow-2xl hover:shadow-[#00ff84]/10 transition-all duration-500 border-none shadow-xl shadow-slate-200/40 relative" style={{ animationDelay: `${index * 50}ms` }}>
                  {/* Action Overlay */}
                  <div className="absolute top-6 right-6 flex gap-2 opacity-0 lg:group-hover:opacity-100 transition-all duration-300 transform translate-y-2 lg:group-hover:translate-y-0 z-20">
                    <button 
                      onClick={(e) => { e.stopPropagation(); openEditModal(profile); }}
                      className="w-10 h-10 rounded-xl bg-[#002732] shadow-lg flex items-center justify-center text-white hover:bg-[#00ff84] hover:text-[#002732] transition-colors"
                      title="Edit Profile"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setProfileToDelete(profile); }}
                      className="w-10 h-10 rounded-xl bg-white shadow-lg flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                      title="Delete Profile"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-2xl bg-[#00ff84]/10 text-[#00ff84] flex items-center justify-center font-black text-2xl group-hover:bg-[#00ff84] group-hover:text-[#002732] transition-all duration-500">
                        {profile.name.charAt(0)}
                      </div>
                      <CardTitle className="text-xl font-black text-[#002732] lg:group-hover:text-[#00ff84] transition-colors duration-500">{profile.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-2">
                    <div className="space-y-3.5">
                      <div className="flex items-center gap-4 text-slate-500 hover:text-[#002732] transition-colors">
                        <Mail size={18} className="text-[#00ff84]" />
                        <span className="text-sm font-bold truncate">{profile.email}</span>
                      </div>
                      {profile.phone && (
                        <div className="flex items-center gap-4 text-slate-500">
                          <Phone size={18} className="text-[#00ff84]" />
                          <span className="text-sm font-bold">{profile.phone}</span>
                        </div>
                      )}
                      {profile.address && (
                        <div className="flex items-start gap-4 text-slate-500">
                          <MapPin size={18} className="text-[#00ff84] mt-0.5 shrink-0" />
                          <span className="text-sm font-bold line-clamp-2 leading-relaxed">{profile.address}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-8 p-10 rounded-[2rem] bg-[#002732] text-white shadow-2xl">
              <p className="text-base font-bold text-white/60">
                View page <span className="text-[#00ff84] font-black underline decoration-2 underline-offset-8 decoration-[#00ff84]">{page}</span> of {totalPages}
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={!hasPrev || loading}
                  className="h-14 px-8 rounded-xl border-2 border-white/10 flex items-center gap-3 font-black text-sm disabled:opacity-20 hover:border-[#00ff84] hover:text-[#00ff84] transition-all active:scale-95"
                >
                  <ChevronLeft size={20} />
                  PREVIOUS
                </button>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={!hasNext || loading}
                  className="h-14 px-8 rounded-xl bg-[#00ff84] text-[#002732] flex items-center gap-3 font-black text-sm disabled:opacity-20 hover:bg-[#00e58b] transition-all active:scale-95"
                >
                  NEXT
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Profile Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#002732]/60 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-2xl animate-slide-in">
            <Card className="border-none shadow-2xl overflow-hidden rounded-[2.5rem]">
              <CardHeader className="bg-[#002732] border-b border-white/10 flex flex-row items-center justify-between py-10 px-10">
                <div className="text-white">
                  <p className="text-[#00ff84] font-black uppercase tracking-[0.2em] text-xs mb-2">Member Details</p>
                  <CardTitle className="text-4xl font-black">{modalMode === 'create' ? 'Add Profile.' : 'Edit Profile.'}</CardTitle>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-white/40 hover:text-[#00ff84] transition-colors p-2">
                  <X size={32} />
                </button>
              </CardHeader>
              <CardContent className="p-12 bg-white">
                <form onSubmit={handleSubmit(onSubmit)} className="gap-8 flex flex-col">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-2.5">
                      <Label className="uppercase tracking-widest text-[#002732]/40" htmlFor="name">Full Access Name</Label>
                      <Input
                        id="name"
                        {...register('name', { required: 'Name is required' })}
                        placeholder="e.g. Rachel Zane"
                        className="h-14 rounded-xl border-slate-100 bg-slate-50 focus:bg-white text-lg font-bold"
                      />
                      {errors.name && <p className="text-red-500 text-xs font-black">{errors.name.message}</p>}
                    </div>
                    <div className="space-y-2.5">
                      <Label className="uppercase tracking-widest text-[#002732]/40" htmlFor="email">Secure Email</Label>
                      <Input
                        id="email"
                        type="email"
                        {...register('email', { 
                          required: 'Email is required',
                          pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
                        })}
                        placeholder="name@domain.com"
                        className="h-14 rounded-xl border-slate-100 bg-slate-50 focus:bg-white text-lg font-bold"
                      />
                      {errors.email && <p className="text-red-500 text-xs font-black">{errors.email.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-2.5">
                      <Label className="uppercase tracking-widest text-[#002732]/40" htmlFor="phone">Contact Line</Label>
                      <Input
                        id="phone"
                        {...register('phone')}
                        placeholder="+1 (000) 000-0000"
                        className="h-14 rounded-xl border-slate-100 bg-slate-50 focus:bg-white text-lg font-bold"
                      />
                    </div>
                    <div className="space-y-2.5">
                      <Label className="uppercase tracking-widest text-[#002732]/40" htmlFor="address">Registry Address</Label>
                      <Input
                        id="address"
                        {...register('address')}
                        placeholder="City, Regions"
                        className="h-14 rounded-xl border-slate-100 bg-slate-50 focus:bg-white text-lg font-bold"
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <Label className="uppercase tracking-widest text-[#002732]/40" htmlFor="bio">Professional Statement</Label>
                    <textarea
                      id="bio"
                      {...register('bio')}
                      className="flex min-h-[120px] w-full rounded-xl border-slate-100 bg-slate-50 focus:bg-white px-6 py-4 text-lg font-bold transition-all duration-200 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00ff84]/20 focus:border-[#00ff84]"
                      placeholder="Write a brief overview..."
                    />
                  </div>

                  <div className="flex gap-4 pt-6">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 h-16 rounded-xl font-black text-slate-400 hover:text-[#002732] uppercase tracking-widest text-sm transition-colors">
                      Discard
                    </button>
                    <Button type="submit" className="flex-1 h-16 shadow-xl shadow-[#00ff84]/30 text-lg" disabled={actionLoading}>
                      {actionLoading ? <Loader2 className="animate-spin" size={24} /> : (modalMode === 'create' ? 'CREATE ENTRY' : 'UPDATE DETAILS')}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {profileToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#002732]/70 backdrop-blur-sm animate-fade-in">
          <Card className="w-full max-w-md border-none shadow-2xl animate-show-up rounded-[2rem] overflow-hidden">
            <CardHeader className="text-center pt-12 pb-6 px-10">
              <div className="w-20 h-20 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-6 shadow-sm shadow-red-100">
                <Trash2 size={36} />
              </div>
              <CardTitle className="text-2xl font-black text-[#002732]">Proceed to Delete?</CardTitle>
              <CardDescription className="text-slate-500 font-bold mt-3 leading-relaxed">
                This will permanently remove <span className="text-[#002732]">{profileToDelete.name}</span> from the central database.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-10 pt-4 flex gap-4">
              <button onClick={() => setProfileToDelete(null)} className="flex-1 h-14 rounded-xl font-bold text-slate-400 hover:text-[#002732] transition-colors">
                ABORT
              </button>
              <button 
                onClick={handleDelete} 
                disabled={actionLoading}
                className="flex-1 h-14 rounded-xl bg-red-600 text-white font-black hover:bg-red-700 transition-all active:scale-95 shadow-lg shadow-red-200"
              >
                {actionLoading ? <Loader2 className="animate-spin mx-auto" size={24} /> : 'DELETE'}
              </button>
            </CardContent>
          </Card>
        </div>
      )}
      
      <footer className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-300 text-xs font-black uppercase tracking-[0.3em]">
        &copy; 2026 Admin Operations &bull; Profile Directory
      </footer>
    </div>
  )
}

export default Home



