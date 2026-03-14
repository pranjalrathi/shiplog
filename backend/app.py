from dotenv import load_dotenv
load_dotenv()

import os
import hmac
import hashlib
import json
import queue
import threading
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from dotenv import load_dotenv

import database
import agent
import sender
import safedep_scan
import razorpay_context
import crustdata



app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

database.init_db()

event_queue = queue.Queue()

def log_event(message, status="processing"):
    event_queue.put({"message": message, "status": status})

def process_push(repo, commits, files):
    log_event("Received push event for " + repo)
    
    # 1. Safedep scan
    log_event("Scanning dependencies with Safedep...")
    warnings = safedep_scan.scan_dependencies(files)
    if warnings:
        log_event(f"Safedep warnings found: {len(warnings)}")
        
    # 2. Razorpay context
    log_event("Fetching revenue context from Razorpay...")
    revenue = razorpay_context.get_revenue_context()
    
    # 3. Crustdata investor email
    log_event("Locating investor contact via Crustdata...")
    investor_email = crustdata.find_investor_email()
    
    # 4. Generate updates
    log_event("Generating AI updates with Gemini...")
    updates = agent.generate_updates(commits, repo, revenue)
    
    if updates.get("status") == "success":
        # 5. Send updates
        log_event("Dispatching updates via Gmail, Telegram, and filesystem...")
        sender.send_all(updates["investor"], updates["changelog"], updates["standup"])
        
        database.save_push(repo, commits, files, updates)
        log_event("All stakeholders updated successfully!", "done")
        
        # Send the final updates payload through SSE too
        event_queue.put({"message": "Updates Ready", "status": "done", "updates": updates})
    else:
        log_event(f"Failed to generate updates: {updates.get('status')}", "error")

@app.route('/api/webhook/github', methods=['POST'])
def github_webhook():
    secret = os.getenv("GITHUB_WEBHOOK_SECRET")
    if secret:
        signature = request.headers.get('X-Hub-Signature-256')
        if not signature:
            return jsonify({"error": "Missing signature"}), 403
            
        mac = hmac.new(secret.encode(), msg=request.data, digestmod=hashlib.sha256)
        if not hmac.compare_digest('sha256=' + mac.hexdigest(), signature):
            return jsonify({"error": "Invalid signature"}), 403
            
    data = request.json
    if "commits" in data:
        repo = data.get("repository", {}).get("name", "unknown")
        commits = [c.get("message") for c in data.get("commits", [])]
        
        files = []
        for c in data.get("commits", []):
            files.extend(c.get("added", []))
            files.extend(c.get("modified", []))
            files.extend(c.get("removed", []))
        files = list(set(files))
        
        threading.Thread(target=process_push, args=(repo, commits, files)).start()
        
    return jsonify({"status": "received"}), 200

@app.route('/demo', methods=['POST'])
def run_demo():
    repo = "startup-app"
    commits = ["Add payment retry logic", "Fix dashboard loading bug"]
    files = ["requirements.txt", "payments.py"]
    
    threading.Thread(target=process_push, args=(repo, commits, files)).start()
    return jsonify({"status": "demo started"}), 200

@app.route('/api/history', methods=['GET'])
def get_history():
    history = database.get_history()
    return jsonify(history), 200

@app.route('/api/stream')
def stream():
    def event_stream():
        while True:
            event = event_queue.get()
            yield f"data: {json.dumps(event)}\n\n"
            
    return Response(event_stream(), content_type='text/event-stream')

if __name__ == '__main__':
    app.run(port=5000, debug=True)
