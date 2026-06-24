from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = [
        ('super_admin', 'Super Admin'),
        ('admin', 'Admin'),
        ('guru', 'Guru'),
        ('manager', 'Manager'),
        ('priest', 'Priest'),
        ('volunteer', 'Volunteer'),
        ('accountant', 'Accountant'),
        ('devotee', 'Devotee'),
    ]

    email = models.EmailField(unique=True)
    display_name = models.CharField(max_length=150, blank=True)
    photo_url = models.URLField(blank=True, null=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='devotee')
    phone = models.CharField(max_length=20, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    class Meta:
        db_table = 'accounts_user'
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return f"{self.email} ({self.role})"
