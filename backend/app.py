from contextlib import closing
import os
from typing import Optional

from flask import Flask, jsonify, request
from flask_cors import CORS

from db import (
    get_connection,
    init_db,
    list_members,
    resolve_db_path,
    update_member_availability,
)


def create_app(db_path: Optional[str] = None) -> Flask:
    app = Flask(__name__)
    CORS(app)

    resolved_db = resolve_db_path(db_path)
    app.config["DB_PATH"] = resolved_db
    init_db(resolved_db)

    @app.get("/health")
    def health():
        try:
            with closing(get_connection(app.config["DB_PATH"])) as conn:
                count = conn.execute("SELECT COUNT(*) FROM members").fetchone()[0]
            return jsonify(
                {
                    "status": "ok",
                    "database": "connected",
                    "members_count": count,
                }
            ), 200
        except Exception as exc:
            return jsonify({"status": "error", "detail": str(exc)}), 500

    @app.get("/members")
    def get_members():
        members = list_members(app.config["DB_PATH"])

        query = request.args.get("q", "").strip().lower()
        status_filter = request.args.get("status", "").strip().lower()

        if query:
            members = [m for m in members if query in m["name"].lower()]

        if status_filter == "available":
            members = [m for m in members if m["available"]]
        elif status_filter == "unavailable":
            members = [m for m in members if not m["available"]]

        return jsonify(members), 200

    @app.patch("/members/<int:member_id>")
    def patch_member(member_id: int):
        data = request.get_json(silent=True)
        if not isinstance(data, dict) or "available" not in data:
            return jsonify(
                {"error": "Request body must be JSON containing boolean 'available'."}
            ), 400

        available = data["available"]
        if not isinstance(available, bool):
            return jsonify({"error": "'available' must be a boolean."}), 400

        updated = update_member_availability(
            member_id, available, db_path=app.config["DB_PATH"]
        )
        if updated is None:
            return jsonify({"error": "Team member not found."}), 404

        return jsonify(updated), 200

    @app.errorhandler(404)
    def not_found(_err):
        return jsonify({"error": "Endpoint not found."}), 404

    @app.errorhandler(405)
    def method_not_allowed(_err):
        return jsonify({"error": "Method not allowed."}), 405

    return app


app = create_app()


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host="127.0.0.1", port=port, debug=False)
