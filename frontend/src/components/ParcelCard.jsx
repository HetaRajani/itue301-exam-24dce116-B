const COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#7c3aed',
  delivered: '#16a34a',
  cancelled: '#6b7280',
}

function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, originHub, onCancel }) {
  return (
    <div className="card">
      <h3>{trackingId}</h3>
      <span className="pill" style={{ background: COLORS[status] }}>{status}</span>
      {serviceType === 'express' && <span className="pill express">EXPRESS</span>}
      {originHub && <p>Origin hub: {originHub.name}, {originHub.city} ({originHub.pincode})</p>}
      <p>Destination: {destinationCity}</p>
      <p>Weight: {weightKg} kg</p>
      <p>Service: {serviceType}</p>
      <p>Charge: ₹{charge}</p>
      {status === 'booked' && <button onClick={() => onCancel(trackingId)}>Cancel</button>}
    </div>
  )
}

export default ParcelCard
