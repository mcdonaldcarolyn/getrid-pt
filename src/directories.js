import React, { useState, useEffect } from 'react';

const Directories = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch and parse CSV file
    fetch('/database.csv')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to load database');
        }
        return response.text();
      })
      .then(csvText => {
        // Parse CSV manually
        const lines = csvText.split('\n');
        const headers = lines[0].split(',');
        const results = [];

        for (let i = 1; i < lines.length; i++) {
          if (lines[i].trim()) {
            const values = lines[i].split(',');
            const entry = {};
            headers.forEach((header, index) => {
              entry[header.trim()] = values[index]?.trim() || '';
            });
            results.push(entry);
          }
        }

        setData(results);
        console.log('✓ Database loaded successfully!');
        console.log(`✓ Found ${results.length} local resources`);
        console.log('\nSample entry:', results[0]);
        setLoading(false);
      })
      .catch(err => {
        console.error('✗ Failed to load database:', err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading database...</div>;
  if (error) return <div>Error loading database: {error}</div>;

  return (
    <div>
      <h2>Local Resources Database</h2>
      <p>✓ Successfully loaded {data.length} resources</p>
      <div style={{ maxHeight: '400px', overflow: 'auto', border: '1px solid #ccc', padding: '10px' }}>
        {data.slice(0, 5).map((item, index) => (
          <div key={index} style={{ marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
            <strong>{item.Organization}</strong><br />
            Type: {item['Organization Type']}<br />
            Category: {item['Item Category']}<br />
            Address: {item.Address}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Directories;