import os
import tempfile
import pytest

from app import create_app


@pytest.fixture()
def client_and_db():
    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    try:
        app = create_app(db_path=path)
        app.config["TESTING"] = True
        with app.test_client() as client:
            yield client, path
    finally:
        if os.path.exists(path):
            os.remove(path)


def test_health_endpoint(client_and_db):
    client, _ = client_and_db
    res = client.get("/health")
    assert res.status_code == 200
    body = res.get_json()
    assert body["status"] == "ok"
    assert body["database"] == "connected"
    assert body["members_count"] == 8


def test_get_members_returns_eight_seeded_members(client_and_db):
    client, _ = client_and_db
    res = client.get("/members")
    assert res.status_code == 200
    members = res.get_json()
    assert isinstance(members, list)
    assert len(members) == 8
    assert members[0]["name"] == "Alex Morgan"
    assert members[0]["role"] == "UI/UX Designer"
    assert isinstance(members[0]["available"], bool)


def test_patch_member_persists_in_sqlite(client_and_db):
    client, db_path = client_and_db
    initial = client.get("/members").get_json()[0]
    target_state = not initial["available"]

    patch_res = client.patch(
        f"/members/{initial['id']}",
        json={"available": target_state},
    )
    assert patch_res.status_code == 200
    updated = patch_res.get_json()
    assert updated["available"] is target_state

    # Verify persistence with a fresh app instance reading the same SQLite file
    fresh_app = create_app(db_path=db_path)
    with fresh_app.test_client() as fresh_client:
        members = fresh_client.get("/members").get_json()
        reloaded = next(m for m in members if m["id"] == initial["id"])
        assert reloaded["available"] is target_state


def test_patch_member_validation_and_not_found(client_and_db):
    client, _ = client_and_db

    res_bad_type = client.patch("/members/1", json={"available": "yes"})
    assert res_bad_type.status_code == 400

    res_missing_field = client.patch("/members/1", json={})
    assert res_missing_field.status_code == 400

    res_not_found = client.patch("/members/999", json={"available": True})
    assert res_not_found.status_code == 404
