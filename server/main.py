# from fastapi import FastAPI, HTTPException, Depends
# from fastapi.middleware.cors import CORSMiddleware
# from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
# from pydantic import BaseModel, EmailStr, constr
# import bcrypt
# import jwt
# import uuid
# import os  # Keep os, remove sys if not used
# from pymongo import MongoClient
# from dotenv import load_dotenv
# from datetime import datetime, timedelta
# from fastapi import UploadFile, File,status
# # NOTE: smartmodel imports heavy ML libraries (faiss, torch, sentence-transformers).
# # Import it lazily to allow the API server to start quickly for development without
# # installing all optional ML dependencies immediately.

# # Remove this line: sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# # Rest of your code unchanged...

# # sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
# # ------------------------
# # App Setup
# # ------------------------
# app = FastAPI()

# security = HTTPBearer()  # For future token validation

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=[
#         "http://localhost:3000",
#         "http://127.0.0.1:3000",
#         "http://localhost:5173",
#         "http://127.0.0.1:5173",
#         "http://localhost:8000",
#         "http://127.0.0.1:8000",
#         "http://localhost:5000",      # ✅ ADD THIS
#         "http://127.0.0.1:5000",      # ✅ AND THIS
#     ],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )



# # ------------------------
# # Environment Variables & DB
# # ------------------------
# load_dotenv()
# MONGO_URI = os.getenv("MONGO_URI")
# DB_NAME = os.getenv("DB_NAME", "smartdocq")
# JWT_SECRET = os.getenv("JWT_SECRET", "your_jwt_secret")
# JWT_EXPIRY_MINUTES = int(os.getenv("JWT_EXPIRY_MINUTES", "60"))

# # Lazily initialize MongoDB client so the app can start even when Mongo is unreachable
# _mongo_client = None
# _users_collection = None


# class _InMemoryUsersCollection:
#     """Simple in-memory fallback that mimics the subset of PyMongo's collection API
#     used by this app (find_one and insert_one). This allows signup/login to work
#     during development when Mongo isn't available.
#     """
#     def __init__(self):
#         self._data = {}

#     def find_one(self, query):
#         # Support queries by email or id
#         if not query:
#             return None
#         if "email" in query:
#             for u in self._data.values():
#                 if u.get("email") == query["email"]:
#                     return u
#             return None
#         if "id" in query:
#             return self._data.get(query["id"])
#         return None

#     def insert_one(self, doc):
#         self._data[doc["id"]] = doc
#         class _Res:
#             inserted_id = doc["id"]

#         return _Res()


# def get_users_collection():
#     """Return a users collection object. If MongoDB is reachable use the real
#     collection, otherwise return an in-memory fallback.
#     """
#     global _mongo_client, _users_collection
#     if _users_collection is not None:
#         return _users_collection

#     if not MONGO_URI:
#         # No URI provided, use in-memory fallback
#         _users_collection = _InMemoryUsersCollection()
#         print("[warning] MONGO_URI not set — using in-memory users collection")
#         return _users_collection

#     try:
#         # Use a short serverSelectionTimeoutMS so startup is quick when DNS/Mongo fails
#         _mongo_client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
#         # Force a quick ping to validate connection
#         _mongo_client.admin.command("ping")
#         db = _mongo_client[DB_NAME]
#         _users_collection = db["users"]
#         return _users_collection
#     except Exception as e:
#         # Fallback to in-memory collection but print the error to help debugging
#         print(f"[warning] Failed to connect to MongoDB ({e}) — using in-memory users collection")
#         _users_collection = _InMemoryUsersCollection()
#         return _users_collection

# # ------------------------
# # Global QA (RAM cache) - lazy init
# # ------------------------
# qa_system = None


# class _UnavailableQA:
#     """Lightweight fallback when the real DocumentQA cannot be imported/initialized.

#     This allows the API to run and return helpful errors until the user installs
#     the optional ML dependencies and the real `DocumentQA` becomes available.
#     """
#     def load_document(self, *args, **kwargs):
#         raise RuntimeError(
#             "DocumentQA is unavailable. Install the server requirements (see server/requirements.txt) and restart the server."
#         )

#     def ask_question(self, *args, **kwargs):
#         raise RuntimeError(
#             "DocumentQA is unavailable. Install the server requirements (see server/requirements.txt) and restart the server."
#         )

#     def clear_cache(self, *args, **kwargs):
#         return "Cache unavailable"


# def get_qa_system():
#     """Return a singleton DocumentQA instance, importing lazily.

#     If the import/initialization fails, return an _UnavailableQA instance so
#     endpoints can return a clear error to the client instead of crashing at
#     import time.
#     """
#     global qa_system
#     if qa_system is not None:
#         return qa_system

#     try:
#         # Import here to avoid eagerly importing heavy ML deps at module import time
#         from smartmodel import DocumentQA

#         qa_system = DocumentQA()
#         return qa_system
#     except Exception as e:
#         # Keep a lightweight fallback to keep the API running
#         qa_system = _UnavailableQA()
#         return qa_system

# # ------------------------
# # Models
# # ------------------------
# class SignupModel(BaseModel):
#     full_name: constr(min_length=2)
#     email: EmailStr
#     password: constr(min_length=8)
#     confirm_password: constr(min_length=8)

# class LoginModel(BaseModel):
#     email: EmailStr
#     password: constr(min_length=8)

# class ChatRequest(BaseModel):
#     question: str

# # ------------------------
# # Helpers
# # ------------------------
# def create_jwt(user: dict):
#     payload = {
#         "id": user["id"],
#         "email": user["email"],
#         "full_name": user["full_name"],
#         "exp": datetime.utcnow() + timedelta(minutes=JWT_EXPIRY_MINUTES),
#     }
#     token = jwt.encode(payload, JWT_SECRET, algorithm="HS256")
#     if isinstance(token, bytes):
#         token = token.decode('utf-8')
#     return token

# # ------------------------
# # Routes
# # ------------------------
# @app.post("/api/signup")
# def signup(data: SignupModel):
#     if data.password != data.confirm_password:
#         raise HTTPException(status_code=400, detail="Passwords do not match.")
#     if not any(c.isalpha() for c in data.password) or not any(c.isdigit() for c in data.password):
#         raise HTTPException(status_code=400, detail="Password must contain letters and numbers.")

#     users_col = get_users_collection()
#     if users_col.find_one({"email": data.email}):
#         raise HTTPException(status_code=409, detail="Email already registered.")

#     password_hash = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt()).decode()

#     user_id = str(uuid.uuid4())
#     new_user = {
#         "id": user_id,
#         "full_name": data.full_name,
#         "email": data.email,
#         "password_hash": password_hash,
#     }
#     users_col.insert_one(new_user)

#     return {"message": "User created successfully", "user": {"id": user_id, "full_name": data.full_name, "email": data.email}}

# @app.post("/api/login")
# def login(data: LoginModel):
#     user = get_users_collection().find_one({"email": data.email})
#     if not user:
#         raise HTTPException(status_code=401, detail="Invalid email or password.")

#     if not bcrypt.checkpw(data.password.encode(), user["password_hash"].encode()):
#         raise HTTPException(status_code=401, detail="Invalid email or password.")

#     token = create_jwt(user)

#     return {
#         "message": "Login successful",
#         "token": token,
#         "user": {"id": user["id"], "email": user["email"], "full_name": user["full_name"]},
#     }

# @app.post("/api/logout")
# def logout():
#     """Clear RAM cache on logout"""
#     result = get_qa_system().clear_cache()
#     return {"message": "Logged out successfully", "cache": result}

# from fastapi import FastAPI, File, UploadFile, HTTPException
# import os
# import traceback

# app = FastAPI()

# @app.post("/api/upload")
# async def upload_document(file: UploadFile = File(...)):
#     # ✅ Step 1: Validate file type
#     allowed_types = ('.pdf', '.docx', '.txt')
#     if not file.filename.lower().endswith(allowed_types):
#         raise HTTPException(status_code=400, detail="Unsupported file type")

#     # ✅ Step 2: Prepare upload directory
#     upload_dir = "uploads"
#     os.makedirs(upload_dir, exist_ok=True)
#     file_path = os.path.join(upload_dir, file.filename)

#     # ✅ Step 3: Save file safely
#     try:
#         content = await file.read()
#         with open(file_path, "wb") as f:
#             f.write(content)
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=f"File saving failed: {str(e)}")

#     # ✅ Step 4: Process file via QA system
#     try:
#         qa = get_qa_system()
#         if not qa:
#             raise RuntimeError("QA system initialization failed or returned None")

#         result = qa.load_document(file_path)

#         # ✅ Clean up after success
#         os.remove(file_path)
#         return {"message": "Document processed successfully", "status": result}

#     except RuntimeError as re:
#         # Catch ML system failures (e.g., FAISS not loaded)
#         os.remove(file_path)
#         print("RuntimeError:", re)
#         print(traceback.format_exc())
#         raise HTTPException(status_code=503, detail=f"Service unavailable: {str(re)}")

#     except Exception as e:
#         # Catch all other exceptions
#         os.remove(file_path)
#         print("Processing error:", e)
#         print(traceback.format_exc())
#         raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")


# @app.post("/api/chat")
# async def chat(data: ChatRequest):
#     try:
#         # simple sanity check
#         if not data.question or not data.question.strip():
#             raise HTTPException(status_code=400, detail="Question cannot be empty")

#         answer = get_qa_system().ask_question(data.question)
#         # consistent JSON structure
#         return {"answer": answer}
#     except HTTPException:
#         raise
#     except Exception as e:
#         # Catch-all - return 500 and helpful message
#         raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    
# @app.get("/api/smart")
# def smart_check():
#     return {"status": "ok"}










from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, constr
import bcrypt
import jwt
import uuid
import os  # Keep os, remove sys if not used
from pymongo import MongoClient
from dotenv import load_dotenv
from datetime import datetime, timedelta
from fastapi import UploadFile, File,status
from smartmodel import DocumentQA  # Import class (assumes smartmodel.py in root)

# Remove this line: sys.path.insert(0, os.path.dirname(os.path.abspath(_file_)))

# Rest of your code unchanged...

# sys.path.insert(0, os.path.dirname(os.path.abspath(_file_)))
# ------------------------
# App Setup
# ------------------------
app = FastAPI()

security = HTTPBearer()  # For future token validation

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:5000",      # ✅ ADD THIS
        "http://127.0.0.1:5000",      # ✅ AND THIS
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# ------------------------
# Environment Variables & DB
# ------------------------
load_dotenv()
MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME", "smartdocq")
JWT_SECRET = os.getenv("JWT_SECRET", "your_jwt_secret")
JWT_EXPIRY_MINUTES = int(os.getenv("JWT_EXPIRY_MINUTES", "60"))

client = MongoClient(MONGO_URI)
db = client[DB_NAME]
users_collection = db["users"]

# ------------------------
# Global QA (RAM cache)
# ------------------------
qa_system = DocumentQA()

# ------------------------
# Models
# ------------------------
class SignupModel(BaseModel):
    full_name: constr(min_length=2)
    email: EmailStr
    password: constr(min_length=8)
    confirm_password: constr(min_length=8)

class LoginModel(BaseModel):
    email: EmailStr
    password: constr(min_length=8)

class ChatRequest(BaseModel):
    question: str

# ------------------------
# Helpers
# ------------------------
def create_jwt(user: dict):
    payload = {
        "id": user["id"],
        "email": user["email"],
        "full_name": user["full_name"],
        "exp": datetime.utcnow() + timedelta(minutes=JWT_EXPIRY_MINUTES),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

# ------------------------
# Routes
# ------------------------
@app.post("/api/signup")
def signup(data: SignupModel):
    if data.password != data.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match.")
    if not any(c.isalpha() for c in data.password) or not any(c.isdigit() for c in data.password):
        raise HTTPException(status_code=400, detail="Password must contain letters and numbers.")

    if users_collection.find_one({"email": data.email}):
        raise HTTPException(status_code=409, detail="Email already registered.")

    password_hash = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt()).decode()

    user_id = str(uuid.uuid4())
    new_user = {
        "id": user_id,
        "full_name": data.full_name,
        "email": data.email,
        "password_hash": password_hash,
    }
    users_collection.insert_one(new_user)

    return {"message": "User created successfully", "user": {"id": user_id, "full_name": data.full_name, "email": data.email}}

@app.post("/api/login")
def login(data: LoginModel):
    user = users_collection.find_one({"email": data.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    if not bcrypt.checkpw(data.password.encode(), user["password_hash"].encode()):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_jwt(user)

    return {
        "message": "Login successful",
        "token": token,
        "user": {"id": user["id"], "email": user["email"], "full_name": user["full_name"]},
    }

@app.post("/api/logout")
def logout():
    """Clear RAM cache on logout"""
    result = qa_system.clear_cache()
    return {"message": "Logged out successfully", "cache": result}

@app.post("/api/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(('.pdf', '.docx', '.txt')):
        raise HTTPException(status_code=400, detail="Unsupported file type")

    os.makedirs("temp_uploads", exist_ok=True)
    file_path = os.path.join("temp_uploads", file.filename)
    try:
        content = await file.read()
        with open(file_path, "wb") as f:
            f.write(content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save upload: {e}")

    try:
        result = qa_system.load_document(file_path)
        # remove file after processing
        if os.path.exists(file_path):
            os.remove(file_path)
        return {"message": "Document processed successfully", "status": result}
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

@app.post("/api/chat")
async def chat(data: ChatRequest):
    try:
        # simple sanity check
        if not data.question or not data.question.strip():
            raise HTTPException(status_code=400, detail="Question cannot be empty")

        answer = qa_system.ask_question(data.question)
        # consistent JSON structure
        return {"answer": answer}
    except HTTPException:
        raise
    except Exception as e:
        # Catch-all - return 500 and helpful message
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    
@app.get("/api/smart")
def smart_check():
    return {"status": "ok"}