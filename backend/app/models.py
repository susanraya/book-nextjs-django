"""Django models.

`manage.py migrate --run-syncdb` creates their tables; there are no migrations.
"""

from django.db import models


class User(models.Model):
    """An account: email plus a securely hashed password (never the raw value)."""

    email = models.EmailField(unique=True)
    password_hash = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    # DRF's IsAuthenticated permission reads this off request.user; this model
    # is never returned unless BearerTokenAuthentication has already verified
    # a live session, so an instance of it is always "authenticated".
    is_authenticated = True

    def __str__(self) -> str:
        return self.email


class SessionToken(models.Model):
    """An opaque, server-issued bearer token that keeps a user signed in.

    `last_used_at` tracks activity: it is stamped at creation and refreshed on
    every authenticated request, so a session that goes quiet for longer than
    SESSION_TIMEOUT_MINUTES (NFR-003) can be told apart from an active one.
    Signing out deletes the row outright, which revokes it permanently.
    """

    token = models.CharField(max_length=64, unique=True, db_index=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="session_tokens")
    created_at = models.DateTimeField(auto_now_add=True)
    last_used_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.token


class Shelf(models.Model):
    """A named collection of books owned by a user.

    Names are unique per user (case-insensitive uniqueness is enforced in
    app.shelf_service, since SQLite's unique constraint is case-sensitive).
    """

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="shelves")
    name = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "name")
        ordering = ["id"]

    def __str__(self) -> str:
        return self.name


class Book(models.Model):
    """A book on a shelf.

    Deleting the shelf deletes every book it contains (on_delete=CASCADE).
    """

    shelf = models.ForeignKey(Shelf, on_delete=models.CASCADE, related_name="books")
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=200)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self) -> str:
        return self.title
