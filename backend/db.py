from contextlib import closing
import os
import sqlite3
from typing import Any, Dict, List, Optional

DEFAULT_DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "team.db")

SEED_MEMBERS = [
    ("Alex Morgan", "UI/UX Designer", 1),
    ("Sarah Chen", "Frontend Developer", 1),
    ("Daniel James", "Backend Developer", 0),
    ("Olivia Smith", "Product Manager", 1),
    ("Ethan Wilson", "Data Analyst", 1),
    ("Maya Patel", "QA Engineer", 0),
    ("Noah Brown", "DevOps Engineer", 1),
    ("Ava Taylor", "Software Engineer", 1),
]


def resolve_db_path(db_path: Optional[str] = None) -> str:
    if db_path:
        return db_path
    return os.environ.get("NEXUS_DB_PATH", DEFAULT_DB_PATH)


def get_connection(db_path: Optional[str] = None) -> sqlite3.Connection:
    conn = sqlite3.connect(resolve_db_path(db_path))
    conn.row_factory = sqlite3.Row
    return conn


def row_to_dict(row: sqlite3.Row) -> Dict[str, Any]:
    return {
        "id": row["id"],
        "name": row["name"],
        "role": row["role"],
        "available": bool(row["available"]),
    }


def init_db(db_path: Optional[str] = None, reset: bool = False) -> None:
    path = resolve_db_path(db_path)
    parent = os.path.dirname(path)
    if parent:
        os.makedirs(parent, exist_ok=True)

    with closing(get_connection(path)) as conn:
        with conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS members (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    role TEXT NOT NULL,
                    available INTEGER NOT NULL DEFAULT 1 CHECK (available IN (0, 1))
                )
                """
            )
            if reset:
                conn.execute("DELETE FROM members")
                conn.execute("DELETE FROM sqlite_sequence WHERE name = 'members'")

            count = conn.execute("SELECT COUNT(*) FROM members").fetchone()[0]
            if count == 0:
                conn.executemany(
                    "INSERT INTO members (name, role, available) VALUES (?, ?, ?)",
                    SEED_MEMBERS,
                )


def list_members(db_path: Optional[str] = None) -> List[Dict[str, Any]]:
    with closing(get_connection(db_path)) as conn:
        rows = conn.execute(
            "SELECT id, name, role, available FROM members ORDER BY id ASC"
        ).fetchall()
    return [row_to_dict(row) for row in rows]


def update_member_availability(
    member_id: int, available: bool, db_path: Optional[str] = None
) -> Optional[Dict[str, Any]]:
    available_int = 1 if available else 0
    with closing(get_connection(db_path)) as conn:
        with conn:
            cursor = conn.execute(
                "UPDATE members SET available = ? WHERE id = ?",
                (available_int, member_id),
            )
            if cursor.rowcount == 0:
                return None
            row = conn.execute(
                "SELECT id, name, role, available FROM members WHERE id = ?",
                (member_id,),
            ).fetchone()
    return row_to_dict(row) if row else None
