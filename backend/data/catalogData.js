import { productsData } from './productsData.js';

export const categories = [
  { name: 'Necklace', title: 'Necklaces & Pendants', image: '/images/n1.jpg', description: 'Discover timeless necklace designs' },
  { name: 'Earing', title: 'Earrings', image: '/images/e1.jpg', description: 'Elegant earrings to complete your look' },
  { name: 'Ring', title: 'Rings', image: '/images/r1.jpg', description: 'Beautiful rings for every special moment' },
  { name: 'Mangalsutra', title: 'Mangalsutra', image: '/images/m9.jpg', description: 'Traditional designs crafted with grace' },
  { name: 'Anklet', title: 'Anklets', image: '/images/a7.jpg', description: 'Add charm to every step' }
];

export const products = productsData;

export const findCatalogProduct = (id) => products.find((p) => p.id === id || p.productId === id);
