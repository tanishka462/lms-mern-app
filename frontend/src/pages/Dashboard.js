import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  return (
    <div style={styles.page}>
      <h2>Welcome back, {user?.name}!</h2>
      <p style={{color:'#666', marginBottom:'32px'}}>Role: <strong>{user?.role}</strong></p>
      <div style={styles.grid}>
        <Link to="/courses" style={styles.card}>Browse Courses</Link>
        <Link to="/my-courses" style={styles.card}>My Courses</Link>
        {user?.role === 'admin' && <>
          <Link to="/admin/users" style={styles.card}>Manage Users</Link>
          <Link to="/admin/coupons" style={styles.card}>Manage Coupons</Link>
          <Link to="/admin/payments" style={styles.card}>View Payments</Link>
        </>}
      </div>
    </div>
  );
}

const styles = {
  page: { padding:'32px', maxWidth:'900px', margin:'0 auto' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:'20px' },
  card: { background:'#fff', padding:'32px 20px', borderRadius:'10px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)', textAlign:'center', fontSize:'15px', color:'#1a1a2e', textDecoration:'none', fontWeight:'500' }
};
