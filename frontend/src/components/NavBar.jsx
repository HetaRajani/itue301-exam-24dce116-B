import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function NavBar() {
  const { token, role, customer, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="nav">
      <strong>SwiftParcel</strong>
      {!token && <Link to="/">Login</Link>}
      {token && role === 'customer' && (
        <>
          <Link to="/book">Book Parcel</Link>
          <Link to="/my-parcels">My Parcels</Link>
        </>
      )}
      {token && role === 'agent' && <Link to="/agent">Agent Panel</Link>}
      {token && (
        <button className="right" onClick={handleLogout}>
          Logout ({customer.name})
        </button>
      )}
    </nav>
  )
}

export default NavBar
