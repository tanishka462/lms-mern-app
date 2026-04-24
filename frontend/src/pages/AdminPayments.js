import { useEffect, useState } from 'react';
import API from '../utils/axios';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    API.get('/payments/all').then(r => setPayments(r.data)).catch(console.error);
  }, []);

  const total = payments.filter(p => p.payment_status === 'completed').reduce((sum, p) => sum + parseFloat(p.amount), 0);

  return (
    <div style={styles.page}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
        <h2>Payment Management</h2>
        <div style={styles.totalCard}>Total Revenue: <strong style={{color:'#27ae60'}}>Rs.{total.toFixed(2)}</strong></div>
      </div>
      <table style={styles.table}>
        <thead>
          <tr style={styles.thead}>
            <th style={styles.th}>ID</th><th style={styles.th}>User</th><th style={styles.th}>Course</th>
            <th style={styles.th}>Amount</th><th style={styles.th}>Status</th><th style={styles.th}>Method</th><th style={styles.th}>Date</th>
          </tr>
        </thead>
        <tbody>
          {payments.map(p => (
            <tr key={p.id} style={styles.row}>
              <td style={styles.td}>#{p.id}</td>
              <td style={styles.td}>{p.user_name}</td>
              <td style={styles.td}>{p.course_title}</td>
              <td style={styles.td}>Rs.{p.amount}</td>
              <td style={styles.td}>
                <span style={{...styles.status, background:
                  p.payment_status==='completed'?'#27ae60':
                  p.payment_status==='pending'?'#f39c12':'#e94560'}}>
                  {p.payment_status}
                </span>
              </td>
              <td style={styles.td}>{p.payment_method}</td>
              <td style={styles.td}>{new Date(p.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  page: { padding:'24px', maxWidth:'1200px', margin:'0 auto' },
  totalCard: { background:'#fff', padding:'12px 24px', borderRadius:'8px', boxShadow:'0 2px 8px rgba(0,0,0,0.08)', fontSize:'15px' },
  table: { width:'100%', borderCollapse:'collapse', background:'#fff', borderRadius:'8px', overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' },
  thead: { background:'#1a1a2e', color:'#fff' },
  th: { padding:'12px 16px', textAlign:'left', color:'#fff' },
  row: { borderBottom:'1px solid #eee' },
  td: { padding:'12px 16px' },
  status: { padding:'3px 10px', borderRadius:'12px', color:'#fff', fontSize:'11px', fontWeight:'bold' }
};
