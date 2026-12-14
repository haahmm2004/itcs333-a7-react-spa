import { useEffect, useState } from 'react';

function ItemList({ items, selectedId, onSelect }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onSelect(item.id)}
            style={{ fontWeight: selectedId === item.id ? 'bold' : 'normal' }}
          >
            {item.name}
          </button>
        </li>
      ))}
    </ul>
  );
}

function ItemDetail({ item, onClose }) {
  if (!item) return null;

  return (
    <div>
      <h2>Item Details</h2>
      <p>Name: {item.name}</p>
      <p>Price: ${Number(item.price).toFixed(2)}</p>
      <button type="button" onClick={onClose}>
        Close
      </button>
    </div>
  );
}

function AddItemForm({ onAdd }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setValidationError('Name is required.');
      return;
    }

    setValidationError('');
    setSubmitting(true);

    try {
      const parsedPrice = price.trim() === '' ? 0 : Number(price);
      await onAdd({
        name: trimmedName,
        price: Number.isNaN(parsedPrice) ? 0 : parsedPrice,
      });
      setName('');
      setPrice('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor="item-name">Name</label>
        <input
          id="item-name"
          name="name"
          type="text"
          placeholder="Item name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="item-price">Price</label>
        <input
          id="item-price"
          name="price"
          type="number"
          step="0.01"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </div>

      {validationError && <p role="alert">{validationError}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Adding...' : 'Add Item'}
      </button>
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadItems() {
      setLoading(true);
      setError('');

      try {
        const res = await fetch('/api/items');
        if (!res.ok) {
          throw new Error('Failed to load items');
        }
        const data = await res.json();
        if (active) {
          setItems(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Something went wrong');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadItems();

    return () => {
      active = false;
    };
  }, []);

  async function handleAddItem(newItem) {
    setError('');
    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem),
    });

    if (!res.ok) {
      setError('Failed to add item');
      return;
    }

    const created = await res.json();
    setItems((prev) => [...prev, created]);
  }

  const selectedItem = items.find((item) => item.id === selectedId) || null;

  return (
    <main>
      <h1>Items</h1>

      <AddItemForm onAdd={handleAddItem} />

      {loading && <p role="status">Loading...</p>}

      {!loading && error && <p role="alert">Error: {error}</p>}

      {!loading && !error && (
        <ItemList
          items={items}
          selectedId={selectedId}
          onSelect={(id) => setSelectedId(id)}
        />
      )}

      <ItemDetail
        item={selectedItem}
        onClose={() => setSelectedId(null)}
      />
    </main>
  );
}
