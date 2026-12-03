from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.utils.text import slugify
from .category import Category, vietnamese_slugify
from .user import User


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
    original_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    is_bestseller = models.BooleanField(default=False)
    is_new = models.BooleanField(default=False)
    image_url = models.URLField(max_length=500, blank=True, default='')
    status = models.CharField(
        max_length=20,
        choices=ProductStatus.choices,
        default=ProductStatus.ACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def is_on_sale(self):
        return self.original_price is not None and self.original_price > self.price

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


class ProductReview(models.Model):
    """Customer product rating and review."""

    id = models.BigAutoField(primary_key=True)
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='reviews',
        db_column='product_id',
    )
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='product_reviews',
        db_column='user_id',
    )
    reviewer_name = models.CharField(max_length=120)
    reviewer_phone = models.CharField(max_length=30, blank=True, default='')
    reviewer_email = models.EmailField(max_length=255, blank=True, default='')
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
    )
    comment = models.TextField()
    is_verified_purchase = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'product_reviews'
        verbose_name = 'Product Review'
        verbose_name_plural = 'Product Reviews'
        ordering = ['-created_at', '-id']
        indexes = [
            models.Index(fields=['product', '-created_at'], name='idx_reviews_product_time'),
        ]

    def __str__(self):
        return f"{self.reviewer_name} ({self.rating}★) on {self.product_id}"


class ReviewReply(models.Model):
    """Reply to a product review (from staff/admin or customers)."""

    id = models.BigAutoField(primary_key=True)
    review = models.ForeignKey(
        ProductReview,
        on_delete=models.CASCADE,
        related_name='replies',
        db_column='review_id',
    )
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='review_replies',
        db_column='user_id',
    )
    author_name = models.CharField(max_length=120)
    is_staff_reply = models.BooleanField(default=False)
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'review_replies'
        verbose_name = 'Review Reply'
        verbose_name_plural = 'Review Replies'
        ordering = ['created_at', 'id']
        indexes = [
            models.Index(fields=['review', 'created_at'], name='idx_replies_review_time'),
        ]

    def __str__(self):
        return f"Reply by {self.author_name} on Review #{self.review_id}"
