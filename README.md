This editor can perform arithmetic operations. Also support variables.

Input is saved in local storage, so it can be reloaded without losing changes.

Each tab is a separate calculation, with its own lines, variables and total. Double-click or double-tap a tab to rename it, or press F2 when it has the focus; an empty name brings back the default one. Closing a tab deletes its text, so it asks first unless the tab is empty.

Variable names have letters, digits and underscores, and start with a letter or an underscore, such as `total_anual` or `_total`. Any letter of the Latin alphabet is valid, including accented ones such as `ñ`, `á` or `ü`.

Numbers can have spaces or underscores between their digits to make them easier to read, so `100 000` and `100_000` are `100000`, and `1 234.567 8` is `1234.5678`. The editor shows those spaces as `_`, but the text keeps the spaces. The zero before a decimal point is optional, so `.5` is `0.5`. The point can also have spaces around it, so `10 .5` is `10.5`.

`x` multiplies, the same as `*`, so `2 x 3` and `2x3` are `6`, and a line can start with it. Names can still contain an `x`, and a variable can be called `x`: after a value it is always the multiplication (`x x 2` is `x * 2`), and at the start of a line it is the variable once it has a value.

`%` after a value divides it by 100, so `10%` is `0.1` and `200 * 10%` is `20`. In sums it is still a plain number: `200 + 10%` is `200.1`.

`÷` divides, the same as `/`, so `6 ÷ 3` is `2`, and a line can start with it.

`%%` gives the remainder of a division, so `10 %% 3` is `1`.

Characters that the calculator doesn't recognize, such as `$` or `,`, are shown in red with a squiggly underline.

Each line is added to the total. Start a line with an operator (`+`, `-`, `*`, `/`, `%%` or `**`) to apply the whole line to the total with that operator instead:

```
2+3     |   5
(-1)**2 | + 1
/ 4-1   | / 3
--------------
   Total:   2
```

Lines run from top to bottom, starting from 0. A leading `+` or `-` needs a space after it to be the operator of the line: `- 3 + 5` subtracts 8, but `-3 + 5` starts with a negative number and adds 2.

The Guide button opens a guide with these features. Its examples are in `index.html`, and `index.js` calculates their results.

After the first visit the calculator works offline. The service worker in `sw.js` stores its files and uses them when the network fails. When you add or remove a file that the page uses, update the list in `sw.js`; a test checks it.

Run the tests with `node --test` (Node.js 22.7 or later).
