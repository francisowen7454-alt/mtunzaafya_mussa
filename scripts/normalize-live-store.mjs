const base = 'https://mtunzaafya.lioran.site';

function clean(value) {
  if (typeof value === 'string') {
    return value
      .replaceAll('â€”', ' - ')
      .replaceAll('â€“', ' - ')
      .replaceAll('Â', '')
      .replaceAll('�', '');
  }
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, clean(child)]));
  }
  return value;
}

async function put(path, body) {
  const response = await fetch(base + path, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
}

const storeResponse = await fetch(base + '/api/store', { cache: 'no-store' });
if (!storeResponse.ok) throw new Error(`store: ${storeResponse.status}`);

const store = clean(await storeResponse.json());
for (const product of store.products || []) {
  if (product.id === 'kisukari-1') {
    product.name = 'Kisukari - Bidhaa 3';
  } else if (product.id === 'kisukari-2') {
    product.name = 'Kisukari - Bidhaa 5';
  } else if (product.id === 'kisukari-3') {
    product.name = 'Kisukari - Bidhaa 6';
  }
}

await put('/api/products', { products: store.products });
await put('/api/testimonials', { categoryTestimonials: store.categoryTestimonials });
await put('/api/payment', { paymentConfig: store.paymentConfig });
await put('/api/admin-profile', { adminProfile: store.adminProfile });
await put('/api/center-content', { centerContent: store.centerContent });

console.log('Cleaned live Turso store text');
