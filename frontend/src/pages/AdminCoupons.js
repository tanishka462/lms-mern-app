import { useEffect, useState } from 'react';
import API from '../utils/axios';
import toast from 'react-hot-toast';

const defaultForm = { code:'', discount_type:'percentage', discount_value:'', min_amount:0, max_uses:100, expiry_date:'' };

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [show, setShow] = useState(false);

  const fetchCoupons = () => API.get('/coupons').then(r => setCoupons(r.data));
  useEffect(() => { fetchCoupons(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/coupons', form);
      toast.success('Coupon created!');
      setForm(defaultForm);
      setShow(false);
      fetchCoupons();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete coupon?')) return;
    await API.delete(`/coupons/${id}`);
    toast.success('Deleted');
    fetchCoupons();
  };

  return (
    <div style={styles.page}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
        <h2>Coupon Management</h2>
        <button style={styles.addBtn} onClick={() => setShow(!show)}>+ Add Coupon</button>
      </div>
      {show && (
        <form style={styles.form} onSubmit={handleSubmit}>
          <input style={styles.input} placeholder="COUPON CODE" value={form.code} onChange={e => setForm({...form, code: e.target.value})} required />
          <select style={styles.input} value={form.discount_type} onChange={e => setForm({...form, discount_type: e.target.value})}>
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount (Rs.)</option>
          </select>
          <input style={styles.input} type="number" placeholder="Discount Value" value={form.discount_value} onChange={e => setForm({...form, discount_value: e.target.value})} required />
          <input style={styles.input} type="number" placeholder="Min Amount" value={form.min_amount} onChange={e => setForm({...form, min_amount: e.target.value})} />
          <input style={styles.input} type="number" placeholder="Max Uses" value={form.max_uses} onChange={e => setForm({...form, max_uses: e.target.value})} />
          <input style={styles.input} type="date" value={form.expiry_date} onChange={e => setForm({...form, expiry_date: e.target.value})} />
          <button style={styles.addBtn} type="submit">Create Coupon</button>
        </form>
      )}
      <table style={styles.table}>
        <thead>
          <tr style={styles.thead}>
            <th style={styles.th}>Code</th><th style={styles.th}>Type</th><th style={styles.th}>Value</th>
            <th style={styles.th}>Used/Max</th><th style={styles.th}>Expiry</th><th style={styles.th}>Status</th><th style={styles.th}>Action</th>
          </tr>
        </thead>
        <tbody>
          {coupons.map(c => (
            <tr key={c.id} style={styles.row}>
              <td style={styles.td}><strong>{c.code}</strong></td>
              <td style={styles.td}>{c.discount_type}</td>
              <td style={styles.td}>{c.discount_type==='percentage'?`${c.discount_value}%`:`Rs.${c.discount_value}`}</td>
              <td style={styles.td}>{c.used_count}/{c.max_uses}</td>
              <td style={styles.td}>{c.expiry_date ? new Date(c.expiry_date).toLocaleDateString() : 'No expiry'}</td>
              <td style={styles.td} style={{color: c.is_active?'green':'red'}}>{c.is_active?'Active':'Inactive'}</td>
              <td style={styles.td}><button style={styles.delBtn} onClick={() => handleDelete(c.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  page: { padding:'24px', maxWidth:'1100px', margin:'0 auto' },
  addBtn: { background:'#1a1a2e', color:'#fff', border:'none', padding:'8px 18px', borderRadius:'6px', cursor:'pointer', fontWeight:'bold' },
  form: { background:'#fff', padding:'20px', borderRadius:'8px', display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'12px', marginBottom:'24px', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' },
  input: { padding:'9px', border:'1px solid #ddd', borderRadius:'4px', width:'100%', boxSizing:'border-box' },
  table: { width:'100%', borderCollapse:'collapse', background:'#fff', borderRadius:'8px', overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' },
  thead: { background:'#1a1a2e', color:'#fff' },
  th: { padding:'12px 16px', textAlign:'left', color:'#fff' },
  row: { borderBottom:'1px solid #eee' },
  td: { padding:'12px 16px' },
  delBtn: { background:'#e94560', color:'#fff', border:'none', padding:'5px 12px', borderRadius:'4px', cursor:'pointer' }
};
