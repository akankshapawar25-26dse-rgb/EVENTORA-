from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.db import models


class UnsignedBigAutoField(models.BigAutoField):
    """Match the BIGINT UNSIGNED AUTO_INCREMENT keys in the supplied MySQL schema."""
    def db_type(self, connection):
        if connection.vendor == "mysql":
            return "bigint UNSIGNED AUTO_INCREMENT"
        return super().db_type(connection)

    def rel_db_type(self, connection):
        if connection.vendor == "mysql":
            return "bigint UNSIGNED"
        return super().rel_db_type(connection)


class UserManager(BaseUserManager):
    use_in_migrations = False

    def get_by_natural_key(self, username):
        return self.get(email__iexact=username)

    def create_user(self, email, full_name, role="customer", **extra_fields):
        if not email:
            raise ValueError("Email is required")
        from django.utils import timezone
        user = self.model(email=self.normalize_email(email), full_name=full_name, role=role, created_at=timezone.now(), **extra_fields)
        user.set_unusable_password()
        user.save(using=self._db)
        return user


class User(AbstractBaseUser):
    user_id = UnsignedBigAutoField(primary_key=True)
    full_name = models.CharField(max_length=120)
    email = models.EmailField(max_length=191, unique=True)
    password = models.CharField(max_length=255, db_column="password_hash")
    phone = models.CharField(max_length=20, null=True, blank=True)
    role = models.CharField(max_length=20, default="customer")
    city = models.CharField(max_length=80, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField()
    last_login = None

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name"]

    class Meta:
        managed = False
        db_table = "users"

    @property
    def is_staff(self):
        return self.role == "admin" and self.is_active

    def get_full_name(self):
        return self.full_name

    def get_short_name(self):
        return self.full_name.split(" ", 1)[0]


class GoogleIdentity(models.Model):
    google_identity_id = UnsignedBigAutoField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="google_identities")
    google_sub = models.CharField(max_length=255, unique=True)
    email_at_link = models.EmailField(max_length=191)
    linked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "google_identities"
        constraints = [models.UniqueConstraint(fields=["user"], name="one_google_identity_per_user")]


class Organizer(models.Model):
    organizer_id = UnsignedBigAutoField(primary_key=True)
    user = models.OneToOneField(User, db_column="user_id", on_delete=models.CASCADE, related_name="organizer_profile")
    organization_name = models.CharField(max_length=150)
    bio = models.TextField(null=True, blank=True)
    email = models.EmailField(max_length=191, null=True, blank=True)
    verified = models.BooleanField(default=False)

    class Meta:
        managed = False
        db_table = "organizers"
