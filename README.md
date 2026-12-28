This editor can perform arithmetic operations. Also support variables.

Input is saved in local storage, so it can be reloaded without losing changes.

`%` after a value divides it by 100, so `10%` is `0.1` and `200 * 10%` is `20`. In sums it is still a plain number: `200 + 10%` is `200.1`.

`%%` gives the remainder of a division, so `10 %% 3` is `1`.

Run the tests with `node --test` (Node.js 22.7 or later).
