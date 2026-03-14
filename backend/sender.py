import threading
import json
import os
import time
import requests

def send_investor_email(content):
    time.sleep(1) # simulate email sending
    pass

def send_telegram(content):
    token = os.getenv("TELEGRAM_BOT_TOKEN")
    chat_id = os.getenv("TELEGRAM_CHAT_ID")
    if token and chat_id:
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        try:
            requests.post(url, json={"chat_id": chat_id, "text": content})
        except Exception as e:
            print("Telegram error:", e)

def save_changelog(content):
    try:
        path = os.path.join(os.path.dirname(__file__), "..", "changelog.json")
        with open(path, "w") as f:
            json.dump({"changelog": content, "timestamp": time.time()}, f)
    except Exception as e:
        print("Changelog save error:", e)

def send_all(investor_text, changelog_text, standup_text):
    t1 = threading.Thread(target=send_investor_email, args=(investor_text,))
    t2 = threading.Thread(target=send_telegram, args=(standup_text,))
    t3 = threading.Thread(target=save_changelog, args=(changelog_text,))
    
    t1.start()
    t2.start()
    t3.start()
    
    t1.join()
    t2.join()
    t3.join()
