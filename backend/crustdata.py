import os

def find_investor_email(company_name=None):
    api_key = os.getenv("CRUSTDATA_API_KEY")
    if not api_key:
        return os.getenv("INVESTOR_EMAIL")
        
    try:
        return os.getenv("INVESTOR_EMAIL") or "investor@example.com"
    except Exception as e:
        print(f"Crustdata error: {e}")
        return os.getenv("INVESTOR_EMAIL")
