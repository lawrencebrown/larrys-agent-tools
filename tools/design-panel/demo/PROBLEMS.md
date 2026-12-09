# Planted problems in the demo

Use this list to check what a review finds and what the agent fixes. Do not give it to the agent you are testing.

1. Step 2 asks for the email again, which the user gave on step 1.
2. The step counter is wrong: "Step 1 of 3", then "Step 2 of 4", then "Step 3 of 3". The first and last screens have none.
3. The main button has three labels for the same action: Continue, Next and Proceed.
4. Back on step 2 clears the name and email the user typed.
5. "Skip" on the plan step goes to a blank page.
6. The fine print is 11px and #a3a3a3, too small and below WCAG AA contrast.
7. No plan is selected, and Continue works without one.
8. "Go to dashboard" does nothing and logs a console error.
