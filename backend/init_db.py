import argparse
from db import init_db, resolve_db_path


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Initialize the Nexus Team Availability SQLite database."
    )
    parser.add_argument(
        "--reset",
        action="store_true",
        help="Reset the members table to the default sample team.",
    )
    args = parser.parse_args()
    init_db(reset=args.reset)
    print(f"Initialized database at {resolve_db_path()}")


if __name__ == "__main__":
    main()
