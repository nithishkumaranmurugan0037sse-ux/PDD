from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.core.database import init_db
from app.api import auth, profile, lifestyle, family_history, genetics, diseases, risk, user

init_db()

app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "GeneRisk API – Genetic Disease Risk Prediction Platform. "
        "Evidence-based educational platform combining VCF genetic variants, "
        "lifestyle factors, and family history for disease risk estimation."
    ),
    version="1.0.0",
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

# Explicit CORS policy
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def security_headers_middleware(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(Exception)
async def safe_global_exception_handler(_request: Request, _exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal processing error occurred."},
    )


# Register API Routers
api_prefix = settings.API_V1_STR
app.include_router(auth.router, prefix=api_prefix)
app.include_router(profile.router, prefix=api_prefix)
app.include_router(lifestyle.router, prefix=api_prefix)
app.include_router(family_history.router, prefix=api_prefix)
app.include_router(genetics.router, prefix=api_prefix)
app.include_router(diseases.router, prefix=api_prefix)
app.include_router(risk.router, prefix=api_prefix)
app.include_router(user.router, prefix=api_prefix)


@app.get("/api/health", tags=["System Health"])
async def health_check():
    """Deployment health check endpoint."""
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "environment": settings.APP_ENV,
        "version": "1.0.0",
    }


@app.get("/", tags=["System Root"])
async def root():
    return {
        "message": "Welcome to GeneRisk API – Genetic Disease Risk Prediction Platform",
        "health": "/api/health",
        "docs": "/docs" if settings.DEBUG else "Disabled in production",
    }
