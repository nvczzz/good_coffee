import unicodedata
from django.db import models
from django.utils.text import slugify
from .category import Category, vietnamese_slugify


class ProductStatus(models.TextChoices):
    ACTIVE = 'ACTIVE', 'ACTIVE'
    INACTIVE = 'INACTIVE', 'INACTIVE'


class Product(models.Model):
    id = models.BigAutoField(primary_key=True)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='products',
        db_column='category_id',
    )
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, blank=True)
    description = models.TextField(blank=True, default='')
    price = models.DecimalField(max_digits=12, decimal_places=2)
    image_url = models.URLField(max_length=500, blank=True, default='')
    status = models.CharField(
        max_length=20,
        choices=ProductStatus.choices,
        default=ProductStatus.ACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = models.Manager()

    class Meta:
        db_table = 'products'
        verbose_name = 'Product'
        verbose_name_plural = 'Products'
        ordering = ['name']
        indexes = [
            models.Index(fields=['category'], name='idx_products_category_id'),
            models.Index(fields=['slug'], name='idx_products_slug'),
            models.Index(fields=['status'], name='idx_products_status'),
        ]

    def __str__(self):
        return f"{self.name} — {self.price} [{self.status}]"

    def save(self, *args, **kwargs):
        if self.pk:
            orig = Product.objects.filter(pk=self.pk).values('name', 'slug').first()
            if not orig or orig['name'] != self.name or not self.slug:
                self.slug = self._generate_unique_slug()
        else:
            if not self.slug:
                self.slug = self._generate_unique_slug()
        super().save(*args, **kwargs)

    def _generate_unique_slug(self):
        base_slug = vietnamese_slugify(self.name)
        if not base_slug:
            base_slug = f"product-{self.pk or 'new'}"
        slug = base_slug
        counter = 1
        qs = Product.objects.filter(slug=slug)
        if self.pk:
            qs = qs.exclude(pk=self.pk)
        while qs.exists():
            slug = f"{base_slug}-{counter}"
            counter += 1
            qs = Product.objects.filter(slug=slug)
            if self.pk:
                qs = qs.exclude(pk=self.pk)
        return slug
