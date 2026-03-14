import sqlite3
import json
from datetime import datetime
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'shiplog.db')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            repo TEXT NOT NULL,
            commits TEXT NOT NULL,
            files TEXT NOT NULL,
            updates TEXT
        )
    ''')
    conn.commit()
    conn.close()

def save_push(repo, commits, files, updates=None):
    conn = get_db_connection()
    conn.execute(
        'INSERT INTO events (timestamp, repo, commits, files, updates) VALUES (?, ?, ?, ?, ?)',
        (datetime.now().isoformat(), repo, json.dumps(commits), json.dumps(files), json.dumps(updates) if updates else None)
    )
    conn.commit()
    conn.close()

def get_history(limit=10):
    conn = get_db_connection()
    events = conn.execute('SELECT * FROM events ORDER BY id DESC LIMIT ?', (limit,)).fetchall()
    conn.close()
    return [
        {
            "id": row["id"],
            "timestamp": row["timestamp"],
            "repo": row["repo"],
            "commits": json.loads(row["commits"]),
            "files": json.loads(row["files"]),
            "updates": json.loads(row["updates"]) if row["updates"] else None
        }
        for row in events
    ]
