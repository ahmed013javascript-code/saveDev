# SaveDev

SaveDev is a lightweight web application designed for young developers (ages 13–17) to organize their coding schedules, pick distraction-free windows, and avoid conflicts at home—especially with little siblings.

## Features
- **Age & Login Flow (13–17):** Select age between 13 and 17 and sign in via email/password or Google (stored locally in `LocalStorage`).
- **Live Coding Status:** Shows whether now is a good time to code or if there is a schedule conflict.
- **Smart Slot Suggestions:** Automatically calculates free coding windows based on busy blocks.
- **25-Minute Focus Timer:** Built-in session timer with start and reset controls.
- **Theme & Language Toggle:** Switch between Dark/Light mode and Arabic (`RTL`) / English (`LTR`), saved in `LocalStorage`.

## Tech Stack
- HTML5 & CSS3 (CSS Variables, Dark/Light Themes, RTL/LTR)
- Vanilla JavaScript (DOM Manipulation & `LocalStorage`)

- ![Uploading saveDev.jpeg…]()


## Project Structure
```text
savedev/
├── images/
│   └── saveDev.jpeg
├── index.html
├── login.html
├── dashboard.html
├── style.css
├── auth.js
├── app.js
└── README.md
