# Manual test cases

Each automated test in `tests/` is derived from a test case below. The test title carries the
test case ID, so a result in the report can be traced back to this document.

Target: <https://www.saucedemo.com> (public demo site by Sauce Labs). Observed on 2026-12-02.

ID format: `SD_<MODULE>_TC_<nnn>`. Priority follows the Allure severity used in the tests.

## Traceability matrix

| TC ID | Title | Priority | Technique | Automated in |
|---|---|---|---|---|
| SD_LOGIN_TC_001 | Standard user logs in and sees the product list | Blocker | Use case | `tests/login.spec.ts` |
| SD_LOGIN_TC_002 | Locked-out user is rejected | Critical | Error guessing | `tests/login.spec.ts` |
| SD_LOGIN_TC_003 | Wrong password is rejected | Critical | Equivalence partitioning | `tests/login.spec.ts` |
| SD_LOGIN_TC_004 | Empty username shows a required message | Normal | Boundary (empty) | `tests/login.spec.ts` |
| SD_LOGIN_TC_005 | Empty password shows a required message | Normal | Boundary (empty) | `tests/login.spec.ts` |
| SD_LOGIN_TC_006 | Inventory not reachable without login | Critical | Security / access control | `tests/login.spec.ts` |
| SD_LOGIN_TC_007 | Logout returns to the login page | Normal | Use case | `tests/login.spec.ts` |
| SD_INV_TC_001 | Product list shows all six products | Critical | Use case | `tests/inventory.spec.ts` |
| SD_INV_TC_002 | Sort by name Z to A | Normal | Equivalence partitioning | `tests/inventory.spec.ts` |
| SD_INV_TC_003 | Sort by price low to high | Normal | Equivalence partitioning | `tests/inventory.spec.ts` |
| SD_INV_TC_004 | Sort by price high to low | Normal | Equivalence partitioning | `tests/inventory.spec.ts` |
| SD_INV_TC_005 | Add product updates badge and button | Critical | State transition | `tests/inventory.spec.ts` |
| SD_INV_TC_006 | Remove product clears badge | Normal | State transition | `tests/inventory.spec.ts` |
| SD_CHK_TC_001 | Cart lists exactly the added products | Critical | Use case | `tests/checkout.spec.ts` |
| SD_CHK_TC_002 | Checkout without first name | Normal | Boundary (empty) | `tests/checkout.spec.ts` |
| SD_CHK_TC_003 | Checkout without last name | Normal | Boundary (empty) | `tests/checkout.spec.ts` |
| SD_CHK_TC_004 | Checkout without postal code | Normal | Boundary (empty) | `tests/checkout.spec.ts` |
| SD_CHK_TC_005 | Item total + tax = total | Critical | Calculation check | `tests/checkout.spec.ts` |
| SD_CHK_TC_006 | Complete order, cart is emptied | Blocker | End-to-end | `tests/checkout.spec.ts` |

## Detailed cases

### SD_LOGIN_TC_001 — Standard user logs in and sees the product list
- **Precondition:** Logged out. Credentials as published on the login page.
- **Steps:** 1. Open the site. 2. Enter `standard_user` and the published password. 3. Click Login.
- **Expected:** The inventory page opens and the title reads "Products".

### SD_LOGIN_TC_002 — Locked-out user is rejected
- **Steps:** Log in as `locked_out_user` with the published password.
- **Expected:** Message "Sorry, this user has been locked out." The user stays on the login page.

### SD_LOGIN_TC_003 — Wrong password is rejected
- **Steps:** Log in as `standard_user` with a wrong password.
- **Expected:** Message "Username and password do not match any user in this service".

### SD_LOGIN_TC_004 / 005 — Empty fields
- **Steps:** Submit with an empty username (004) or an empty password (005).
- **Expected:** "Username is required" (004), "Password is required" (005).

### SD_LOGIN_TC_006 — Inventory not reachable without login
- **Steps:** Open `/inventory.html` directly while logged out.
- **Expected:** Redirect to the login page with "You can only access '/inventory.html' when you are logged in."

### SD_LOGIN_TC_007 — Logout
- **Precondition:** Logged in.
- **Steps:** Open the menu, click Logout.
- **Expected:** The login page is shown.

### SD_INV_TC_001 — Product list
- **Expected:** Six products are listed after login.

### SD_INV_TC_002 / 003 / 004 — Sorting
- **Steps:** Choose "Name (Z to A)" (002), "Price (low to high)" (003), "Price (high to low)" (004).
- **Expected:** Names descending (002), prices ascending (003), prices descending (004).

### SD_INV_TC_005 — Add product
- **Steps:** Click "Add to cart" on Sauce Labs Backpack.
- **Expected:** Cart badge shows 1 and the button changes to "Remove".

### SD_INV_TC_006 — Remove product
- **Precondition:** The backpack is in the cart.
- **Steps:** Click "Remove".
- **Expected:** The cart badge disappears and the button is "Add to cart" again.

### SD_CHK_TC_001 — Cart contents
- **Steps:** Add backpack and bike light, open the cart.
- **Expected:** The cart lists those two products and no others.

### SD_CHK_TC_002 / 003 / 004 — Checkout information validation
- **Steps:** On the information step leave first name (002), last name (003) or postal code (004) empty, then Continue.
- **Expected:** "First Name is required" (002), "Last Name is required" (003), "Postal Code is required" (004).

### SD_CHK_TC_005 — Order summary arithmetic
- **Steps:** Add backpack and bike light, continue to the overview step.
- **Expected:** Item total is 39.98 and item total + tax equals the displayed total.

### SD_CHK_TC_006 — Complete order
- **Steps:** Add a product, fill in the information, Continue, Finish, Back Home.
- **Expected:** "Thank you for your order!" is shown and the cart badge is gone afterwards.

## Not covered (known gaps)

- `problem_user`, `error_user`, `performance_glitch_user`, `visual_user` are not tested. They
  are deliberately broken accounts on the demo site and would need their own test design.
- Cross-browser (Firefox, WebKit), mobile viewport and accessibility checks are not included.
- Product detail page and the "Reset App State" menu item are not covered.
