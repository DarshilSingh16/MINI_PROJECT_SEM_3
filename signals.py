"""Signal handlers for the users app.

When a new ``User`` instance is created we automatically create a set of
default expense/income categories.  The list follows the UI specification
(Food, Shopping, Transportation, Entertainment, Education, Bills, Healthcare,
Rent, Others).
"""

from django.db.models.signals import post_save
from django.dispatch import receiver
from django.conf import settings

from .models import User
from api.models import Category

DEFAULT_CATEGORIES = [
    "Food",
    "Shopping",
    "Transportation",
    "Entertainment",
    "Education",
    "Bills",
    "Healthcare",
    "Rent",
    "Others",
]

@receiver(post_save, sender=User)
def create_default_categories(sender, instance: User, created: bool, **kwargs):
    """Create a baseline set of categories for every newly‑registered user.

    The signal is idempotent – if categories already exist for the user we skip
    creation.
    """
    if not created:
        return
    existing = Category.objects.filter(user=instance).exists()
    if existing:
        return
    Category.objects.bulk_create([
        Category(user=instance, name=name) for name in DEFAULT_CATEGORIES
    ])
