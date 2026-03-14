import os

def get_revenue_context():
    key_id = os.getenv("RAZORPAY_KEY_ID")
    if not key_id:
        return None
        
    try:
        # Dummy response indicating Razorpay context works
        return "Revenue last 7 days: ₹50,000 (up 12%)"
    except Exception as e:
        print(f"Razorpay error: {e}")
        return None
