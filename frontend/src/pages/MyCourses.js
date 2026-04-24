import { useEffect, useState } from 'react';
import API from '../utils/axios';

export default function MyCourses() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    API.get('/courses/my-courses').then(r => setCourses(r.data)).catch(console.error);
  }, []);

  return (
    <div style={styles.page}>
      <h2 style={styles.heading}>My Enrolled Courses</h2>
      {courses.length === 0 ? (
        <div style={styles.empty}>You haven't enrolled in any courses yet.</div>
      ) : (
        <div style={styles.grid}>
          {courses.map(c => (
            <div key={c.id} style={styles.card}>
              {c.thumbnail && <img src={`http://localhost:5000/uploads/${c.thumbnail}`} alt={c.title} style={styles.img} />}
              <div style={styles.body}>
                <h3 style={styles.title}>{c.title}</h3>
                <p style={styles.meta}>By {c.instructor_name} | {c.level}</p>
                <p style={styles.date}>Enrolled: {new Date(c.enrolled_at).toLocaleDateString()}</p>
                <button style={styles.btn}>Continue Learning</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { padding:'24px', maxWidth:'1100px', margin:'0 auto' },
  heading: { fontSize:'26px', marginBottom:'24px', color:'#1a1a2e' },
  empty: { textAlign:'center', padding:'60px', color:'#888', fontSize:'16px' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'20px' },
  card: { background:'#fff', borderRadius:'10px', overflow:'hidden', boxShadow:'0 2px 12px rgba(0,0,0,0.08)' },
  img: { width:'100%', height:'160px', objectFit:'cover' },
  body: { padding:'16px' },
  title: { fontSize:'16px', fontWeight:'bold', color:'#1a1a2e', marginBottom:'6px' },
  meta: { fontSize:'12px', color:'#888', marginBottom:'6px' },
  date: { fontSize:'12px', color:'#aaa', marginBottom:'12px' },
  btn: { width:'100%', padding:'9px', background:'#1a1a2e', color:'#fff', border:'none', borderRadius:'6px', cursor:'pointer', fontWeight:'bold' }
};
