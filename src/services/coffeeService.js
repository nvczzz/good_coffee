import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { MOCK_CATEGORIES, MOCK_PRODUCTS, MOCK_TABLES, MOCK_TOPPINGS } from '../lib/mockData';

// Helper for LocalStorage fallback data store
const getStorageItem = (key, fallback) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    return fallback;
  }
};

const setStorageItem = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('LocalStorage write error:', e);
  }
};

// Initialize fallback local storage if needed
if (!localStorage.getItem('coffee_products')) {
  setStorageItem('coffee_products', MOCK_PRODUCTS);
}
if (!localStorage.getItem('coffee_categories')) {
  setStorageItem('coffee_categories', MOCK_CATEGORIES);
}
if (!localStorage.getItem('coffee_tables')) {
  setStorageItem('coffee_tables', MOCK_TABLES);
}
if (!localStorage.getItem('coffee_toppings')) {
  setStorageItem('coffee_toppings', MOCK_TOPPINGS);
}
if (!localStorage.getItem('coffee_orders')) {
  setStorageItem('coffee_orders', []);
}

// -------------------------------------------------------------
// CATEGORIES
// -------------------------------------------------------------
export const fetchCategories = async () => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) throw error;
    return data;
  }
  return getStorageItem('coffee_categories', MOCK_CATEGORIES);
};

export const createCategory = async (categoryData) => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('categories')
      .insert([categoryData])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const categories = getStorageItem('coffee_categories', MOCK_CATEGORIES);
  const newCat = {
    id: `cat-${Date.now()}`,
    ...categoryData,
    created_at: new Date().toISOString(),
  };
  setStorageItem('coffee_categories', [newCat, ...categories]);
  return newCat;
};

// -------------------------------------------------------------
// PRODUCTS
// -------------------------------------------------------------
export const fetchProducts = async () => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(id, name, slug)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }
  return getStorageItem('coffee_products', MOCK_PRODUCTS);
};

export const fetchProductById = async (id) => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(id, name, slug)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  }
  const products = getStorageItem('coffee_products', MOCK_PRODUCTS);
  const product = products.find((p) => String(p.id) === String(id));
  if (!product) throw new Error('Sản phẩm không tồn tại');
  return product;
};

export const createProduct = async (productData) => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('products')
      .insert([productData])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const products = getStorageItem('coffee_products', MOCK_PRODUCTS);
  const newProduct = {
    id: `p-${Date.now()}`,
    ...productData,
    created_at: new Date().toISOString(),
  };
  setStorageItem('coffee_products', [newProduct, ...products]);
  return newProduct;
};

export const updateProduct = async (id, updateData) => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const products = getStorageItem('coffee_products', MOCK_PRODUCTS);
  const updated = products.map((p) => (String(p.id) === String(id) ? { ...p, ...updateData } : p));
  setStorageItem('coffee_products', updated);
  return updated.find((p) => String(p.id) === String(id));
};

export const deleteProduct = async (id) => {
  if (isSupabaseConfigured()) {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
  const products = getStorageItem('coffee_products', MOCK_PRODUCTS);
  const filtered = products.filter((p) => String(p.id) !== String(id));
  setStorageItem('coffee_products', filtered);
  return true;
};

// -------------------------------------------------------------
// TOPPINGS
// -------------------------------------------------------------
export const fetchToppings = async () => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase.from('toppings').select('*').eq('is_available', true);
    if (error) throw error;
    return data;
  }
  return getStorageItem('coffee_toppings', MOCK_TOPPINGS);
};

// -------------------------------------------------------------
// TABLES
// -------------------------------------------------------------
export const fetchTables = async () => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('tables')
      .select('*')
      .order('table_number', { ascending: true });
    if (error) throw error;
    return data;
  }
  return getStorageItem('coffee_tables', MOCK_TABLES);
};

export const updateTableStatus = async (tableId, status) => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('tables')
      .update({ status })
      .eq('id', tableId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const tables = getStorageItem('coffee_tables', MOCK_TABLES);
  const updated = tables.map((t) => (String(t.id) === String(tableId) ? { ...t, status } : t));
  setStorageItem('coffee_tables', updated);
  return updated.find((t) => String(t.id) === String(tableId));
};

export const createTable = async (tableNumber) => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('tables')
      .insert([{ table_number: Number(tableNumber), status: 'empty' }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const tables = getStorageItem('coffee_tables', MOCK_TABLES);
  const newTable = {
    id: `table-id-${Date.now()}`,
    table_number: Number(tableNumber),
    status: 'empty',
  };
  setStorageItem('coffee_tables', [...tables, newTable]);
  return newTable;
};

// -------------------------------------------------------------
// ORDERS & CHECKOUT (Server verification pattern)
// -------------------------------------------------------------
export const createOrder = async ({ tableId, tableNumber, customerName, customerPhone, note, cartItems }) => {
  if (!cartItems || cartItems.length === 0) {
    throw new Error('Giỏ hàng trống!');
  }
  if (!tableNumber) {
    throw new Error('Chưa chọn bàn phục vụ!');
  }

  // Verification step: recalculate total from database products
  const products = await fetchProducts();
  const toppings = await fetchToppings();

  let subtotal = 0;
  const verifiedOrderItems = cartItems.map((item) => {
    const dbProduct = products.find((p) => String(p.id) === String(item.product_id));
    if (!dbProduct) {
      throw new Error(`Sản phẩm "${item.name}" không còn tồn tại!`);
    }
    if (!dbProduct.is_available) {
      throw new Error(`Sản phẩm "${dbProduct.name}" hiện đã hết hàng!`);
    }

    // Size adjustment check
    let sizeAdj = 0;
    if (item.size === 'M') sizeAdj = 5000;
    if (item.size === 'L') sizeAdj = 10000;

    // Toppings check
    let toppingsCost = 0;
    const itemToppings = item.toppings || [];
    itemToppings.forEach((top) => {
      const dbTop = toppings.find((t) => String(t.name) === String(top.name));
      toppingsCost += dbTop ? Number(dbTop.price) : Number(top.price || 0);
    });

    const unitPrice = Number(dbProduct.price) + sizeAdj + toppingsCost;
    const itemSubtotal = unitPrice * item.quantity;
    subtotal += itemSubtotal;

    return {
      product_id: dbProduct.id,
      product_name: dbProduct.name,
      size: item.size || 'M',
      unit_price: unitPrice,
      quantity: item.quantity,
      subtotal: itemSubtotal,
      toppings_info: itemToppings,
    };
  });

  const serviceFee = 0;
  const total = subtotal + serviceFee;

  if (isSupabaseConfigured()) {
    // Insert order in Supabase
    const { data: orderData, error: orderErr } = await supabase
      .from('orders')
      .insert([
        {
          table_id: tableId || null,
          table_number: Number(tableNumber),
          customer_name: customerName || 'Khách tại bàn',
          customer_phone: customerPhone || null,
          note: note || '',
          subtotal,
          service_fee: serviceFee,
          total,
          status: 'pending',
        },
      ])
      .select()
      .single();

    if (orderErr) throw orderErr;

    // Insert order_items
    const orderItemsToInsert = verifiedOrderItems.map((item) => ({
      ...item,
      order_id: orderData.id,
    }));

    const { error: itemsErr } = await supabase.from('order_items').insert(orderItemsToInsert);
    if (itemsErr) throw itemsErr;

    // Update table status to occupied
    if (tableId) {
      await supabase.from('tables').update({ status: 'occupied' }).eq('id', tableId);
    }

    return orderData;
  }

  // Fallback Local Storage order creation
  const orders = getStorageItem('coffee_orders', []);
  const newOrder = {
    id: `ord-${Date.now()}`,
    table_id: tableId || null,
    table_number: Number(tableNumber),
    customer_name: customerName || 'Khách tại bàn',
    customer_phone: customerPhone || null,
    note: note || '',
    subtotal,
    service_fee: serviceFee,
    total,
    status: 'pending',
    created_at: new Date().toISOString(),
    items: verifiedOrderItems,
  };

  setStorageItem('coffee_orders', [newOrder, ...orders]);
  return newOrder;
};

export const fetchOrderById = async (orderId) => {
  if (isSupabaseConfigured()) {
    const { data: orderData, error: orderErr } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();
    if (orderErr) throw orderErr;

    const { data: itemsData, error: itemsErr } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderId);
    if (itemsErr) throw itemsErr;

    return { ...orderData, items: itemsData };
  }

  const orders = getStorageItem('coffee_orders', []);
  const order = orders.find((o) => String(o.id) === String(orderId));
  if (!order) throw new Error('Không tìm thấy đơn hàng!');
  return order;
};

export const fetchOrders = async () => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }
  return getStorageItem('coffee_orders', []);
};

export const updateOrderStatus = async (orderId, newStatus) => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId)
      .select()
      .single();
    if (error) throw error;

    // Trigger custom window event for Realtime fallback dispatch
    window.dispatchEvent(new CustomEvent(`order_status_update_${orderId}`, { detail: data }));
    return data;
  }

  const orders = getStorageItem('coffee_orders', []);
  const updated = orders.map((o) => (String(o.id) === String(orderId) ? { ...o, status: newStatus } : o));
  setStorageItem('coffee_orders', updated);

  const updatedOrder = updated.find((o) => String(o.id) === String(orderId));
  window.dispatchEvent(new CustomEvent(`order_status_update_${orderId}`, { detail: updatedOrder }));
  return updatedOrder;
};

// -------------------------------------------------------------
// IMAGE UPLOAD (Supabase Storage)
// -------------------------------------------------------------
export const uploadProductImage = async (file) => {
  if (isSupabaseConfigured()) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}-${Date.now()}.${fileExt}`;
    const filePath = `products/${fileName}`;

    const { error: uploadError } = await supabase.storage.from('coffee-images').upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from('coffee-images').getPublicUrl(filePath);
    return data.publicUrl;
  }
  // Data URL fallback for local demonstration
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
};
