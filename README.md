## Installation and Setup

1. **Clone the repository:**

```bash
git clone https://github.com/NestR2006/discord-copy.git
cd discord-copy
```

2. **Create a virtual environment:**

```bash
python -m venv venv
```

3. **Activate the virtual environment:**

```bash
venv\Scripts\activate
```

4. **Install dependencies:**

```bash
pip install -r requirements.txt
```

5. **Frontend setup:**

The frontend is located in the `frontend/` directory and is built with Vite, React, and TypeScript. You need **Node.js 20 or later** (check with `node -v`).

```bash
cd src/frontend
npm install
npm run build
cd ../
```

6. **Create a `.env` configuration file from `.env.example`:**

```bash
cd backend
copy .env.example .env
```

Then open the `.env` file in a text editor and fill in your own configuration values (including your MongoDB database connection details).

```bash
cd ../
```

7. **Start the web server:**

```bash
uvicorn backend.main:app --reload
```
