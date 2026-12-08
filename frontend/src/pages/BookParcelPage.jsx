import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

function BookParcelPage() {
  const { token } = useAuth()
  const [hubs, setHubs] = useState([])
  const [originHubId, setOriginHubId] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [serviceType, setServiceType] = useState('standard')
  const [message, setMessage] = useState('')

  useEffect(() => {
    api('/hubs')
      .then((data) => setHubs(data.hubs))
      .catch(() => setMessage('Unable to load hubs'))
  }, [])

  // derived during render, not stored in state
  const weight = Number(weightKg)
  const estimate = weight > 0 ? Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1)) : 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    try {
      const data = await api('/parcels', {
        method: 'POST',
        token,
        body: { originHubId, destinationCity, weightKg: weight, serviceType },
      })
      setMessage(`Parcel booked. Tracking ID: ${data.parcel.trackingId}`)
      setDestinationCity('')
      setWeightKg('')
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>Book a Parcel</h2>
      <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
        <option value="">Select origin hub</option>
        {hubs.filter((h) => h.isOperational).map((h) => (
          <option key={h._id} value={h._id}>{h.name} ({h.city}) - {h.pincode}</option>
        ))}
      </select>
      <input placeholder="Destination city" value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required />
      <input type="number" step="0.1" min="0.1" max="30" placeholder="Weight (kg)" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} required />
      <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
        <option value="standard">Standard</option>
        <option value="express">Express</option>
      </select>
      <p>Estimated charge: ₹{estimate}</p>
      <button type="submit">Book</button>
      {message && <p>{message}</p>}
    </form>
  )
}

export default BookParcelPage
