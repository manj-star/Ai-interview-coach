import sqlite3
from contextlib import closing
from pathlib import Path

DB_FILE = Path(__file__).parent / "interviews.db"


def connect():
    return sqlite3.connect(DB_FILE)


def create_table():
    with closing(connect()) as db, db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                role TEXT,
                question TEXT,
                answer TEXT,
                score INTEGER,
                feedback TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)


def save_attempt(role, question, answer, score, feedback):
    with closing(connect()) as db, db:
        db.execute(
            "INSERT INTO attempts (role, question, answer, score, feedback) "
            "VALUES (?, ?, ?, ?, ?)",
            (role, question, answer, score, feedback),
        )


def get_attempts():
    with closing(connect()) as db:
        db.row_factory = sqlite3.Row
        rows = db.execute("SELECT * FROM attempts ORDER BY id DESC")
        return [dict(row) for row in rows]


if __name__ == "__main__":
    create_table()
    print("Database ready")