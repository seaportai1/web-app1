# OutlierIQ

**OutlierIQ** is a full-stack web application for detecting statistical outliers in CSV data using the Interquartile Range (IQR) method. Built with React, Firebase, and Tailwind CSS, it features a premium dark-mode interface designed for data analysts and researchers.

![OutlierIQ](https://img.shields.io/badge/React-18-blue) ![Firebase](https://img.shields.io/badge/Firebase-10-orange) ![Tailwind](https://img.shields.io/badge/TailwindCSS-3-06B6D4)

---

## ✨ Features

- **CSV Upload**: Drag-and-drop or file picker interface for uploading CSV files
- **Automatic Outlier Detection**: IQR-based outlier detection with configurable multiplier (1.0-3.0)
- **Interactive Visualizations**: Dark-themed box plots and bar charts using Recharts
- **Data Preview**: Paginated table with outlier highlighting and customizable rows per page
- **Session Management**: Save and retrieve past analysis sessions with Firestore
- **Export Functionality**: Download CSV with outlier flags for each column
- **User Authentication**: Secure email/password authentication with Firebase Auth
- **Responsive Design**: Mobile-friendly interface with collapsible sidebar
- **Dark Mode Only**: Premium dark theme throughout the entire application

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18 (Vite) |
| **Styling** | Tailwind CSS v3 |
| **Authentication** | Firebase Authentication |
| **Database** | Firebase Firestore |
| **CSV Parsing** | PapaParse |
| **Visualization** | Recharts |
| **Notifications** | react-hot-toast |
| **Routing** | React Router v6 |
| **Testing** | Vitest |

---

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **Firebase Account** (free tier works)

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd outlier-iq
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Firebase Setup

#### Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter a project name (e.g., `outlier-iq`)
4. Disable Google Analytics (optional) or configure it
5. Click **"Create project"**

#### Step 2: Enable Authentication

1. In the Firebase Console, go to **Build → Authentication**
2. Click **"Get started"**
3. Go to the **"Sign-in method"** tab
4. Click on **"Email/Password"**
5. **Enable** the first option (Email/Password)
6. Click **"Save"**

#### Step 3: Create Firestore Database

1. In the Firebase Console, go to **Build → Firestore Database**
2. Click **"Create database"**
3. Select a location (choose one closest to your users)
4. Start in **"Test mode"** for now (we'll add security rules later)
5. Click **"Enable"**

#### Step 4: Get Firebase Configuration

1. In the Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to **"Your apps"**
3. Click the **Web icon** (`</>`) to add a web app
4. Register your app with a nickname (e.g., `outlier-iq-web`)
5. **Copy the Firebase configuration object** that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

#### Step 5: Configure Environment Variables

1. Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

2. Open `.env` and paste your Firebase config values:

```env
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

#### Step 6: Deploy Firestore Security Rules

1. In the Firebase Console, go to **Firestore Database → Rules**
2. Replace the default rules with the contents of `firestore.rules` from this project:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return request.auth.uid == userId;
    }

    match /sessions/{sessionId} {
      allow read: if isAuthenticated() && isOwner(resource.data.userId);
      allow create: if isAuthenticated() && isOwner(request.resource.data.userId);
      allow update, delete: if isAuthenticated() && isOwner(resource.data.userId);
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

3. Click **"Publish"**

---

### 4. Run the Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:5173](http://localhost:5173)

---

## 🧪 Running Tests

```bash
# Run tests once
npm run test:run

# Run tests in watch mode
npm test

# Run tests with UI
npm run test:ui
```

---

## 📊 How It Works

### IQR Outlier Detection Method

OutlierIQ uses the **Interquartile Range (IQR)** method to detect outliers:

1. **Sort** all numeric values in a column
2. Calculate **Q1** (25th percentile) and **Q3** (75th percentile)
3. Calculate **IQR** = Q3 − Q1
4. Calculate bounds:
   - **Lower Bound** = Q1 − (multiplier × IQR)
   - **Upper Bound** = Q3 + (multiplier × IQR)
5. Flag any value **below the lower bound** or **above the upper bound** as an outlier

**Default multiplier**: 1.5 (standard)
**Configurable range**: 1.0 - 3.0 (lower = more outliers, higher = fewer outliers)

---

## 📁 Project Structure

```
outlier-iq/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── CSVUpload.jsx
│   │   ├── CSVMetadata.jsx
│   │   ├── DataTable.jsx
│   │   ├── OutlierControls.jsx
│   │   ├── OutlierSummary.jsx
│   │   ├── OutlierCharts.jsx
│   │   ├── Sidebar.jsx
│   │   ├── Layout.jsx
│   │   └── ProtectedRoute.jsx
│   ├── pages/               # Page components
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── ForgotPassword.jsx
│   │   ├── Dashboard.jsx
│   │   └── PastSessions.jsx
│   ├── hooks/               # Custom React hooks
│   │   ├── useAuth.js
│   │   ├── useOutlierDetection.js
│   │   └── useFirestore.js
│   ├── utils/               # Utility functions
│   │   ├── iqr.js           # IQR calculation (unit tested)
│   │   ├── iqr.test.js
│   │   └── csvExport.js
│   ├── firebase/            # Firebase configuration
│   │   └── firebase.js
│   ├── styles/              # Global styles
│   │   └── global.css
│   ├── test/                # Test setup
│   │   └── setup.js
│   └── App.jsx              # Main app component
├── .env.example             # Environment variable template
├── .env                     # Your local environment variables (gitignored)
├── firestore.rules          # Firestore security rules
├── tailwind.config.js       # Tailwind configuration
├── vite.config.js           # Vite configuration
└── package.json
```

---

## 🎨 Dark Mode Color Palette

| Element | Color | Hex Code |
|---------|-------|----------|
| App Background | Near Black | `#0F1117` |
| Sidebar | Dark Navy | `#1A1D27` |
| Cards/Panels | Dark Blue-Grey | `#1E2130` |
| Table Row (Hover) | Darker Grey | `#252840` |
| Table Row (Outlier) | Dark Red | `#3D1A1A` |
| Primary Accent | Electric Blue | `#4F8EF7` |
| Success | Green | `#3ECF8E` |
| Warning/Outlier | Red | `#FF4C4C` |
| Primary Text | Off-White | `#E8EAF0` |
| Secondary Text | Muted Grey | `#8B8FA8` |
| Borders | Dark Grey | `#2A2D3E` |

---

## 🔐 Security

- **Authentication**: Firebase Authentication with email/password
- **Authorization**: Firestore security rules ensure users can only access their own sessions
- **Environment Variables**: Sensitive config stored in `.env` (gitignored)
- **No API Keys in Code**: All Firebase config loaded from environment variables

---

## 📝 Usage Guide

### 1. Register an Account

1. Navigate to `/register`
2. Enter your email and password (minimum 8 characters)
3. Click **"Create Account"**

### 2. Upload a CSV File

1. Go to the **Dashboard**
2. Drag and drop a CSV file or click to browse
3. **Requirements**:
   - At least 10 rows
   - At least 1 numeric column

### 3. Detect Outliers

1. Adjust the **IQR Multiplier** slider (1.0 - 3.0)
2. Click **"Detect Outliers"**
3. View outlier statistics, visualizations, and highlighted table rows

### 4. Export Results

1. Click **"Export CSV"** to download data with outlier flags
2. Click **"Save Session"** to store the analysis in Firestore

### 5. View Past Sessions

1. Navigate to **"Past Sessions"** in the sidebar
2. Click on a session to view its details
3. Delete sessions you no longer need

---

## 🧑‍💻 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm test` - Run tests in watch mode
- `npm run test:run` - Run tests once
- `npm run test:ui` - Run tests with Vitest UI

### Adding New Features

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes and test
3. Run tests: `npm run test:run`
4. Commit: `git commit -m "Add your feature"`
5. Push and create PR

---

## 🐛 Troubleshooting

### Firebase Errors

**Error: "Firebase: Error (auth/invalid-api-key)"**
- Check that your `.env` file has the correct `VITE_FIREBASE_API_KEY`

**Error: "Missing or insufficient permissions"**
- Ensure Firestore security rules are deployed correctly
- Verify you're logged in

### Build Errors

**Error: "Module not found"**
- Run `npm install` to ensure all dependencies are installed

**Error: "Vite: Environment variable not found"**
- Make sure your `.env` file exists and contains all required variables
- Restart the dev server after changing `.env`

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgments

- **React** - UI framework
- **Firebase** - Backend services
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **PapaParse** - CSV parsing
- **Vitest** - Testing framework

---

## 📧 Contact

For questions or support, please open an issue on GitHub.

---

**Built with ❤️ and dark mode by the OutlierIQ team**
