\# Accessibility Component Notes



\## Overview



I implemented three interactive components from scratch using React and TypeScript:



\- Modal dialog

\- Tabs

\- Disclosure



I built the components without a component library and tested their keyboard behavior manually. Afterward, I installed shadcn/ui and inspected its generated Dialog and Tabs components to compare them with my handwritten implementations.



\## Modal Dialog



My handmade modal uses `role="dialog"`, `aria-modal`, `aria-labelledby`, and `aria-describedby`.



When the modal opens, I store the element that previously had focus and move focus into the dialog. I manually trap focus by finding focusable elements and intercepting Tab and Shift+Tab. Escape closes the modal, and focus is returned to the original trigger.



The shadcn Dialog delegates much of this behavior to an underlying accessible UI primitive.



\### Gap 1: More robust focus management



My implementation manually queries the focusable elements inside the dialog. This works for my simple example, but a production dialog could contain disabled elements, dynamically added controls, nested interactive elements, or other cases that make focus management more complicated.



The shadcn implementation delegates this work to a mature component primitive instead of requiring application code to maintain a custom focus trap.



\### Gap 2: Accessible structure is harder to omit



In my modal I manually created IDs and connected the title and description using `aria-labelledby` and `aria-describedby`.



The shadcn API separates the dialog into components such as DialogTrigger, DialogContent, DialogTitle, and DialogDescription. This makes the expected accessible structure more obvious and reduces the chance of accidentally leaving out an important relationship.



\## Tabs



My handmade Tabs implementation provides:



\- `role="tablist"`

\- `role="tab"`

\- `role="tabpanel"`

\- `aria-selected`

\- `aria-controls`

\- roving `tabIndex`

\- ArrowRight navigation

\- ArrowLeft navigation

\- Home navigation

\- End navigation

\- automatic activation



I also maintain references to each tab button so keyboard navigation can move focus to the newly selected tab.



The shadcn Tabs implementation delegates these semantics and keyboard interactions to an underlying accessible Tabs primitive.



\### Gap 3: Additional tab edge cases



My implementation assumes all tabs are enabled and uses a horizontal orientation.



A reusable production component would also need to support cases such as disabled tabs and different orientations. A mature library primitive handles more of these cases without requiring custom keyboard-navigation code in each application.



\## Disclosure



The disclosure component was simpler because I used a native `<button>`.



Native buttons already support Enter and Space keyboard interaction. I added `aria-expanded` and `aria-controls` and conditionally displayed the associated content.



This reinforced an important accessibility lesson: native HTML behavior should be preferred whenever possible instead of recreating keyboard interactions manually.



\## What I Learned



Building the components from scratch made the accessibility mechanics much clearer. I had to think explicitly about focus trapping, focus restoration, keyboard navigation, ARIA relationships, and native HTML behavior.



Comparing my implementations with shadcn showed that component libraries do more than reduce code. Their underlying primitives handle accessibility edge cases that are easy to overlook in custom implementations.



Understanding these fundamentals is still important even when using a library because I need to be able to review generated component code and recognize what accessibility behavior the library is providing.

