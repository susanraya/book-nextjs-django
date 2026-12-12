"""Unit tests for app.shelf_service, the logic behind GET/POST /shelves."""

import pytest

from app import shelf_service
from app.errors import SHELF_NAME_TAKEN, VALIDATION_ERROR
from app.models import Shelf, User


@pytest.fixture
def user() -> User:
    return User.objects.create(email="mia@example.com", password_hash="hashed")


@pytest.mark.django_db
def test_ac019_creates_a_shelf_with_a_valid_unique_name(user: User):
    shelf = shelf_service.create_shelf(user, "Fiction")

    assert shelf.name == "Fiction"
    assert Shelf.objects.filter(user=user, name="Fiction").exists()


@pytest.mark.django_db
def test_ac019_new_shelf_appears_in_the_users_list(user: User):
    shelf_service.create_shelf(user, "Fiction")

    shelves = shelf_service.list_shelves(user)

    assert [s.name for s in shelves] == ["Fiction"]


@pytest.mark.django_db
def test_ac019_list_only_returns_the_signed_in_users_shelves(user: User):
    other = User.objects.create(email="other@example.com", password_hash="hashed")
    shelf_service.create_shelf(other, "Other Shelf")
    shelf_service.create_shelf(user, "Mine")

    shelves = shelf_service.list_shelves(user)

    assert [s.name for s in shelves] == ["Mine"]


@pytest.mark.django_db
def test_ac020_rejects_an_empty_name(user: User):
    with pytest.raises(shelf_service.ShelfError) as excinfo:
        shelf_service.create_shelf(user, "")

    assert excinfo.value.error_code is VALIDATION_ERROR
    assert not Shelf.objects.exists()


@pytest.mark.django_db
def test_ac020_rejects_a_name_of_only_whitespace(user: User):
    with pytest.raises(shelf_service.ShelfError) as excinfo:
        shelf_service.create_shelf(user, "   ")

    assert excinfo.value.error_code is VALIDATION_ERROR
    assert not Shelf.objects.exists()


@pytest.mark.django_db
def test_ac020_rejects_a_name_over_100_characters(user: User):
    with pytest.raises(shelf_service.ShelfError) as excinfo:
        shelf_service.create_shelf(user, "A" * 101)

    assert excinfo.value.error_code is VALIDATION_ERROR
    assert not Shelf.objects.exists()


@pytest.mark.django_db
def test_ac020_accepts_a_name_of_exactly_100_characters(user: User):
    shelf = shelf_service.create_shelf(user, "A" * 100)

    assert shelf.name == "A" * 100


@pytest.mark.django_db
def test_ac020_rejects_a_missing_name(user: User):
    with pytest.raises(shelf_service.ShelfError) as excinfo:
        shelf_service.create_shelf(user, None)

    assert excinfo.value.error_code is VALIDATION_ERROR
    assert not Shelf.objects.exists()


@pytest.mark.django_db
def test_ac021_rejects_a_duplicate_name_for_the_same_user(user: User):
    shelf_service.create_shelf(user, "Classics")

    with pytest.raises(shelf_service.ShelfError) as excinfo:
        shelf_service.create_shelf(user, "Classics")

    assert excinfo.value.error_code is SHELF_NAME_TAKEN
    assert Shelf.objects.filter(user=user, name="Classics").count() == 1


@pytest.mark.django_db
def test_ac021_rejects_a_duplicate_name_case_insensitively(user: User):
    shelf_service.create_shelf(user, "Classics")

    with pytest.raises(shelf_service.ShelfError) as excinfo:
        shelf_service.create_shelf(user, "classics")

    assert excinfo.value.error_code is SHELF_NAME_TAKEN


@pytest.mark.django_db
def test_ac021_different_users_can_use_the_same_shelf_name(user: User):
    other = User.objects.create(email="other@example.com", password_hash="hashed")
    shelf_service.create_shelf(user, "Classics")

    shelf = shelf_service.create_shelf(other, "Classics")

    assert shelf.name == "Classics"
