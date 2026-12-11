"""Django models.

`manage.py migrate --run-syncdb` creates their tables; there are no migrations.
"""

from django.db import models


class User(models.Model):
    """An account: email plus a securely hashed password (never the raw value)."""

    email = models.EmailField(unique=True)
    password_hash = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.email


class SessionToken(models.Model):
    """An opaque, server-issued bearer token that keeps a user signed in."""

    token = models.CharField(max_length=64, unique=True, db_index=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="session_tokens")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.token
