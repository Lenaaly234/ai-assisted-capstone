# AI-Assisted Capstone

This repository contains my capstone project for the AI-assisted development track.

## Project Goal

The goal of this project is to build a software project using modern development tools, Git, GitHub, and an AI coding assistant.

## Tech Stack

- Node.js
- Git
- GitHub
- Cursor

## Getting Started

If you are visiting this repository for the first time, follow these steps to run the project locally:

1. **Prerequisites:** Install [Node.js LTS](https://nodejs.org/) (includes npm).
2. **Clone the repository:**
   ```bash
   git clone https://github.com/Lenaaly234/ai-assisted-capstone.git
   cd ai-assisted-capstone
   ```
3. **Run the project:**
   ```bash
   npm start
   ```

The `start` script runs `node index.js`, which starts a local web server with a settings form.

4. **Open the app:** Visit [http://localhost:3000](http://localhost:3000) in your browser.

## Settings Form

The app includes a settings page where you can update profile and preference fields:

| Field | Validation |
| --- | --- |
| Display name | Required, 2–50 characters |
| Email | Required, valid email format |
| Username | Optional, 3–20 alphanumeric/underscore characters |
| Bio | Optional, max 200 characters |
| Theme | Light, dark, or system |
| Language | English, Spanish, French, or German |
| Notifications | Email notifications toggle |

Validation runs on the client when you leave a field or submit the form, and again on the server before settings are saved to `data/settings.json`.
