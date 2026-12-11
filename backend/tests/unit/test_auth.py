"""Unit tests for app.auth, the logic behind POST /auth/login."""

import pytest

from app import auth, auth_service
from app.errors import SIGN_IN_FAILED
from app.models import SessionToken


@pytest.mark.django_db
def test_ac005_signs_in_with_correct_credentials_and_starts_a_session():
    auth_service.signup("alice@example.com", "Secret123!")

    user, token = auth.login("alice@example.com", "Secret123!")

    assert user.email == "alice@example.com"
    assert SessionToken.objects.filter(token=token, user=user).exists()
    assert len(token) >= 32


@pytest.mark.django_db
def test_ac005_login_is_case_insensitive_on_email():
    auth_service.signup("Alice@Example.com", "Secret123!")

    user, token = auth.login("alice@example.com", "Secret123!")

    assert SessionToken.objects.filter(token=token, user=user).exists()


@pytest.mark.django_db
def test_ac006_rejects_an_unregistered_email_with_a_generic_message():
    with pytest.raises(auth.LoginError) as excinfo:
        auth.login("ghost@example.com", "AnyPass1!")

    assert excinfo.value.error_code is SIGN_IN_FAILED
    assert not SessionToken.objects.exists()


@pytest.mark.django_db
def test_ac006_rejects_a_wrong_password_with_a_generic_message():
    auth_service.signup("bob@example.com", "Correct123!")
    sessions_before = SessionToken.objects.count()

    with pytest.raises(auth.LoginError) as excinfo:
        auth.login("bob@example.com", "WrongPass1!")

    assert excinfo.value.error_code is SIGN_IN_FAILED
    assert SessionToken.objects.count() == sessions_before


@pytest.mark.django_db
def test_ac006_same_message_for_wrong_password_and_unregistered_email():
    auth_service.signup("carol@example.com", "Correct123!")

    with pytest.raises(auth.LoginError) as wrong_password:
        auth.login("carol@example.com", "WrongPass1!")

    with pytest.raises(auth.LoginError) as unregistered:
        auth.login("nobody@example.com", "WrongPass1!")

    assert wrong_password.value.message == unregistered.value.message
    assert wrong_password.value.error_code is unregistered.value.error_code is SIGN_IN_FAILED


@pytest.mark.django_db
def test_ac006_rejects_a_missing_email():
    with pytest.raises(auth.LoginError) as excinfo:
        auth.login(None, "SomePass1!")

    assert excinfo.value.error_code is SIGN_IN_FAILED


@pytest.mark.django_db
def test_ac006_rejects_a_missing_password():
    auth_service.signup("dana@example.com", "Correct123!")

    with pytest.raises(auth.LoginError) as excinfo:
        auth.login("dana@example.com", "")

    assert excinfo.value.error_code is SIGN_IN_FAILED
