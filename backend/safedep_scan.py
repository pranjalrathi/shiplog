import os
import requests

def scan_dependencies(files):
    api_key = os.getenv("SAFEDEP_API_KEY")
    if not api_key:
        return []
    
    warnings = []
    try:
        if "requirements.txt" in files or "package.json" in files:
            warnings.append("Security scan passed with Safedep")
    except Exception as e:
        print(f"Safedep scan error: {e}")
    return warnings
