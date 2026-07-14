# ChatFlow

ChatFlow is a production-quality, high-fidelity real-time group chat application featuring a premium dark glassmorphism design. Built with **React 19**, **Vite**, **Node.js**, **Express**, **Socket.io**, and **MongoDB Atlas**, it implements instant messaging state synchronization (Sent, Delivered, Read ticks), typing indicators, online membership directories, and full database persistence.

---

## Features

- **Real-Time Communication**: Socket.io ensures instantaneous message broadcasting without client-side polling.
- **Persistent Message Store**: Messages are persisted in a MongoDB database with a indexing structure for fast query processing.
- **Message State Ticks**:
  - `Sent` (Single grey tick): Saved to database.
  - `Delivered` (Double grey ticks): Sent and delivered to at least one active user socket.
  - `Read` (Double blue ticks): Viewed by members currently active in the chat screen.
- **Interactive User Registry**: Side panel detailing active/online users in the room.
- **Real-time Typing Status**: debounced indicators showing who is currently composing messages.
- **Auto-Reconnect & Indicators**: Detects disconnection, initiates auto-reconnection, and shows current state via color-coded badges.
- **Robust REST API**: Standard REST endpoints backing the WebSocket pipeline for history loading and script integration.
- **Responsive Layout**: Designed for seamless accessibility across desktops, tablets, and smartphones (custom toggle drawer for mobile user list).

---

## Tech Stack

### Frontend
- **React 19**: Responsive view rendering.
- **Vite**: Ultra-fast frontend builder and dev-server.
- **React Router (v6)**: Lightweight client routing.
- **Axios**: HTTP Client for fetching chat logs.
- **Socket.io Client**: WebSocket event management.
- **Vanilla CSS**: Custom styling variables, glassmorphic filters, premium transitions.

### Backend
- **Node.js & Express**: API router and server logic.
- **Socket.io**: WebSockets orchestration.
- **MongoDB Atlas & Mongoose**: Object modeling and persistent database storage.

---

## Folder Structure

```
chatflow/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connectivity
│   ├── controllers/
│   │   └── messageController.js # API Controller (GET/POST logic)
│   ├── middleware/
│   │   └── errorHandler.js    # Central error handler
│   ├── models/
│   │   └── Message.js         # Mongoose message model
│   ├── routes/
│   │   └── messageRoutes.js   # HTTP endpoints definition
│   ├── socket/
│   │   └── socketHandler.js   # Sockets event router
│   ├── utils/
│   │   └── logger.js          # Unified server logger
│   ├── .env.example           # Server env template
│   ├── .gitignore             # Server git exclusions
│   ├── package.json           # Server dependencies & commands
│   └── server.js              # Express app bootstrap
├── frontend/
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConnectionStatus.jsx # Status badge
│   │   │   ├── Navbar.jsx         # Branding & session meta
│   │   │   ├── Sidebar.jsx        # Side drawer shell
│   │   │   ├── OnlineUsers.jsx    # Active list renderer
│   │   │   ├── MessageBubble.jsx  # Individual text container with ticks
│   │   │   ├── MessageList.jsx    # History renderer & empty states
│   │   │   ├── MessageInput.jsx   # Compositor & debounce trigger
│   │   │   └── TypingIndicator.jsx# Typing notifications
│   │   ├── hooks/
│   │   │   └── useSocket.js       # Reusable sockets state hook
│   │   ├── pages/
│   │   │   ├── Chat.jsx           # Conversation dashboard view
│   │   │   └── Login.jsx          # Splash authentication card
│   │   ├── services/
│   │   │   ├── api.js             # Axios client configuration
│   │   │   └── socket.js          # Socket instance setup
│   │   ├── styles/
│   │   │   ├── main.css           # Global theme variables & resets
│   │   │   ├── components.css     # Component-specific styles
│   │   │   └── pages.css          # Page-specific layouts
│   │   ├── App.jsx                # Router & central orchestrator
│   │   └── main.jsx               # Entry mount
│   ├── .env.example           # Client env template
│   ├── .gitignore             # Client git exclusions
│   ├── index.html             # Index HTML skeleton
│   ├── package.json           # Client dependencies & scripts
│   └── vite.config.js         # Vite settings
├── ChatFlow.postman_collection.json # API Postman collection
├── README.md                  # Installation & documentation guide
└── .gitignore                 # Root git exclusions
```

---

## Installation & Setup

### Prerequisites
- Node.js (version 18 or higher recommended)
- MongoDB Atlas cluster URL

---

### Step 1: Clone the Repository and Navigate
```bash
git clone <repository_link>
cd chatflow
```

---

### Step 2: Configure Backend Environment
1. Navigate to the `backend/` folder:
   ```bash
   cd backend
   ```
2. Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and fill in your MongoDB connection details:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/chatflow?retryWrites=true&w=majority
   CLIENT_URL=http://localhost:5173
   ```

---

### Step 3: Install & Start Backend
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server (runs with nodemon):
   ```bash
   npm run dev
   ```
   *The server will boot on port `5000`.*

---

### Step 4: Configure Frontend Environment
1. In a new terminal window, navigate to the `frontend/` folder:
   ```bash
   cd frontend
   ```
2. Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Confirm client variables:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```

---

### Step 5: Install & Start Frontend
1. Install dependencies:
   ```bash
   npm install
   ```
2. Launch Vite dev server:
   ```bash
   npm run dev
   ```
   *The client app will launch at `http://localhost:5173`.*

---

## MongoDB Atlas Setup Guide
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a Database User with read/write access.
3. Whitelist your current IP address in the Network Access security tab.
4. Obtain the Connection String: Choose **Connect** -> **Drivers** -> Node.js and copy the connection string.
5. Replace `<password>` with your database user's password and append `/chatflow` to define the target database.

---

## REST APIs

### 1. Health Status check
- **Endpoint**: `GET /health`
- **Description**: Verification check to test connection status.
- **Response**:
  ```json
  { "status": "ok", "timestamp": "2026-07-14T06:40:00Z" }
  ```

### 2. Fetch Chat History
- **Endpoint**: `GET /api/messages`
- **Description**: Returns all saved messages sorted in chronological order.
- **Response**:
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "64f33190df03498a...",
        "username": "Alice",
        "message": "Hi everyone!",
        "status": "read",
        "timestamp": "2026-07-14T06:42:00Z",
        "createdAt": "2026-07-14T06:42:00.123Z",
        "updatedAt": "2026-07-14T06:45:00.456Z"
      }
    ]
  }
  ```

### 3. Send Message
- **Endpoint**: `POST /api/messages`
- **Headers**: `Content-Type: application/json`
- **Body**:
  ```json
  {
    "username": "Bob",
    "message": "Hey Alice!"
  }
  ```
- **Description**: Saves a message to database and broadcasts it immediately to all active WebSockets.
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "64f33202df03498b...",
      "username": "Bob",
      "message": "Hey Alice!",
      "status": "sent",
      "timestamp": "2026-07-14T06:43:00.000Z"
    }
  }
  ```

---

## Socket.io Event Documentation

| Event Name | Source | Payload | Description |
| :--- | :--- | :--- | :--- |
| `join_chat` | Client -> Server | `{ username }` | Registers user session and triggers updates to active member list. |
| `online_users` | Server -> Client | `['Alice', 'Bob']` | Broadcasts unique lists of active usernames to connected sockets. |
| `send_message` | Client -> Server | `{ username, message }` | Sends message string. Triggers db save and broadcasts it to all sockets. |
| `message` | Server -> Client | `Message Document` | Emits newly created message objects to active clients. |
| `typing` | Client -> Server | `{ username }` | Emits a notification that the sender is active in composer. |
| `stop_typing` | Client -> Server | `{ username }` | Clears the composition notification. |
| `message_read` | Client -> Server | `{ messageId, username }` | Triggers a status change of message to `read` in the database. |
| `message_status_update` | Server -> Client | `{ messageId, status }` | Broadcasts status updates (e.g. `read`) for UI ticks sync. |
| `messages_marked_read` | Server -> Client | `{ reader }` | Broadcasts notification to mark all previous messages as read. |

---

## Deployment Instructions

### Deploying Backend to Render
1. Create an account on [Render](https://render.com).
2. Connect your GitHub repository.
3. Create a new **Web Service**:
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Set up the Environment Variables:
   - `MONGO_URI`: `mongodb+srv://...`
   - `CLIENT_URL`: `https://your-frontend-vercel-url.vercel.app`
   - `NODE_ENV`: `production`

### Deploying Frontend to Vercel
1. Create an account on [Vercel](https://vercel.com).
2. Import your GitHub repository.
3. Configure the Vite build settings:
   - Build Command: `vite build`
   - Output Directory: `dist`
4. Set up the Environment Variables:
   - `VITE_API_URL`: `https://your-backend-render-url.onrender.com/api`
   - `VITE_SOCKET_URL`: `https://your-backend-render-url.onrender.com`
5. Click **Deploy**.

---

## Design Decisions

1. **Vite Builder over Create React App**: Vite yields immediate hot module replacements, modular builds, and lighter bundles.
2. **Vanilla HSL Variables vs UI Libraries**: Fully bespoke CSS stylesheets allow pixel-perfect styling controls. HSL color structures support easy dark theme alterations and clean glassmorphism shadow effects.
3. **Optimistic Status Ticks**: Messages emit with a `'sent'` state. If another member is currently present in the room, the backend marks it as `'delivered'`. When a user loads the app or reads incoming texts, the client triggers `message_read`, keeping the status ticks synchronous.
4. **Debounced Composition Handler**: Input listeners trigger a typing event immediately, but debounce the `stop_typing` emission by 1.5 seconds. This guarantees that typing notices are persistent but not chatty over WS links.

---

## Assumptions Made
1. **Global Room Focus**: All online users gather in one global chat lobby rather than separate multi-room channels.
2. **Distinct Usernames**: Usernames are unique identifiers during login. If two clients login with identical usernames, they are treated as two sessions of the same identity.
3. **Automatic Delivery**: If another user is registered on sockets when a message arrives, it is immediately updated to `'delivered'` on creation since Socket.io broadcasts are push-based.

---

## Future Improvements
- **True User Accounts**: Integrating JSON Web Tokens (JWT) or OAuth logins.
- **Private Direct Chats**: Expanding routing models to allow direct, private message rooms between selected online users.
- **Media Uploads**: S3 bucket integrations to support sharing image, video, and audio assets.
