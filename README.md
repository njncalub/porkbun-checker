# Porkbun Checker

A browser console script to parse and filter domain search results from Porkbun.com with customizable options.

## Features

- Parse domain search results directly from Porkbun's search page
- Filter domains by price, TLD, and other criteria
- Sort results by price or renewal cost
- Display clean, formatted tables in the browser console
- Export data for further analysis

## Installation

No installation required! This is a standalone JavaScript file that runs directly in your browser console.

## Usage

1. Go to Porkbun and search for a domain: `https://porkbun.com/checkout/search?q=YOUR_SEARCH_TERM`
2. Open your browser's developer console (F12 → Console)
3. Copy and paste the entire contents of `checker.js`
4. The script will automatically run and display results

## Filtering Options

```javascript
parsePorkbunResults({
  // Price filters
  minPrice: 5,                  // Minimum price in USD
  maxPrice: 20,                 // Maximum price in USD
  
  // TLD filters
  includeTLDs: ['com', 'net'],  // Only show these TLDs
  excludeTLDs: ['xyz', 'club'], // Hide these TLDs
  maxTLDLength: 2,              // Max characters in TLD (e.g., 2 = .co, .io)
  
  // Display options
  sortBy: 'tld',                // 'price', 'renewal', 'domain', 'tld' (default: 'tld')
  sortOrder: 'asc',             // 'asc' or 'desc'
  limit: 10,                    // Max number of results to show
  showSummary: false,           // Show summary stats (default: false, table only)
  
  // Other options
  showUnavailable: false,       // Show registered domains
  includeAftermarket: false     // Include aftermarket domains
});
```

## Sorting Options

The results are sorted by TLD alphabetically by default. You can change the sorting:

- `sortBy: 'tld'` - Sort by TLD alphabetically (default)
- `sortBy: 'price'` - Sort by registration price
- `sortBy: 'renewal'` - Sort by renewal price  
- `sortBy: 'domain'` - Sort by full domain name
- `sortOrder: 'asc'` or `'desc'` - Ascending or descending order

## Examples

### Find cheapest domains with short TLDs
```javascript
parsePorkbunResults({ 
  maxTLDLength: 2,
  sortBy: 'price',
  limit: 10
});
```

### Find .com and .org domains under $15
```javascript
parsePorkbunResults({ 
  includeTLDs: ['com', 'org'],
  maxPrice: 15
});
```

### Find domains with best renewal prices
```javascript
parsePorkbunResults({ 
  sortBy: 'renewal',
  maxPrice: 20
});
```

### Exclude specific TLDs
```javascript
parsePorkbunResults({ 
  excludeTLDs: ['xyz', 'club', 'online', 'buzz']
});
```

### Show results with summary statistics
```javascript
parsePorkbunResults({ 
  maxPrice: 20,
  showSummary: true  // Enables additional console logs
});
```

## Output Format

The script displays a console table with the following columns:
- **Domain**: Full domain name
- **TLD**: Top-level domain extension
- **Price**: First-year registration price (numeric)
- **Renewal**: Annual renewal price (numeric)

Additionally, it provides a summary with:
- Total domains found
- Number of available domains
- Number of domains on sale
- Cheapest domain option
- Best renewal price option

## Tips

- Use Chrome or Edge for best console.table formatting
- Click column headers in the console to sort
- Right-click the table to copy data
- Combine multiple filters for precise results

## License

MIT

## Contributing

Feel free to submit issues or pull requests on GitHub.