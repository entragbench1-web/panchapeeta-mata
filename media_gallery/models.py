from django.db import models
from django.conf import settings


class MediaPost(models.Model):
    CATEGORY_CHOICES = [
        ('activity', 'Activity'),
        ('photo', 'Photo'),
        ('video', 'Video'),
        ('message', 'Message'),
        ('festival', 'Festival'),
        ('announcement', 'Announcement'),
    ]

    title = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    media_urls = models.JSONField(default=list)   # list of image/media URLs
    video_url = models.URLField(blank=True, null=True)
    likes = models.IntegerField(default=0)
    is_live = models.BooleanField(default=False, null=True, blank=True)
    location = models.CharField(max_length=300, blank=True, null=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='media_posts',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'media_posts'
        ordering = ['-created_at']
        verbose_name = 'Media Post'
        verbose_name_plural = 'Media Posts'

    def __str__(self):
        return f"{self.title} ({self.category})"
