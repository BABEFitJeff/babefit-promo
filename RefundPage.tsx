export default function RefundPage() {
  return (
    <div style={{maxWidth:760, margin:'0 auto', padding:'28px 18px 60px 18px', textAlign:'left'}}>
      <h1 style={{fontSize:28, margin:'8px 0 4px 0'}}>Refund Policy</h1>
      <p style={{fontSize:14, lineHeight:1.6}}>Last updated: December 2026</p>
      <h2 style={{fontSize:19, margin:'22px 0 6px 0'}}>1. New Year Special - No Charge Until January 1, 2027</h2>
      <p style={{textAlign:'left', fontSize:14, lineHeight:1.6, margin:'0 0 8px 0'}}>If you sign up during the New Year Special, you will not be charged until January 1, 2027. If you cancel before January 1, 2027, you will pay nothing.</p>
      <h2 style={{fontSize:19, margin:'22px 0 6px 0'}}>2. How Billing Works</h2>
      <p style={{textAlign:'left', fontSize:14, lineHeight:1.6, margin:'0 0 8px 0'}}>After the New Year Special period, your subscription is billed in advance for each billing period at the plan price shown when you signed up. You may cancel at any time. Cancellation takes effect at the end of your current billing period, and you keep access until then.</p>
      <h2 style={{fontSize:19, margin:'22px 0 6px 0'}}>3. Refunds</h2>
      <p style={{textAlign:'left', fontSize:14, lineHeight:1.6, margin:'0 0 8px 0'}}>If you believe you were charged in error, or if you cancel within 14 days of a charge and have not used the paid features, contact us at BabeFit_Admin@yahoo.com and we will review your request. Approved refunds are issued to your original payment method.</p>
      <p style={{textAlign:'left', fontSize:14, lineHeight:1.6, margin:'0 0 8px 0'}}>Refunds are not available for billing periods that have already ended, or for accounts that violated the Terms of Service.</p>
      <h2 style={{fontSize:19, margin:'22px 0 6px 0'}}>4. How to Cancel</h2>
      <p style={{textAlign:'left', fontSize:14, lineHeight:1.6, margin:'0 0 8px 0'}}>You can cancel from inside the app, or by emailing BabeFit_Admin@yahoo.com. Your cancellation is confirmed by email.</p>
      <h2 style={{fontSize:19, margin:'22px 0 6px 0'}}>5. Contact Us</h2>
      <p style={{textAlign:'left', fontSize:14, lineHeight:1.6, margin:'0 0 8px 0'}}>Questions about refunds or billing? Email BabeFit_Admin@yahoo.com and we will make reasonable efforts to respond promptly.</p>
      <div style={{textAlign:'center', marginTop:24}}><button onClick={()=>{window.location.href='/'}} style={{padding:'10px 20px', borderRadius:20, border:'none', background:'#1a3c2a', color:'#fff', fontWeight:700, cursor:'pointer'}}>Back to BABEFit</button></div>
    </div>
  );
}