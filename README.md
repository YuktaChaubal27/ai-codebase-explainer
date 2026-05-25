# 🚀 AI Codebase Explainer

An AI-powered developer tool that helps you understand any GitHub repository in minutes.

Simply paste a GitHub repo link and instantly get:
- 📊 Project analysis
- 🧠 Tech stack detection
- 📁 File structure explorer
- 📄 File-level explanations

---

## 🌐 Live Demo
(Coming Soon)

---

## 🧠 Features

- 🔍 Analyze any public GitHub repository
- 📊 Detect languages and tech stack
- 📁 Interactive file explorer
- 📄 View file content + explanation
- ⚡ Fast and lightweight UI

---

## 🏗️ Tech Stack

### Frontend
- React (Vite)
- Tailwind CSS

### Backend
- Node.js
- Express.js
- simple-git
- fs-extra

---

## 📦 Project Structure
ai-codebase-explainer/
│
├── frontend/ # React UI
├── backend/ # Express API
└── README.md

---

## ⚙️ How It Works

1. User enters a GitHub repository URL
2. Backend clones the repo using `simple-git`
3. Files are analyzed:
   - Count files & folders
   - Detect languages
   - Detect tech stack
4. Frontend displays:
   - Summary
   - File explorer
   - File explanations

---

## 🛠️ Setup Locally

### 1. Clone repo
```bash
git clone https://github.com/YuktaChaubal27/ai-codebase-explainer.git
cd ai-codebase-explainer
