import { useEffect, useState } from 'react';
import API from '../utils/axios';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);

  const fetchUsers = () => API.get('/users').then(r => setUsers(r.data));
  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await API.delete(`/users/${id}`);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div style={styles.page}>
      <h2 style={styles.heading}>User Management</h2>
      <table style={styles.table}>
        <thead>
          <tr style={styles.thead}>
            <th style={styles.th}>ID</th>
            <th style={styles.th}>Name</th>
            <th style={styles.th}>Email</th>
            <th style={styles.th}>Role</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id} style={styles.row}>
              <td style={styles.td}>{u.id}</td>
              <td style={styles.td}>{u.name}</td>
              <td style={styles.td}>{u.email}</td>
              <td style={styles.td}>
                <span style={{...styles.badge, background: u.role==='admin'?'#e94560':u.role==='instructor'?'#f39c12':'#27ae60'}}>
                  {u.role}
                </span>
              </td>
              <td style={styles.td}><span style={{color: u.is_active?'green':'red'}}>{u.is_active?'Active':'Inactive'}</span></td>
              <td style={styles.td}><button style={styles.delBtn} onClick={() => handleDelete(u.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  page: { padding:'24px', maxWidth:'1100px', margin:'0 auto' },
  heading: { marginBottom:'20px', color:'#1a1a2e', fontSize:'24px' },
  table: { width:'100%', borderCollapse:'collapse', background:'#fff', borderRadius:'8px', overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' },
  thead: { background:'#1a1a2e', color:'#fff' },
  th: { padding:'12px 16px', textAlign:'left', color:'#fff' },
  row: { borderBottom:'1px solid #eee' },
  td: { padding:'12px 16px' },
  badge: { padding:'3px 10px', borderRadius:'12px', color:'#fff', fontSize:'11px', fontWeight:'bold' },
  delBtn: { background:'#e94560', color:'#fff', border:'none', padding:'5px 12px', borderRadius:'4px', cursor:'pointer' }
};
