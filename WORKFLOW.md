\# AI-Assisted Workflow Comparison



For Round 1, I used the deliberately vague prompt: “Build a settings form with validation.” Cursor produced a working settings page quickly and the application ran locally. However, because the prompt did not define the exact fields, edge cases, accessibility requirements, or verification process, the AI made many implementation decisions on its own. It even added extra preference fields such as theme, language, and notifications. The result was functional, but reviewing it required more manual inspection because there were no automated tests proving the required validation cases.



Round 2 used a precise prompt that defined the four profile fields, exact validation rules, accessibility expectations, example invalid inputs, and a verification checklist. The branch diff shows 11 files changed, with 377 insertions and 331 deletions. One important concrete difference is the addition of `test/validate.test.js`. Running `npm test` produced seven passing tests and zero failures. The tests covered valid input, empty optional fields, a one-character display name, an invalid email, an invalid username, a bio longer than 200 characters, and multiple validation errors at once.



Accessibility was also handled more deliberately in Round 2. The precise prompt required semantic labels and screen-reader-friendly validation. In Round 1, I caught an AI weakness: validation errors were displayed visually, but the implementation did not properly associate those errors with the corresponding inputs using accessibility attributes such as `aria-invalid` and `aria-describedby`. Round 2 explicitly addressed accessible error behavior, including alert/status semantics and a live bio character count.



Round 2 also made review easier because the requirements were testable. Cursor reached its usage limit before completing the verification it said it was about to perform, so I did not assume the implementation was correct. I manually ran `npm install`, followed by `npm test`, and confirmed all seven tests passed. I also ran the application separately.



Round 1 was faster to generate, but Round 2 was easier to trust and review. The main lesson is that precise prompts should specify behavior, constraints, accessibility, edge cases, examples, and verification. AI-generated code still needs independent review and actual test execution before it should be considered complete.

