import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out!');
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <Link to="/courses" style={styles.brand}>LMS</Link>
      <div style={styles.links}>
        <Link to="/courses" style={styles.link}>Courses</Link>
        {user ? (
          <>
            <Link to="/my-courses" style={styles.link}>My Courses</Link>
            <Link to="/dashboard" style={styles.link}>Dashboard</Link>
            {user.role === 'admin' && (
              <>
                <Link to="/admin/users" style={styles.link}>Users</Link>
                <Link to="/admin/coupons" style={styles.link}>Coupons</Link>
                <Link to="/admin/payments" style={styles.link}>Payments</Link>
              </>
            )}
            <span style={styles.userName}>Hi, {user.name}</span>
            <button onClick={handleLogout} style={styles.btn}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register" style={styles.link}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: { display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 24px', background:'#1a1a2e', color:'#fff' },
  brand: { color:'#e94560', fontSize:'22px', fontWeight:'bold', textDecoration:'none' },
  links: { display:'flex', alignItems:'center', gap:'16px' },
  link: { color:'#ccc', textDecoration:'none', fontSize:'14px' },
  userName: { color:'#e94560', fontSize:'14px' },
  btn: { background:'#e94560', color:'#fff', border:'none', padding:'6px 14px', borderRadius:'4px', cursor:'pointer' }
};
