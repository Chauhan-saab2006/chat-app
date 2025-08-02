📩 Instagram DM Clone
A simple web-based clone of Instagram Direct Messages. This lightweight app allows users to log in, see other users, and chat in real time using just browser localStorage — no backend required!


<sup><sub>Add a real screenshot above by replacing the placeholder URL.</sub></sup>

🚀 Features
🔐 Login Page — Username-based authentication (no password required)

🧑‍🤝‍🧑 Sidebar User List — See and select other active users

💬 Real-time Chat Window — Send and receive messages instantly

🧠 localStorage Powered — Simulates real-time behavior without a backend

🔔 Notifications — Alerts for new users and incoming messages

📱 Responsive Design — Works on both desktop and mobile screens

📂 File Structure
plaintext
Copy
Edit
.
├── index.html     # Main structure of the app
├── styles.css     # App styling and layout
└── script.js      # Frontend logic and localStorage chat handling
🛠️ Getting Started
Clone or Download this repository:

bash
Copy
Edit
git clone https://github.com/your-username/instagram-dm-clone.git
Open index.html directly in your web browser.

No installation or build tools needed.

🔎 How It Works
Users log in with a unique username (no passwords).

When a user logs in:

Their presence is added to localStorage.

All other open tabs automatically update the user list.

Messages between users are stored in localStorage with key-based mapping.

Tabs simulate real-time chat using localStorage event listeners.

🧩 Customization Ideas
Want to take it further?

🔒 Add real user authentication (e.g., Firebase Auth or OAuth)

🌐 Integrate a backend database (e.g., Firebase Realtime DB or MongoDB)

🎨 Improve UI/UX with animations, avatars, and emoji support

🧪 Add message read status, typing indicators, or dark mode

📸 Screenshots
Add screenshots or screen recordings here to showcase your project.

🙌 Contributions
Pull requests are welcome! If you’d like to fix a bug or add a feature:

Fork the repo

Create a new branch: git checkout -b feature-name

Commit your changes: git commit -am 'Add some feature'

Push to the branch: git push origin feature-name

Open a Pull Request

📄 License
This project is licensed under the MIT License — feel free to use and modify it for your own purposes.

✨ Acknowledgments
Inspired by Instagram's DM layout and designed for educational/demo purposes.