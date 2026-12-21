import Product from '../models/Product.js';
import { isDbConnected } from '../config/db.js';
import { categories, products as catalogProducts } from '../data/catalogData.js';

const mapProduct = (p) => ({
  id: p.productId || p.id,
  productId: p.productId || p.id,
  name: p.name,
  category: p.category,
  price: p.price,
  image: p.image,
  description: p.description,
  inStock: p.inStock !== false,
  featured: Boolean(p.featured)
});

export async function seedCatalogIfEmpty() {
  if (!isDbConnected()) return;
  try {
    const ops = catalogProducts.map((item) => ({
      updateOne: {
        filter: { productId: item.productId },
        update: {
          $set: {
            name: item.name,
            category: item.category,
            price: item.price,
            image: item.image,
            description: item.description,
            inStock: item.inStock,
            featured: item.featured
          }
        },
        upsert: true
      }
    }));
    await Product.bulkWrite(ops);
    console.log(`Synced ${catalogProducts.length} catalog products in MongoDB.`);
  } catch (err) {
    console.warn('Catalog seed skipped:', err.message);
  }
}

export function getCategories(_req, res) {
  return res.json({ categories });
}

export async function getProducts(req, res) {
  try {
    const { category = 'All', search = '', sort = 'featured' } = req.query;
    const queryText = String(search).trim().toLowerCase();

    let items;
    if (isDbConnected()) {
      const filter = {};
      if (category && category !== 'All') filter.category = category;
      if (queryText) {
        filter.$or = [
          { name: { $regex: queryText, $options: 'i' } },
          { category: { $regex: queryText, $options: 'i' } },
          { description: { $regex: queryText, $options: 'i' } }
        ];
      }

      let dbQuery = Product.find(filter);
      if (sort === 'low') dbQuery = dbQuery.sort({ price: 1 });
      else if (sort === 'high') dbQuery = dbQuery.sort({ price: -1 });
      else dbQuery = dbQuery.sort({ featured: -1, createdAt: 1 });

      const docs = await dbQuery.lean();
      items = docs.map(mapProduct);
    } else {
      items = catalogProducts
        .filter((p) => {
          const matchCategory = !category || category === 'All' || p.category === category;
          const matchSearch =
            !queryText ||
            `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(queryText);
          return matchCategory && matchSearch;
        })
        .map(mapProduct);

      if (sort === 'low') items.sort((a, b) => a.price - b.price);
      else if (sort === 'high') items.sort((a, b) => b.price - a.price);
    }

    return res.json({ products: items, total: items.length });
  } catch {
    return res.status(500).json({ message: 'Unable to fetch products.' });
  }
}

export async function getProductById(req, res) {
  try {
    const { id } = req.params;
    let item;

    if (isDbConnected()) {
      item = await Product.findOne({ productId: id }).lean();
    } else {
      item = catalogProducts.find((p) => p.id === id);
    }

    if (!item) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    return res.json({ product: mapProduct(item) });
  } catch {
    return res.status(500).json({ message: 'Unable to fetch product details.' });
  }
}
