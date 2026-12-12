"""Unit tests for app.shelf_service.delete_shelf, the logic behind DELETE /shelves/{shelf_id}."""

import pytest

from app import shelf_service
from app.errors import SHELF_NOT_FOUND
from app.models import Book, Shelf, User


@pytest.fixture
def user() -> User:
    return User.objects.create(email="mia@example.com", password_hash="hashed")


@pytest.mark.django_db
def test_ac025_deletes_the_shelf(user: User):
    shelf = shelf_service.create_shelf(user, "Sci-Fi")

    shelf_service.delete_shelf(user, shelf.id)

    assert not Shelf.objects.filter(id=shelf.id).exists()


@pytest.mark.django_db
def test_ac025_deletes_all_books_the_shelf_contains(user: User):
    shelf = shelf_service.create_shelf(user, "Sci-Fi")
    Book.objects.create(shelf=shelf, title="Dune", author="Frank Herbert")
    Book.objects.create(shelf=shelf, title="Foundation", author="Isaac Asimov")

    shelf_service.delete_shelf(user, shelf.id)

    assert not Book.objects.filter(shelf_id=shelf.id).exists()


@pytest.mark.django_db
def test_ac025_rejects_deleting_another_users_shelf(user: User):
    other = User.objects.create(email="other@example.com", password_hash="hashed")
    shelf = shelf_service.create_shelf(other, "Carol's Shelf")

    with pytest.raises(shelf_service.ShelfError) as excinfo:
        shelf_service.delete_shelf(user, shelf.id)

    assert excinfo.value.error_code is SHELF_NOT_FOUND
    assert Shelf.objects.filter(id=shelf.id).exists()


@pytest.mark.django_db
def test_ac025_rejects_an_unknown_shelf_id(user: User):
    with pytest.raises(shelf_service.ShelfError) as excinfo:
        shelf_service.delete_shelf(user, 999999)

    assert excinfo.value.error_code is SHELF_NOT_FOUND


@pytest.mark.django_db
def test_ac025_rejects_a_non_numeric_shelf_id(user: User):
    with pytest.raises(shelf_service.ShelfError) as excinfo:
        shelf_service.delete_shelf(user, "not-an-id")

    assert excinfo.value.error_code is SHELF_NOT_FOUND


@pytest.mark.django_db
def test_ac026_deleted_shelf_no_longer_appears_in_the_list(user: User):
    kept = shelf_service.create_shelf(user, "Travel")
    shelf = shelf_service.create_shelf(user, "Cookbooks")

    shelf_service.delete_shelf(user, shelf.id)

    assert [s.name for s in shelf_service.list_shelves(user)] == [kept.name]


@pytest.mark.django_db
def test_ac026_deleting_an_already_deleted_shelf_fails(user: User):
    shelf = shelf_service.create_shelf(user, "Poetry")
    shelf_service.delete_shelf(user, shelf.id)

    with pytest.raises(shelf_service.ShelfError) as excinfo:
        shelf_service.delete_shelf(user, shelf.id)

    assert excinfo.value.error_code is SHELF_NOT_FOUND
