from datetime import datetime, timezone as dt_timezone
import logging

from django.conf import settings
from django.db import DatabaseError, IntegrityError, connection, transaction
from django.contrib.auth import authenticate
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect
from django.utils import timezone
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import GoogleIdentity, Organizer, User
from accounts.serializers import GoogleLoginSerializer, PasswordLoginSerializer, RegisterSerializer, UserSerializer

logger = logging.getLogger(__name__)


def set_refresh_cookie(response, token):
    response.set_cookie(
        settings.REFRESH_COOKIE_NAME,
        token,
        max_age=int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds()),
        httponly=True,
        secure=settings.REFRESH_COOKIE_SECURE,
        samesite=settings.REFRESH_COOKIE_SAMESITE,
        domain=settings.REFRESH_COOKIE_DOMAIN,
        path="/api/v1/auth/",
    )


def clear_refresh_cookie(response):
    response.delete_cookie(
        settings.REFRESH_COOKIE_NAME,
        path="/api/v1/auth/",
        domain=settings.REFRESH_COOKIE_DOMAIN,
        samesite=settings.REFRESH_COOKIE_SAMESITE,
    )


def authenticated_response(user, status_code=status.HTTP_200_OK):
    refresh = RefreshToken.for_user(user)
    response = Response({"access": str(refresh.access_token), "user": UserSerializer(user).data}, status=status_code)
    set_refresh_cookie(response, str(refresh))
    return response


class AuthThrottle(AnonRateThrottle):
    scope = "auth"


class CsrfBootstrapView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({"csrfToken": get_token(request)})


class GoogleLoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = GoogleLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not settings.GOOGLE_CLIENT_ID:
            return Response({"detail": "Google sign-in is not configured."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        try:
            claims = id_token.verify_oauth2_token(
                serializer.validated_data["id_token"], google_requests.Request(), settings.GOOGLE_CLIENT_ID
            )
            issuer = claims.get("iss")
            issued_at = claims.get("iat")
            expires_at = claims.get("exp")
            if issuer not in {"accounts.google.com", "https://accounts.google.com"}:
                raise ValueError("Unexpected token issuer")
            if claims.get("aud") != settings.GOOGLE_CLIENT_ID:
                raise ValueError("Unexpected token audience")
            if not claims.get("sub") or not claims.get("email") or claims.get("email_verified") is not True:
                raise ValueError("Verified Google identity is required")
            now = datetime.now(dt_timezone.utc).timestamp()
            if not isinstance(issued_at, (int, float)) or issued_at > now + 60:
                raise ValueError("Invalid token issue time")
            if not isinstance(expires_at, (int, float)) or expires_at <= now:
                raise ValueError("Expired token")
        except Exception:
            return Response({"detail": "Google credential is invalid or expired."}, status=status.HTTP_401_UNAUTHORIZED)

        email = claims["email"].strip().lower()
        try:
            with transaction.atomic():
                identity = GoogleIdentity.objects.select_related("user").filter(google_sub=claims["sub"]).first()
                if identity:
                    user = identity.user
                    if not user.is_active:
                        return Response({"detail": "This account is inactive."}, status=status.HTTP_403_FORBIDDEN)
                else:
                    if User.objects.filter(email__iexact=email).exists():
                        return Response(
                            {"code": "account_link_required", "detail": "Sign in to the existing account before linking Google."},
                            status=status.HTTP_409_CONFLICT,
                        )
                    name = (claims.get("name") or email.split("@", 1)[0]).strip()[:120]
                    user = User.objects.create_user(email=email, full_name=name)
                    GoogleIdentity.objects.create(user=user, google_sub=claims["sub"], email_at_link=email)
        except DatabaseError:
            logger.exception("Google account persistence failed")
            return Response({"detail": "Authentication is temporarily unavailable."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        return authenticated_response(user)


class PasswordLoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = PasswordLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = authenticate(request, email=serializer.validated_data["email"], password=serializer.validated_data["password"])
        if user is None:
            return Response({"detail": "Email or password is incorrect."}, status=status.HTTP_401_UNAUTHORIZED)
        return authenticated_response(user)


class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            with transaction.atomic():
                user = User(
                    email=data["email"].strip().lower(), full_name=data["full_name"].strip(),
                    phone=data.get("phone") or None, role=data["role"], created_at=timezone.now()
                )
                user.set_password(data["password"])
                user.save(force_insert=True)
                if user.role == "organizer":
                    Organizer.objects.create(user=user, organization_name=data["organization_name"], email=user.email)
        except IntegrityError:
            return Response({"detail": "An account with this email already exists."}, status=status.HTTP_409_CONFLICT)
        except DatabaseError:
            logger.exception("Account registration persistence failed")
            return Response({"detail": "Registration is temporarily unavailable."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return authenticated_response(user, status.HTTP_201_CREATED)


@method_decorator(csrf_protect, name="dispatch")
class RefreshView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        refresh = request.COOKIES.get(settings.REFRESH_COOKIE_NAME)
        if not refresh:
            return Response({"detail": "Refresh credential is missing."}, status=status.HTTP_401_UNAUTHORIZED)
        serializer = TokenRefreshSerializer(data={"refresh": refresh})
        try:
            serializer.is_valid(raise_exception=True)
        except (TokenError, ValidationError):
            response = Response({"detail": "Refresh credential is invalid or expired."}, status=status.HTTP_401_UNAUTHORIZED)
            clear_refresh_cookie(response)
            return response
        response = Response({"access": serializer.validated_data["access"]})
        rotated = serializer.validated_data.get("refresh")
        if rotated:
            set_refresh_cookie(response, rotated)
        return response


@method_decorator(csrf_protect, name="dispatch")
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh = request.COOKIES.get(settings.REFRESH_COOKIE_NAME)
        if refresh:
            try:
                RefreshToken(refresh).blacklist()
            except TokenError:
                pass
        response = Response(status=status.HTTP_204_NO_CONTENT)
        clear_refresh_cookie(response)
        return response


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"user": UserSerializer(request.user).data})


class HealthView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({"status": "ok"})


class DatabaseHealthView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
            return Response({"status": "ok", "database": "available"})
        except DatabaseError:
            logger.warning("Database health check failed")
            return Response({"status": "error", "database": "unavailable"}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
