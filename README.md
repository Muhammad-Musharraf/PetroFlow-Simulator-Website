# ⛽ PetroFlow Simulator

**PetroFlow Simulator** is a smart, multi-server petrol pump queue management and simulation system built on classic queueing theory models — **M/M/1** and **M/M/c**. It lets you model, visualize, and analyze customer flow at petrol stations in real time, helping predict wait times, server utilization, and traffic patterns using interactive dashboards and analytics.

🔗 **Live App:** [petroflowsimulator.netlify.app](https://petroflowsimulator.netlify.app/)

## ✨ Features

- **Real-time queue simulation** — simulate customer arrivals and service completions as they happen
- **M/M/1 and M/M/c queue models** — support for both single-server and multi-server queueing scenarios
- **Dynamic arrival & service rate analysis** — tweak arrival rate (λ) and service rate (μ) and see the impact instantly
- **Interactive dashboards** — visual, at-a-glance views of queue length, wait times, and server status
- **Traffic prediction** — forecast upcoming demand based on simulated/historical patterns
- **Graphical analytics** — charts and graphs to interpret simulation results
- **Cloud-backed data** — Firebase/Firestore integration for storing and syncing simulation data

## 🛠️ Tech Stack

- **TypeScript** (primary language)
- **Vite** — frontend build tooling and dev server
- **Node.js server** (`server.ts`)
- **Firebase / Firestore** — backend data storage (`firebase-blueprint.json`, `firestore.rules`)
- **Google Gemini API** — AI-assisted features (built from an AI Studio app template)

## 📋 Prerequisites

Before you begin, make sure you have:

- [Node.js](https://nodejs.org/) installed (LTS version recommended)
- A **Gemini API key** ([Get one here](https://ai.google.dev/))
- (Optional) A **Firebase project** if you intend to use the Firestore backend

## 🚀 Getting Started

Clone the repository:

```bash
git clone https://github.com/Muhammad-Musharraf/PetroFlow-Simulator-Website.git
cd PetroFlow-Simulator-Website
```

Install dependencies:

```bash
npm install
```

Configure your environment variables. Copy the example file and add your Gemini API key:

```bash
cp .env.example .env.local
```

Then open `.env.local` and set:

```
GEMINI_API_KEY=your_api_key_here
```

Run the app locally:

```bash
npm run dev
```

The app should now be running locally — check your terminal output for the local URL (typically `http://localhost:5173`).

## 📁 Project Structure

```
PetroFlow-Simulator-Website/
├── assets/               # Static assets
├── src/                  # Application source code
├── .env.example          # Example environment variables
├── firebase-blueprint.json
├── firestore.rules       # Firestore security rules
├── index.html            # App entry point
├── metadata.json
├── server.ts             # Backend server
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🧮 About the Queueing Models

- **M/M/1**: A single-server queue with Poisson arrivals and exponentially distributed service times — useful for modeling a single-pump petrol station.
- **M/M/c**: A multi-server queue (c servers) with the same arrival/service assumptions — useful for modeling stations with multiple pumps operating in parallel.

These models allow PetroFlow to estimate key performance metrics such as:
- Average queue length
- Average waiting time
- Server (pump) utilization
- Probability of an arriving customer having to wait

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/Muhammad-Musharraf/PetroFlow-Simulator-Website/issues) or open a pull request.

## 📄 License

No license has been specified for this repository yet. Please contact the repository owner for usage permissions.

## 👤 Author

**Muhammad Musharraf**
GitHub: [@Muhammad-Musharraf](https://github.com/Muhammad-Musharraf)

---

⭐ If you find this project useful, consider giving it a star on GitHub!
