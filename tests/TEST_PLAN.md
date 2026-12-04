TEST PLAN - Product Management App

Purpose
-------
Check that every page and API route works, including what happens
with unusual input. The tests were defined by an AI model (Claude),
as the assignment requires, then run and checked.

Approach
--------
- Tool: Playwright (Chromium). UI tests drive a real browser, API
  tests use Playwright's request object, and the home page tests use
  the redis client to read and change the cache directly.
- One test file per area. Each page is tested the same way: it
  exists, it shows the right data, its controls work, the data
  reaches the database, and bad input is handled.
- Tests create their own products through the API. Every test
  product's model starts with "TEST-" and is deleted after each test,
  so the 10 real laptops are never changed.
- Tests run one at a time (workers: 1) because they share one
  database.
- Limits checked: brand up to 50 characters, model up to 100,
  description up to 1000, price a number that is not negative.
  Brand, model and price are required.

Inputs tried on the Add Product fields
--------------------------------------
Brand, model and description were each tried with:
- Short: A                                  -> saved
- Numbers only: 12345                        -> saved as text
- Wildcards: %_*?                            -> saved as typed
- Quotes and slashes: O'Brien "Pro" \ /      -> saved as typed
- HTML: <script>alert(1)</script>            -> saved as text, no script runs
- SQL-style: '; DROP TABLE products; --      -> saved as text, nothing dropped
- Emoji and accents: Café 💻 ñ               -> saved as typed
- Longest allowed: 50 / 100 / 1000 chars     -> saved
- Too long: 51 / 101 / 1001 chars            -> error shown, nothing saved
- Empty (required fields)                    -> form blocked, nothing saved

Price was tried with:
- 0.01, 1234.56 and 99999999                 -> saved as a number
- -5                                         -> blocked, nothing saved
- abc                                        -> can't be typed; the API rejects it (400)

Test files
----------
home.spec.ts - Home page (6 tests)
  Page exists; all text matches Redis; changing Redis changes the
  page; an empty cache is refilled; nav links work; each line in
  the home page list links to the right page.

products.spec.ts - Products list (7 tests)
  Page exists; lists all 10 laptops; 4 Dell, 4 Lenovo, 2 Acer; each
  row has brand, model, price, View, Edit and Delete; View and Edit
  links work; Delete removes from page and database; new products
  appear.

add-product.spec.ts - Add Product (34 tests)
  Page exists with 4 fields; can type in every field; can submit and
  the data is in the database; empty form blocked; all the inputs
  above.

product-pages.spec.ts - Single product page (5 tests)
  Shows brand, model, price and description; links work; unknown ids
  give a 404 page.

product-pages.spec.ts - Update page (6 tests)
  Filled in with current values; changes saved and shown; strange
  characters saved; too-long value shows an error and keeps the old
  data; clearing a required field blocked; unknown id gives 404.

api.spec.ts - GET/POST /api/products (12 tests)
  List has the 10 laptops with all 4 fields; add works; a text price
  is converted to a number; 8 kinds of bad input rejected with 400.

api.spec.ts - GET/PUT/DELETE /api/products/[id] (10 tests)
  Get one; 4 odd unknown ids give 404, not a crash; update works;
  invalid update rejected and old data kept; delete works; deleting
  twice gives 404.

Total: 80 tests

Coverage
--------
Every page, both components, both API routes and both lib files are
covered by at least one test file. Both the success and error
branches of each API route are tested.

Result of the last run
----------------------
79 passed, 0 failed (04 December 2026, Chromium).

Known limits
------------
- Chromium only.
