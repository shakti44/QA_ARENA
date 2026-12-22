"""Client for the execution service. Raises ExecutionUnavailable when it can't be reached, so the API can
say so plainly instead of inventing a result."""
import httpx

from .config import get_settings


class ExecutionUnavailable(Exception):
    pass


async def run_job(job: dict) -> dict:
    s = get_settings()
    if not s.exec_token:
        raise ExecutionUnavailable("Code execution isn't configured on this server.")
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            r = await client.post(f"{s.exec_url}/run", json=job, headers={"Authorization": f"Bearer {s.exec_token}"})
    except httpx.HTTPError as e:
        raise ExecutionUnavailable("The code runner is offline. Try again in a minute.") from e
    if r.status_code == 503:
        raise ExecutionUnavailable("The code runner is busy. Try again in a moment.")
    if r.status_code != 200:
        raise ExecutionUnavailable(f"The code runner refused the job ({r.status_code}).")
    return r.json()
