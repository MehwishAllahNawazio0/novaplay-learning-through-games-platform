# NovaPlay — Learn Through Play

An interactive educational gaming, printable/interactive worksheets, and learning platform designed for young students from **Pre-K to Class 7**.

## Key Features

- **Landing Experience (`nv_sections.html` / `index.html`)**: Animated space backdrop, Featured Games, Grade-level Library Browser, Discover More Games marquee, and Stories section.
- **Games Hub (`games.html`)**: Subject & Grade-level filtering, live search bar, responsive desktop grid, and mobile horizontal slider with 11 playable browser games including **Little Detective Mystery**, **Make a Snowman**, **Blocky Blast**, **Bubble Buster**, **Arithmetica**, **Tingly Bubble**, **Let Me Grow**, **Rainbow Sort Adventure**, **Little Animal Count**, **Phonics Pop**, and **Place Value Machine**.
- **Interactive Worksheets (`worksheets.html` & `worksheet-player.html`)**: Curriculum-aligned worksheets across Maths, English, Science, Urdu, Islamiat, and Drawing & Art (Classes 1–7) with a kids drawing studio, strict answer validation, auto-scoring, printable A4 layout, PDF export, and a **Create Your Own Worksheet** generator.
- **AI Tutor (`ai-tutor.html`)**: Frontend learning assistant supporting chat, learning modes, quiz generation UI, voice controls, document attachment, and image understanding (requires the `/api/tutor/*` backend server).
- **PHP & MySQL Authentication (`login.php`, `auth_api.php`, `logout.php`)**: Secure PDO prepared statements, `password_hash()` / `password_verify()`, CSRF token protection, rate limiting, and role-aware login/registration for **Admin**, **Student**, and **Other** accounts.

## Local Setup (XAMPP)

1. Copy the project folder into `C:\xampp\htdocs\novaplay\`.
2. Start **Apache** and **MySQL** in XAMPP Control Panel.
3. Open `http://localhost/phpmyadmin` and import `schema.sql` to create `novaplay_db` (`users`, `login_attempts`, `remember_tokens`).
4. Run `http://localhost/novaplay/login.php` in your browser.