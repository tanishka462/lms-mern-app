import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(null);
  const [showPayModal, setShowPayModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    name: '', number: '', expiry: '', cvv: ''
  });

  useEffect(() => {
    API.get(`/courses/${id}`).then(res => setCourse(res.data)).catch(console.error);
  }, [id]);

  const handleValidateCoupon = async () => {
    if (!coupon) return toast.error('Please enter a coupon code!');
    try {
      const res = await API.post('/coupons/validate', { code: coupon, amount: course.price });
      setDiscount(res.data);
      toast.success(`Coupon applied! You saved Rs.${res.data.discountAmount}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon code!');
    }
  };

  const handleEnrollClick = () => {
    if (!user) { navigate('/login'); return; }
    setShowPayModal(true);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!cardDetails.name || !cardDetails.number || !cardDetails.expiry || !cardDetails.cvv) {
      toast.error('Please fill all fields!');
      return;
    }
    if (cardDetails.number.replace(/\s/g, '').length < 16) {
      toast.error('Please enter a valid 16-digit card number!');
      return;
    }

    setProcessing(true);
    try {
      const paymentData = await API.post('/payments/create', {
        courseId: id,
        couponCode: coupon || null
      });

      await new Promise(resolve => setTimeout(resolve, 2000));

      await API.post('/payments/confirm', { paymentId: paymentData.data.paymentId });

      setProcessing(false);
      setShowPayModal(false);
      toast.success('Payment Successful! You are now enrolled! 🎉');
      setTimeout(() => navigate('/my-courses'), 1500);
    } catch (err) {
      setProcessing(false);
      toast.error(err.response?.data?.message || 'Payment failed. Please try again!');
    }
  };

  const formatCardNumber = (val) => {
    return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  };

  if (!course) return <div style={{padding:'40px', textAlign:'center'}}>Loading...</div>;

  const finalPrice = discount ? discount.finalAmount : course.price;

  return (
    <div style={styles.page}>
      <div style={styles.hero}>
        {course.thumbnail && (
          <img src={`http://localhost:5000/uploads/${course.thumbnail}`}
            alt={course.title} style={styles.img} />
        )}
        <div style={styles.info}>
          <span style={styles.badge}>{course.category}</span>
          <h1 style={styles.title}>{course.title}</h1>
          <p style={styles.meta}>
            By <strong>{course.instructor_name}</strong> &nbsp;|&nbsp;
            Level: <strong>{course.level}</strong>
          </p>
          <p style={styles.desc}>{course.description}</p>

          {/* Coupon Box */}
          <div style={styles.couponBox}>
            <p style={styles.couponHint}>
              🏷️ Have a coupon? Try: <strong>WELCOME50</strong>, <strong>FLAT200</strong>, <strong>SAVE30</strong>
            </p>
            <div style={styles.couponRow}>
              <input
                style={styles.couponInput}
                placeholder="Enter coupon code"
                value={coupon}
                onChange={e => setCoupon(e.target.value.toUpperCase())}
              />
              <button style={styles.couponBtn} onClick={handleValidateCoupon}>Apply</button>
            </div>
          </div>

          {/* Price */}
          <div style={styles.priceRow}>
            {discount && <span style={styles.oldPrice}>Rs.{course.price}</span>}
            <span style={styles.price}>Rs.{Number(finalPrice).toFixed(2)}</span>
            {discount && (
              <span style={styles.savedBadge}>
                You save Rs.{Number(discount.discountAmount).toFixed(2)}!
              </span>
            )}
          </div>

          <button style={styles.enrollBtn} onClick={handleEnrollClick}>
            🎓 Enroll Now
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={{margin:0, color:'#1a1a2e'}}>💳 Payment Details</h3>
              <button style={styles.closeBtn} onClick={() => setShowPayModal(false)}>✕</button>
            </div>

            <div style={styles.orderSummary}>
              <p style={styles.summaryText}>📚 {course.title}</p>
              <p style={styles.summaryAmount}>
                Total: <strong style={{color:'#e94560'}}>Rs.{Number(finalPrice).toFixed(2)}</strong>
              </p>
            </div>

            <form onSubmit={handlePayment}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Cardholder Name</label>
                <input
                  style={styles.modalInput}
                  placeholder="e.g. John Smith"
                  value={cardDetails.name}
                  onChange={e => setCardDetails({...cardDetails, name: e.target.value})}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Card Number</label>
                <input
                  style={styles.modalInput}
                  placeholder="1234 5678 9012 3456"
                  value={cardDetails.number}
                  onChange={e => setCardDetails({...cardDetails, number: formatCardNumber(e.target.value)})}
                  maxLength={19}
                />
              </div>

              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px'}}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Expiry Date</label>
                  <input
                    style={styles.modalInput}
                    placeholder="MM/YY"
                    value={cardDetails.expiry}
                    onChange={e => setCardDetails({...cardDetails, expiry: e.target.value})}
                    maxLength={5}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>CVV</label>
                  <input
                    style={styles.modalInput}
                    placeholder="123"
                    type="password"
                    value={cardDetails.cvv}
                    onChange={e => setCardDetails({...cardDetails, cvv: e.target.value})}
                    maxLength={3}
                  />
                </div>
              </div>

              <div style={styles.testCard}>
                💡 <strong>For testing, use these details:</strong><br />
                Card Number: <strong>4111 1111 1111 1111</strong><br />
                Expiry: <strong>12/26</strong> &nbsp;|&nbsp; CVV: <strong>123</strong>
              </div>

              <button
                style={{...styles.payBtn, opacity: processing ? 0.7 : 1}}
                type="submit"
                disabled={processing}
              >
                {processing ? '⏳ Processing Payment...' : `💳 Pay Rs.${Number(finalPrice).toFixed(2)}`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { padding:'32px', maxWidth:'1000px', margin:'0 auto' },
  hero: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'32px', alignItems:'start' },
  img: { width:'100%', borderRadius:'12px', objectFit:'cover', maxHeight:'320px' },
  info: {},
  badge: { background:'#e94560', color:'#fff', padding:'4px 12px', borderRadius:'20px', fontSize:'12px', fontWeight:'bold' },
  title: { fontSize:'26px', color:'#1a1a2e', margin:'12px 0 8px' },
  meta: { color:'#888', marginBottom:'14px', fontSize:'14px' },
  desc: { color:'#444', lineHeight:'1.7', marginBottom:'20px' },
  couponBox: { background:'#f9f9f9', padding:'14px', borderRadius:'8px', marginBottom:'16px', border:'1px dashed #ddd' },
  couponHint: { fontSize:'13px', color:'#666', marginBottom:'8px' },
  couponRow: { display:'flex', gap:'8px' },
  couponInput: { flex:1, padding:'8px 12px', border:'1px solid #ddd', borderRadius:'6px', textTransform:'uppercase', fontSize:'13px' },
  couponBtn: { padding:'8px 16px', background:'#1a1a2e', color:'#fff', border:'none', borderRadius:'6px', cursor:'pointer', fontWeight:'bold' },
  priceRow: { marginBottom:'16px', display:'flex', alignItems:'center', gap:'12px', flexWrap:'wrap' },
  oldPrice: { fontSize:'18px', color:'#aaa', textDecoration:'line-through' },
  price: { fontSize:'32px', fontWeight:'bold', color:'#e94560' },
  savedBadge: { background:'#e8f5e9', color:'#27ae60', padding:'4px 10px', borderRadius:'20px', fontSize:'12px', fontWeight:'bold' },
  enrollBtn: { width:'100%', padding:'14px', background:'#e94560', color:'#fff', border:'none', borderRadius:'8px', fontSize:'16px', fontWeight:'bold', cursor:'pointer' },
  overlay: { position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.6)', display:'flex', justifyContent:'center', alignItems:'center', zIndex:1000 },
  modal: { background:'#fff', borderRadius:'16px', padding:'28px', width:'440px', maxWidth:'95vw', boxShadow:'0 20px 60px rgba(0,0,0,0.3)' },
  modalHeader: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' },
  closeBtn: { background:'none', border:'none', fontSize:'18px', cursor:'pointer', color:'#888' },
  orderSummary: { background:'#f8f9fa', padding:'12px 16px', borderRadius:'8px', marginBottom:'20px', display:'flex', justifyContent:'space-between', alignItems:'center' },
  summaryText: { fontSize:'13px', color:'#555', margin:0 },
  summaryAmount: { fontSize:'14px', margin:0 },
  formGroup: { marginBottom:'14px' },
  label: { display:'block', fontSize:'12px', fontWeight:'bold', color:'#555', marginBottom:'5px' },
  modalInput: { width:'100%', padding:'10px 12px', border:'1px solid #ddd', borderRadius:'6px', fontSize:'14px', boxSizing:'border-box' },
  testCard: { background:'#fff8e1', border:'1px solid #ffe082', borderRadius:'8px', padding:'10px 14px', fontSize:'12px', color:'#795548', marginBottom:'16px', lineHeight:'2' },
  payBtn: { width:'100%', padding:'14px', background:'#27ae60', color:'#fff', border:'none', borderRadius:'8px', fontSize:'16px', fontWeight:'bold', cursor:'pointer' }
};