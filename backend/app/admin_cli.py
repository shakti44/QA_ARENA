"""Grant or revoke admin access:  python -m app.admin_cli grant <username> [--role admin|reviewer]
                                  python -m app.admin_cli revoke <username>
                                  python -m app.admin_cli list"""
import argparse
import asyncio

from sqlalchemy import delete, func, select
from sqlalchemy.dialects.postgresql import insert

from .db import SessionLocal
from .models import AdminUser, UserProfile


async def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("action", choices=["grant", "revoke", "list"])
    ap.add_argument("username", nargs="?")
    ap.add_argument("--role", choices=["admin", "reviewer"], default="admin")
    a = ap.parse_args()
    async with SessionLocal() as s:
        if a.action == "list":
            for name, role in (await s.execute(select(UserProfile.username, AdminUser.role)
                                               .join(AdminUser, AdminUser.user_id == UserProfile.user_id))).all():
                print(f"{name}\t{role}")
            return
        uid = await s.scalar(select(UserProfile.user_id).where(func.lower(UserProfile.username) == (a.username or "").lower()))
        if uid is None:
            raise SystemExit(f"No user named {a.username!r} (they must sign in once first)")
        if a.action == "grant":
            await s.execute(insert(AdminUser).values(user_id=uid, role=a.role)
                            .on_conflict_do_update(index_elements=["user_id"], set_={"role": a.role}))
        else:
            await s.execute(delete(AdminUser).where(AdminUser.user_id == uid))
        await s.commit()
        print(f"{a.action}ed {a.username}")


if __name__ == "__main__":
    asyncio.run(main())
