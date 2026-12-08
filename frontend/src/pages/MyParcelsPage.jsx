import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import ParcelCard from '../components/ParcelCard'

const STATUSES = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled']

function MyParcelsPage() {
  const { token, logout, customer, role } = useAuth()
  const navigate = useNavigate()
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')

  const handleUnauthorized = () => {
    logout()
    navigate('/')
  }

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api('/parcels/my', { token })
        setParcels(data.parcels)
      } catch (err) {
        if (err.status === 401) handleUnauthorized()
        else setError('Unable to load your parcels. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId)
    try {
      const data = await api(`/parcels/${target._id}/cancel`, { method: 'PATCH', token })
      setParcels((list) => list.map((p) => (p._id === data.parcel._id ? data.parcel : p)))
    } catch (err) {
      if (err.status === 401) handleUnauthorized()
      else alert(err.message)
    }
  }

  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter)

  if (loading) return <p>Loading your parcels…</p>
  if (error) return <p className="error">{error}</p>

  return (
    <div>
      <h2>My Parcels</h2>
      {customer && (
        <section className="card">
          <h3>Customer Details</h3>
          <p>Name: {customer.name}</p>
          <p>Email: {customer.email}</p>
          <p>Phone: {customer.phone || 'Not provided'}</p>
          <p>Role: {role || customer.role}</p>
        </section>
      )}
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      {visible.length === 0 && <p>No parcels found.</p>}
      <div className="grid">
        {visible.map((p) => (
          <ParcelCard
            key={p._id}
            trackingId={p.trackingId}
            destinationCity={p.destinationCity}
            weightKg={p.weightKg}
            serviceType={p.serviceType}
            status={p.status}
            charge={p.charge}
            originHub={p.originHubId}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  )
}

export default MyParcelsPage
