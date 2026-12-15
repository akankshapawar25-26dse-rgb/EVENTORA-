import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models
import accounts.models


class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="User",
            fields=[
                ("user_id", accounts.models.UnsignedBigAutoField(primary_key=True, serialize=False)),
                ("full_name", models.CharField(max_length=120)),
                ("email", models.EmailField(max_length=191, unique=True)),
                ("password", models.CharField(db_column="password_hash", max_length=255)),
                ("phone", models.CharField(blank=True, max_length=20, null=True)),
                ("role", models.CharField(default="customer", max_length=20)),
                ("city", models.CharField(blank=True, max_length=80, null=True)),
                ("is_active", models.BooleanField(default=True)),
                ("created_at", models.DateTimeField()),
            ],
            options={"db_table": "users", "managed": False},
        ),
        migrations.CreateModel(
            name="Organizer",
            fields=[
                ("organizer_id", accounts.models.UnsignedBigAutoField(primary_key=True, serialize=False)),
                ("organization_name", models.CharField(max_length=150)),
                ("bio", models.TextField(blank=True, null=True)),
                ("email", models.EmailField(blank=True, max_length=191, null=True)),
                ("verified", models.BooleanField(default=False)),
                ("user", models.OneToOneField(db_column="user_id", on_delete=django.db.models.deletion.CASCADE, related_name="organizer_profile", to=settings.AUTH_USER_MODEL)),
            ],
            options={"db_table": "organizers", "managed": False},
        ),
        migrations.CreateModel(
            name="GoogleIdentity",
            fields=[
                ("google_identity_id", accounts.models.UnsignedBigAutoField(primary_key=True, serialize=False)),
                ("google_sub", models.CharField(max_length=255, unique=True)),
                ("email_at_link", models.EmailField(max_length=191)),
                ("linked_at", models.DateTimeField(auto_now_add=True)),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="google_identities", to=settings.AUTH_USER_MODEL)),
            ],
            options={"db_table": "google_identities"},
        ),
        migrations.AddConstraint(
            model_name="googleidentity",
            constraint=models.UniqueConstraint(fields=("user",), name="one_google_identity_per_user"),
        ),
    ]
