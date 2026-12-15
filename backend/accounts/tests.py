from unittest.mock import ANY, patch
from datetime import timedelta
from types import SimpleNamespace

from django.db import connection
from django.test import TransactionTestCase, override_settings
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from accounts.models import GoogleIdentity, Organizer, User


@override_settings(GOOGLE_CLIENT_ID="test-web-client-id")
class GoogleLoginTests(TransactionTestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        with connection.schema_editor() as editor:
            editor.create_model(User)
            editor.create_model(Organizer)

    @classmethod
    def tearDownClass(cls):
        with connection.schema_editor() as editor:
            editor.delete_model(Organizer)
            editor.delete_model(User)
        super().tearDownClass()

    def setUp(self):
        self.client = APIClient()
        self.url = "/api/v1/auth/google/"
        GoogleIdentity.objects.all().delete()
        User.objects.all().delete()

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_invalid_google_token_is_rejected(self, verify):
        verify.side_effect = ValueError("bad signature")
        response = self.client.post(self.url, {"id_token": "invalid"}, format="json")
        self.assertEqual(response.status_code, 401)
        verify.assert_called_once()

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_wrong_issuer_is_rejected(self, verify):
        verify.return_value = self.claims(iss="attacker.example")
        response = self.client.post(self.url, {"id_token": "signed-token"}, format="json")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(User.objects.count(), 0)

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_unverified_email_is_rejected(self, verify):
        verify.return_value = self.claims(email_verified=False)
        response = self.client.post(self.url, {"id_token": "signed-token"}, format="json")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(User.objects.count(), 0)

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_wrong_audience_is_rejected(self, verify):
        verify.return_value = self.claims(aud="another-client-id")
        response = self.client.post(self.url, {"id_token": "signed-token"}, format="json")
        self.assertEqual(response.status_code, 401)

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_expired_token_is_rejected(self, verify):
        verify.return_value = self.claims(exp=1)
        response = self.client.post(self.url, {"id_token": "signed-token"}, format="json")
        self.assertEqual(response.status_code, 401)

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_first_verified_google_login_creates_user_and_identity(self, verify):
        verify.return_value = self.claims()
        response = self.client.post(self.url, {"id_token": "signed-token"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(User.objects.count(), 1)
        self.assertEqual(GoogleIdentity.objects.get().google_sub, "google-sub-1")
        self.assertIn("access", response.data)
        self.assertTrue(response.cookies["eventora_refresh"]["httponly"])
        self.assertNotIn("password_hash", response.data["user"])
        verify.assert_called_once_with("signed-token", ANY, "test-web-client-id")

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_existing_email_without_link_is_not_automatically_linked(self, verify):
        User.objects.create_user(email="person@example.com", full_name="Existing Person")
        verify.return_value = self.claims()
        response = self.client.post(self.url, {"id_token": "signed-token"}, format="json")
        self.assertEqual(response.status_code, 409)
        self.assertEqual(User.objects.count(), 1)
        self.assertEqual(GoogleIdentity.objects.count(), 0)

    @patch("accounts.views.id_token.verify_oauth2_token")
    def test_linked_google_account_authenticates_same_user(self, verify):
        user = User.objects.create_user(email="person@example.com", full_name="Existing Person")
        GoogleIdentity.objects.create(user=user, google_sub="google-sub-1", email_at_link=user.email)
        verify.return_value = self.claims()
        response = self.client.post(self.url, {"id_token": "signed-token"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(User.objects.count(), 1)
        self.assertEqual(response.data["user"]["user_id"], user.user_id)

    def test_private_profile_requires_authentication(self):
        response = self.client.get("/api/v1/auth/me/")
        self.assertEqual(response.status_code, 401)

    def test_expired_access_token_cannot_read_profile(self):
        user = User.objects.create_user(email="person@example.com", full_name="Person")
        token = AccessToken.for_user(user)
        token.set_exp(lifetime=timedelta(seconds=-1))
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        response = self.client.get("/api/v1/auth/me/")
        self.assertEqual(response.status_code, 401)

    def test_token_verify_accepts_valid_application_token(self):
        user = User.objects.create_user(email="person@example.com", full_name="Person")
        response = self.client.post("/api/v1/auth/token/verify/", {"token": str(AccessToken.for_user(user))}, format="json")
        self.assertEqual(response.status_code, 200)

    def test_token_verify_rejects_invalid_token(self):
        response = self.client.post("/api/v1/auth/token/verify/", {"token": "not-a-jwt"}, format="json")
        self.assertEqual(response.status_code, 401)

    def test_refresh_rotates_token_and_returns_access_token(self):
        user = User.objects.create_user(email="person@example.com", full_name="Person")
        original = str(RefreshToken.for_user(user))
        self.client.cookies["eventora_refresh"] = original
        response = self.client.post("/api/v1/auth/token/refresh/", {}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertNotEqual(response.cookies["eventora_refresh"].value, original)

    def test_csrf_bootstrap_token_allows_cookie_refresh(self):
        user = User.objects.create_user(email="person@example.com", full_name="Person")
        refresh = str(RefreshToken.for_user(user))
        csrf_client = APIClient(enforce_csrf_checks=True)
        csrf_client.cookies["eventora_refresh"] = refresh
        rejected = csrf_client.post("/api/v1/auth/token/refresh/", {}, format="json")
        self.assertEqual(rejected.status_code, 403)
        bootstrap = csrf_client.get("/api/v1/auth/csrf/")
        accepted = csrf_client.post(
            "/api/v1/auth/token/refresh/", {}, format="json",
            HTTP_X_CSRFTOKEN=bootstrap.data["csrfToken"],
        )
        self.assertEqual(accepted.status_code, 200)

    def test_logout_invalidates_refresh_token(self):
        user = User.objects.create_user(email="person@example.com", full_name="Person")
        refresh = RefreshToken.for_user(user)
        original = str(refresh)
        self.client.cookies["eventora_refresh"] = original
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")
        response = self.client.post("/api/v1/auth/logout/", {}, format="json")
        self.assertEqual(response.status_code, 204)
        self.client.credentials()
        response = self.client.post("/api/v1/auth/token/refresh/", {}, format="json")
        self.assertEqual(response.status_code, 401)

    def test_password_registration_creates_account_with_safe_response(self):
        response = self.client.post("/api/v1/auth/register/", {
            "full_name": "New Customer", "email": "new@example.com", "password": "ValidPass123!", "role": "customer"
        }, format="json")
        self.assertEqual(response.status_code, 201)
        user = User.objects.get(email="new@example.com")
        self.assertTrue(user.check_password("ValidPass123!"))
        self.assertNotIn("password_hash", response.data["user"])

    def test_password_login_issues_tokens(self):
        user = User.objects.create(email="person@example.com", full_name="Person", role="customer", created_at=__import__("django.utils.timezone", fromlist=["now"]).now())
        user.set_password("ValidPass123!")
        user.save()
        response = self.client.post("/api/v1/auth/login/", {"email": user.email, "password": "ValidPass123!"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)

    def test_database_health_is_minimal_and_works(self):
        response = self.client.get("/api/health/database/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, {"status": "ok", "database": "available"})

    def test_mysql_foreign_keys_keep_existing_unsigned_user_id_type(self):
        mysql_connection = SimpleNamespace(vendor="mysql")
        self.assertEqual(User._meta.pk.db_type(mysql_connection), "bigint UNSIGNED AUTO_INCREMENT")
        self.assertEqual(User._meta.pk.rel_db_type(mysql_connection), "bigint UNSIGNED")

    @staticmethod
    def claims(**updates):
        now = int(__import__("time").time())
        claims = {
            "iss": "https://accounts.google.com",
            "sub": "google-sub-1",
            "email": "person@example.com",
            "email_verified": True,
            "name": "Person Example",
            "iat": now,
            "exp": now + 600,
            "aud": "test-web-client-id",
        }
        return {**claims, **updates}
