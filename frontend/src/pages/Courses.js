import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/axios';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/courses').then(res => setCourses(res.data)).catch(console.error);
  }, []);

  const filtered = courses.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.page}>
      <h2 style={styles.heading}>All Courses</h2>
      <input style={styles.search} placeholder="Search courses..."
        value={search} onChange={e => setSearch(e.target.value)} />
      <div style={styles.grid}>
        {filtered.map(course => (
          <div key={course.id} style={styles.card} onClick={() => navigate(`/courses/${course.id}`)}>
            {course.thumbnail && (
              <img src={`http://localhost:5000/uploads/${course.thumbnail}`}
                alt={course.title} style={styles.img} />
            )}
            <div style={styles.body}>
              <h3 style={styles.title}>{course.title}</h3>
              <p style={styles.meta}>By {course.instructor_name} • {course.level}</p>
              <p style={styles.desc}>{course.description?.slice(0, 80)}...</p>
              <div style={styles.footer}>
                <span style={styles.price}>Rs.{course.price}</span>
                <span style={styles.cat}>{course.category}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  page: { padding:'24px', maxWidth:'1200px', margin:'0 auto' },
  heading: { fontSize:'28px', marginBottom:'16px', color:'#1a1a2e' },
  search: { width:'100%', padding:'10px 16px', marginBottom:'24px', border:'1px solid #ddd', borderRadius:'8px', fontSize:'15px', boxSizing:'border-box' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'20px' },
  card: { background:'#fff', borderRadius:'10px', overflow:'hidden', boxShadow:'0 2px 12px rgba(0,0,0,0.08)', cursor:'pointer' },
  img: { width:'100%', height:'160px', objectFit:'cover' },
  body: { padding:'16px' },
  title: { fontSize:'16px', fontWeight:'bold', color:'#1a1a2e', marginBottom:'6px' },
  meta: { fontSize:'12px', color:'#888', marginBottom:'8px' },
  desc: { fontSize:'13px', color:'#555', marginBottom:'12px' },
  footer: { display:'flex', justifyContent:'space-between', alignItems:'center' },
  price: { fontWeight:'bold', color:'#e94560', fontSize:'16px' },
  cat: { background:'#f0f0f0', padding:'3px 10px', borderRadius:'20px', fontSize:'11px', color:'#555' }
};
