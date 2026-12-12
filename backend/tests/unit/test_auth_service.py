"""Unit tests for app.auth_service, the logic behind POST /auth/signup."""

import pytest
from django.contrib.auth.hashers import check_password

from app import auth_service
from app.errors import EMAIL_ALREADY_REGISTERED, VALIDATION_ERROR
from app.models import SessionToken, User


@pytest.mark.django_db
def test_ac001_creates_account_with_hashed_password_and_signs_in():
    user, token = auth_service.signup("alice.new@example.com", "Str0ngP@ss1")

    stored = User.objects.get(pk=user.pk)
    assert stored.email == "alice.new@example.com"
    # The password is never stored readable, only as a hash that still verifies.
    assert stored.password_hash != "Str0ngP@ss1"
    assert check_password("Str0ngP@ss1", stored.password_hash)

    # A session was created and the token returned belongs to it.
    assert SessionToken.objects.filter(token=token, user=stored).exists()


@pytest.mark.django_db
def test_ac001_session_token_is_opaque_and_unique_per_call():
    _, token_one = auth_service.signup("one@example.com", "Str0ngP@ss1")
    _, token_two = auth_service.signup("two@example.com", "Str0ngP@ss1")

    assert token_one != token_two
    assert len(token_one) >= 32


@pytest.mark.django_db
def test_ac002_rejects_an_already_registered_email():
    auth_service.signup("carol.exists@example.com", "ExistingPass1!")

    with pytest.raises(auth_service.SignupError) as excinfo:
        auth_service.signup("carol.exists@example.com", "NewAttempt2!")

    assert excinfo.value.error_code is EMAIL_ALREADY_REGISTERED
    assert User.objects.filter(email="carol.exists@example.com").count() == 1


@pytest.mark.django_db
def test_ac002_rejects_duplicate_email_case_insensitively():
    auth_service.signup("Carol.Exists@example.com", "ExistingPass1!")

    with pytest.raises(auth_service.SignupError) as excinfo:
        auth_service.signup("carol.exists@example.com", "NewAttempt2!")

    assert excinfo.value.error_code is EMAIL_ALREADY_REGISTERED


@pytest.mark.django_db
def test_ac003_rejects_a_malformed_email():
    with pytest.raises(auth_service.SignupError) as excinfo:
        auth_service.signup("not-an-email", "Valid1Pass!")

    assert excinfo.value.error_code is VALIDATION_ERROR
    assert not User.objects.exists()


@pytest.mark.django_db
def test_ac003_rejects_a_missing_password():
    with pytest.raises(auth_service.SignupError) as excinfo:
        auth_service.signup("eric.nopass@example.com", "")

    assert excinfo.value.error_code is VALIDATION_ERROR
    assert not User.objects.exists()


@pytest.mark.django_db
def test_ac003_rejects_a_missing_email():
    with pytest.raises(auth_service.SignupError) as excinfo:
        auth_service.signup(None, "ValidPass7!")

    assert excinfo.value.error_code is VALIDATION_ERROR
    assert not User.objects.exists()


@pytest.mark.django_db
def test_ac004_account_is_usable_immediately_with_no_verification_flag():
    user, token = auth_service.signup("henry.instant@example.com", "QuickUse5!")

    # No verification step exists: the account and its session are already active.
    assert not hasattr(user, "is_verified")
    assert SessionToken.objects.filter(token=token, user=user).exists()
