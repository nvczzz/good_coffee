/**
 * Frontend Model Definitions & Type Shapes for Cafe AI Ordering System
 * Matches backend REST API contract (docs/api.md)
 */

/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} name
 * @property {string} email
 * @property {'CUSTOMER'|'ADMIN'} role
 * @property {'ACTIVE'|'INACTIVE'|'BLOCKED'} status
 * @property {boolean} is_staff
 * @property {string} created_at
 */

/**
 * @typedef {Object} Category
 * @property {number} id
 * @property {string} name
 * @property {string} slug
 * @property {string} description
 * @property {'ACTIVE'|'INACTIVE'} status
 * @property {string} created_at
 */

/**
 * @typedef {Object} Product
 * @property {number} id
 * @property {number} category_id
 * @property {Category} [category]
 * @property {string} name
 * @property {string} slug
 * @property {string} description
 * @property {string} price - Decimal string representation (e.g. "35000.00")
 * @property {string} image_url
 * @property {'ACTIVE'|'INACTIVE'} status
 * @property {string} created_at
 */

/**
 * @typedef {Object} CartItem
 * @property {number} id
 * @property {number} cart_id
 * @property {number} product_id
 * @property {Product} product
 * @property {number} quantity
 * @property {string} subtotal
 */

/**
 * @typedef {Object} Cart
 * @property {number} id
 * @property {number} user_id
 * @property {CartItem[]} items
 */

/**
 * @typedef {Object} OrderItem
 * @property {number} id
 * @property {number} order_id
 * @property {number|null} product_id
 * @property {string} product_name - Historical snapshot
 * @property {string} unit_price - Historical price snapshot
 * @property {number} quantity
 * @property {string} subtotal
 */

/**
 * @typedef {Object} Order
 * @property {number} id
 * @property {number} user_id
 * @property {'PENDING'|'CONFIRMED'|'PREPARING'|'READY'|'COMPLETED'|'CANCELLED'} status
 * @property {string} subtotal
 * @property {string} discount
 * @property {string} shipping_fee
 * @property {string} total_amount
 * @property {string} customer_name
 * @property {string} customer_phone
 * @property {string} customer_address
 * @property {string} note
 * @property {OrderItem[]} items
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} Payment
 * @property {number} id
 * @property {number} order_id
 * @property {string} amount
 * @property {'COD'|'BANK_TRANSFER'|'ONLINE'} method
 * @property {'PENDING'|'PROCESSING'|'PAID'|'FAILED'|'CANCELLED'|'REFUNDED'} status
 * @property {string|null} transaction_reference
 * @property {string|null} paid_at
 * @property {string} created_at
 */

/**
 * @typedef {Object} ApiError
 * @property {string} code
 * @property {string} message
 * @property {Object} [details]
 */

export const RoleChoices = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
};

export const OrderStatuses = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PREPARING: 'PREPARING',
  READY: 'READY',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

export const PaymentMethods = {
  COD: 'COD',
  BANK_TRANSFER: 'BANK_TRANSFER',
  ONLINE: 'ONLINE',
};

export const PaymentStatuses = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  PAID: 'PAID',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
};
