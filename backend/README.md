# LogiFlow Enterprise Backend (Python FastAPI)

High-Performance, Asynchronous, and Production-Grade Secure Backend for the LogiFlow Freight Platform.

---

## 🔒 Security Architecture Standards

1. **Passlib & Bcrypt Hashing**: Passwords stored as salted Bcrypt hashes (Zero Plaintext).
2. **OAuth2 Signed JWT Access Tokens**: Signed with `HS256`, algorithm expiration verification.
3. **Async SQLAlchemy 2.0 ORM**: Complete parameterization protecting against SQL Injection.
4. **CORS Lockdown & Security Headers**: Strict origin whitelist, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `HSTS`.
5. **Real-Time WebSockets**: Dedicated `/api/v1/chat/ws/{client_id}` endpoint for direct messaging and WebRTC call signaling.

---

## 🚀 How to Run Backend Locally

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Launch Uvicorn Development Server
```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Open Swagger API Documentation
Navigate to `http://localhost:8000/docs` in your browser.
