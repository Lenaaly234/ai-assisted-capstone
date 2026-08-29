\# AI-Assisted Development Process



\## How AI Assisted



ChatGPT was used as the development assistant throughout this project. I first described the type of React application I wanted to build and the required functionality. AI helped break the feature into React state, event handlers, filtering logic, task rendering, and CSS styling.



The initial implementation used React `useState` to manage the task list, task text, selected priority, and current filter. AI also suggested deriving the active and completed task counts from the task array instead of storing those values separately.



AI provided guidance for the user interface and responsive layout, including the task form, priority selector, statistics cards, filter controls, task cards, and empty state.



\## Review of AI-Generated Code



I did not treat the first generated implementation as automatically complete. I ran the application locally and manually tested adding tasks, selecting priorities, completing tasks, filtering tasks, and deleting tasks.



During this review I identified a usability issue: submitting the form with an empty task was prevented, but the application gave the user no explanation. The code simply returned from the submit handler.



\## Manual Improvements and Corrections



After reviewing the generated version, I updated the form validation behavior so an empty submission displays:



`Please enter a task before adding it.`



I also improved accessibility by associating that message with the task field using `aria-invalid` and `aria-describedby`, and by using `role="alert"` on the validation message.



Additional refinements included clearing the error when the user begins typing, adding `aria-pressed` to the filter buttons, improving hover and focus feedback, and ensuring the layout remains usable on smaller screens.



\## Verification



The final application was tested locally with Vite. I manually verified:



\- Adding tasks

\- Low, Medium, and High priorities

\- Completing and reopening tasks

\- All, Active, and Completed filters

\- Correct task counters

\- Deleting tasks

\- Empty-task validation

\- Responsive layout



The final source code was also checked using ESLint.

