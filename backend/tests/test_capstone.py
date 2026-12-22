"""Capstone: the three layers really disagree only where planted, a perfect set of findings scores 100, wrong or
duplicate findings don't, and the store, API and database all read the learner's own copy."""
import re
import sqlite3
import uuid

import pytest

from app.lab import capstone
from app.lab.web import core

C = capstone.CAPSTONE


@pytest.fixture
def learner(auth):
    return auth(sub=str(uuid.uuid4()), email=f"cap-{uuid.uuid4().hex[:6]}@example.com")


@pytest.mark.parametrize("seed", range(40))
def test_each_plant_is_the_only_disagreement_and_one_layer_is_odd(seed):
    plants = {(p.record, p.id, p.field): p for p in capstone.plants(seed)}
    assert len(plants) == 6 and sorted(p.layer for p in plants.values()) == ["api", "api", "db", "db", "ui", "ui"]
    views = {layer: capstone.view(seed, layer) for layer in capstone.LAYERS}
    products, orders = capstone.truth(seed)
    for record, table in (("product", products), ("order", orders)):
        for rid in table:
            for fld in capstone.FIELDS[record]:
                vals = {layer: views[layer][0 if record == "product" else 1][rid][fld] for layer in capstone.LAYERS}
                p = plants.get((record, rid, fld))
                if p is None:
                    assert len(set(vals.values())) == 1, (record, rid, fld, vals)
                else:
                    others = [v for layer, v in vals.items() if layer != p.layer]
                    assert others[0] == others[1] != vals[p.layer] == p.value


def test_scoring():
    seed = 1234
    plants = capstone.plants(seed)
    perfect = [{"record": p.record, "id": p.id, "field": p.field, "layer": p.layer} for p in plants]
    assert capstone.score(seed, perfect)["score"] == 100
    wrong_layer = [{**f, "layer": next(x for x in capstone.LAYERS if x != f["layer"])} for f in perfect]
    assert capstone.score(seed, wrong_layer)["score"] == 50
    half = capstone.score(seed, perfect[:3] + perfect[:3])
    assert half["score"] == 50 and [r["verdict"] for r in half["findings"]][3:] == ["duplicate"] * 3
    noise = [{"record": "product", "id": 999, "field": "price", "layer": "ui"}] * 4
    assert capstone.score(seed, perfect + noise)["score"] == 85  # 4 false findings: the first is free, then -5 each


def _ui_values(html: str) -> list[str]:
    return re.findall(r"£([\d,]+\.\d\d)", html)


async def test_layers_read_the_learners_own_copy_and_a_perfect_submission_scores(client, learner):
    s = (await client.post("/lab/capstone/session", headers=learner)).json()
    ws = core.for_token(s["token"])
    seed = ws.apps[capstone.APP].seed
    # API and database show this learner's copy
    api_products = (await client.get("/lab/capstone/api/products", headers=learner)).json()
    assert api_products["status"] == 200 and api_products["body"]["items"] == list(capstone.view(seed, "api")[0].values())
    assert (await client.get("/lab/capstone/api/products/999", headers=learner)).json()["status"] == 404
    db = sqlite3.connect(":memory:")
    db.executescript((await client.get("/lab/capstone/db", headers=learner)).json()["sql"])
    assert db.execute("SELECT COUNT(*) FROM products").fetchone()[0] == 10
    # the store pages
    page = await client.get(f"{s['base']}/{s['app']}/orders")
    assert page.status_code == 200 and len(_ui_values(page.text)) == 8
    ui_orders = capstone.view(seed, "ui")[1]
    assert _ui_values(page.text) == [f"{o['total']:,.2f}" for o in ui_orders.values()]
    perfect = [{"record": p.record, "id": p.id, "field": p.field, "layer": p.layer} for p in capstone.plants(seed)]
    r = await client.post("/lab/capstone/submit", headers=learner, json={"findings": perfect})
    assert r.status_code == 200 and r.json()["score"] == 100 and r.json()["xp_awarded"] == C.xp
    stats = (await client.get("/me/stats", headers=learner)).json()
    assert {"slug": "database", "name": "Database testing", "xp": C.xp} in stats["categories"]


async def test_reset_makes_a_new_shop(client, learner):
    await client.post("/lab/capstone/session", headers=learner)
    before = (await client.get("/lab/capstone/db", headers=learner)).json()["sql"]
    assert (await client.post("/lab/capstone/reset", headers=learner)).status_code == 204
    assert (await client.get("/lab/capstone/db", headers=learner)).json()["sql"] != before


async def test_mission_info_hides_the_plants(client):
    d = (await client.get("/lab/capstone")).json()
    assert d["planted"] == 6 and d["fields"] == {"product": ["name", "price", "stock"], "order": ["status", "total"]}
    assert "plants" not in d and "seed" not in str(d)


async def test_submit_rules(client, learner):
    r = await client.post("/lab/capstone/submit", headers=learner, json={"findings": [{"record": "product", "id": 1, "field": "price", "layer": "ui"}]})
    assert r.status_code == 409  # no shop yet
    await client.post("/lab/capstone/session", headers=learner)
    r = await client.post("/lab/capstone/submit", headers=learner, json={"findings": [{"record": "order", "id": 7001, "field": "price", "layer": "ui"}]})
    assert r.status_code == 422
    assert (await client.post("/lab/capstone/submit", json={"findings": []})).status_code == 401
