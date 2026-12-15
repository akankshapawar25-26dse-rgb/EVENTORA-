from django.urls import path
from accounts.views import CsrfBootstrapView, GoogleLoginView, LogoutView, MeView, PasswordLoginView, RefreshView, RegisterView

urlpatterns = [
    path("csrf/", CsrfBootstrapView.as_view(), name="csrf_bootstrap"),
    path("google/", GoogleLoginView.as_view(), name="google_login"),
    path("login/", PasswordLoginView.as_view(), name="login"),
    path("register/", RegisterView.as_view(), name="register"),
    path("token/refresh/", RefreshView.as_view(), name="token_refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("me/", MeView.as_view(), name="me"),
]
