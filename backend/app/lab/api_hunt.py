"""The API bug hunt: sign off ShopLite v2 (see buggy_api.py) against its contract. Server-only."""
from .buggy_api import APP, BASE_URL
from .web.missions import Bug, BugHunt

API_HUNT = BugHunt(
    slug="hunt-shoplite-v2-api", title="Sign off the ShopLite v2 API", app=APP, difficulty="Intermediate", xp=100,
    technique="API exploratory testing",
    summary="A release candidate of the ShopLite API has 9 planted bugs: paging, sorting, validation, status codes, "
            "permissions and money. Send real requests, find them and report them.",
    brief=f"""ShopLite v2 is ready for sign-off and runs at **{BASE_URL}** (`{{{{v2Url}}}}` in the request builder).
It has the same endpoints and accounts as the practice API (see the Reference tab). Test it against the contract below,
then file a bug report for each problem you can reproduce. Only bugs you actually triggered in this session can be
matched, so send the requests that prove each one. Reset the lab to start v2 again from clean data.""",
    requirements=[
        "GET /products pages with limit and offset: offset=5 starts at the 6th product, with no gaps or repeats between pages.",
        "sort=-price (any field with a leading -) sorts in descending order.",
        "GET /products/{id} for an id that doesn't exist answers 404 with a JSON error, never a 500 or internal details.",
        "Prices must be above 0. Invalid data is rejected with 400 and a field message.",
        "POST /products answers 201 Created with a Location header.",
        "Only admins can create, edit or delete products; customers get 403.",
        "A deleted product disappears from GET /products and GET /products/{id}.",
        "A customer can only read their own orders; anyone else's order looks like it doesn't exist (404).",
        "Coupon WELCOME10 takes 10% off the whole subtotal.",
    ],
    bugs=[
        Bug("pagination_skip", "Second page skips a product", ["Product list"], ["Functional"], "Medium"),
        Bug("sort_desc_ignored", "Descending sort is ignored", ["Product list"], ["Functional"], "Low"),
        Bug("deleted_still_listed", "Deleted products still appear in the list", ["Product list", "Delete product"], ["Functional"], "Medium"),
        Bug("missing_product_500", "Unknown product id returns 500 with a stack trace", ["Product details"], ["Functional", "Security", "Content"], "High"),
        Bug("negative_price_accepted", "Zero or negative prices are accepted", ["Create or edit product"], ["Validation"], "High"),
        Bug("create_returns_200", "Creating a product answers 200 with no Location header", ["Create or edit product"], ["Functional", "Content"], "Low"),
        Bug("customer_can_delete", "Customers can delete products", ["Delete product"], ["Security"], "Critical"),
        Bug("orders_idor", "Customers can read other customers' orders", ["Orders"], ["Security"], "Critical"),
        Bug("coupon_first_line_only", "Coupon discounts only the first item", ["Orders"], ["Calculation"], "High"),
    ],
)
