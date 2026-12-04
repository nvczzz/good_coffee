import unicodedata
from django.db import models
from django.utils.text import slugify


def vietnamese_slugify(value):
    if not value:
        return ""
    value = str(value).replace('đ', 'd').replace('Đ', 'D')
    value = unicodedata.normalize('NFKD', value)
    value = ''.join([c for c in value if not unicodedata.combining(c)])
    return slugify(value)


class CategoryStatus(models.TextChoices):
    ACTIVE = 'ACTIVE', 'ACTIVE'
    INACTIVE = 'INACTIVE', 'INACTIVE'


class SluggedModelMixin:
    """Mixin dùng chung cho Category & Product để tự sinh slug tiếng Việt duy nhất khi lưu."""
    slug_prefix = 'item'

    def save(self, *args, **kwargs):
        model_cls = self.__class__
        if self.pk:
            orig = model_cls.objects.filter(pk=self.pk).values('name', 'slug').first()
            if not orig or orig['name'] != self.name or not self.slug:
                self.slug = self._generate_unique_slug()
        elif not self.slug:
            self.slug = self._generate_unique_slug()
        super().save(*args, **kwargs)

    def _generate_unique_slug(self):
        model_cls = self.__class__
        base_slug = vietnamese_slugify(self.name) or f"{self.slug_prefix}-{self.pk or 'new'}"
        slug = base_slug
        counter = 1
        while True:
            qs = model_cls.objects.filter(slug=slug)
            if self.pk:
                qs = qs.exclude(pk=self.pk)
            if not qs.exists():
                return slug
            slug = f"{base_slug}-{counter}"
            counter += 1


class Category(SluggedModelMixin, models.Model):
    slug_prefix = 'category'
    id = models.BigAutoField(primary_key=True)
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, blank=True)
    description = models.TextField(blank=True, default='')
    status = models.CharField(
        max_length=20,
        choices=CategoryStatus.choices,
        default=CategoryStatus.ACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = models.Manager()

    class Meta:
        db_table = 'categories'
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
        ordering = ['name']
        indexes = [
            models.Index(fields=['slug'], name='idx_categories_slug'),
            models.Index(fields=['status'], name='idx_categories_status'),
        ]

    def __str__(self):
        return f"{self.name} [{self.status}]"
