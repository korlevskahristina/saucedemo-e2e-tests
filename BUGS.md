# Bugs found

Each bug has a test marked with `test.fail()`: the suite stays green while the
bug exists and turns red when it is fixed, so the test can be updated.
(SauceDemo is a practice site: BUG-002 to BUG-004 are built in on purpose.)

| ID | Title | Severity | Test |
|----|-------|----------|------|
| BUG-001 | An order can be completed with an empty cart | High | `tests/checkout.spec.ts` |
| BUG-002 | `problem_user` sees the same image for every product | Medium | `tests/user-types.spec.ts` |
| BUG-003 | `problem_user` cannot type a last name at checkout | High | `tests/user-types.spec.ts` |
| BUG-004 | `error_user` cannot finish an order | Critical | `tests/user-types.spec.ts` |

## BUG-001: An order can be completed with an empty cart

**Steps**
1. Log in as `standard_user` with an empty cart.
2. Open the cart and click **Checkout**.
3. Fill in first name, last name and postal code, click **Continue**.
4. Click **Finish**.

**Expected:** the Checkout button is disabled for an empty cart, or an error says the cart is empty.

**Actual:** "Thank you for your order!" is shown for an order with no products (total $0.00).

**Impact:** empty orders reach order processing; confusing for the customer.

## BUG-002: Same image for every product (`problem_user`)

**Steps:** log in as `problem_user`, look at the product list.
**Expected:** each product shows its own photo. **Actual:** all six show the same dog photo.

## BUG-003: Last name field does not keep input (`problem_user`)

**Steps:** log in as `problem_user`, add a product, Checkout, type a last name.
**Expected:** the field shows the typed last name.
**Actual:** the text goes into the First Name field; Last Name stays empty, so checkout cannot continue.

## BUG-004: Order cannot be finished (`error_user`)

**Steps:** log in as `error_user`, add a product, Checkout, fill in the form, click **Finish**.
**Expected:** the confirmation page. **Actual:** nothing happens; the user stays on the overview page.
