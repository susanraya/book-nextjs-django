"""The application's URLs: one per path the approved API spec declares."""

from django.urls import path

from app.api.api import (
    auth_login,
    auth_logout,
    auth_me,
    auth_signup,
    shelves,
    shelves_by_shelf_id,
)

urlpatterns = [
    path("auth/signup", auth_signup, name="auth_signup"),
    path("auth/login", auth_login, name="auth_login"),
    path("auth/logout", auth_logout, name="auth_logout"),
    path("auth/me", auth_me, name="auth_me"),
    path("shelves", shelves, name="shelves"),
    path("shelves/<str:shelf_id>", shelves_by_shelf_id, name="shelves_by_shelf_id"),
]
