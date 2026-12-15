from django.urls import include, path
from rest_framework_simplejwt.views import TokenVerifyView
from accounts.views import DatabaseHealthView, HealthView

urlpatterns = [
    path("api/v1/auth/", include("accounts.urls")),
    path("api/v1/auth/token/verify/", TokenVerifyView.as_view(), name="token_verify"),
    path("api/health/", HealthView.as_view(), name="health"),
    path("api/health/database/", DatabaseHealthView.as_view(), name="database_health"),
]
