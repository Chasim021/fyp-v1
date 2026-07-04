from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
# We will uncomment router imports as we create them in later phases
from app.routers import auth, admin, provider, users, customer, reviews, services, ws, upload
# from app.routers import jobs

app = FastAPI(title="Service Provider API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])
app.include_router(users.router, prefix="/api/users", tags=["users"])
app.include_router(provider.router, prefix="/api/provider", tags=["provider"])
app.include_router(customer.router, prefix="/api/customer", tags=["customer"])
app.include_router(services.router, prefix="/api/services", tags=["services"])
app.include_router(reviews.router, prefix="/api/reviews", tags=["reviews"])
app.include_router(upload.router, prefix="/api/upload", tags=["upload"])
app.include_router(ws.router, prefix="/ws", tags=["websocket"])

@app.get("/api/health")
async def health():
    return {"status": "ok"}
