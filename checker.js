/**
 * Porkbun Domain Search Results Parser
 * Paste this in the browser console on https://porkbun.com/checkout/search?q=YOUR_SEARCH
 */

function parsePorkbunResults(options = {}) {
  // Default options
  const defaults = {
    showUnavailable: false,
    maxPrice: null,
    minPrice: null,
    includeTLDs: [],
    excludeTLDs: [],
    includeAftermarket: false,
    sortBy: "tld", // 'price', 'domain', 'tld', 'renewal' - default is now 'tld'
    sortOrder: "asc", // 'asc' or 'desc'
    limit: null,
    maxTLDLength: null, // Maximum number of characters in TLD
    showSummary: false, // Show summary stats and other console logs
  };

  const config = { ...defaults, ...options };

  // Parse domain data from the page
  const domains = [];

  // Parse regular search results
  document.querySelectorAll(".searchResultRow").forEach((row) => {
    const domainElement = row.querySelector('[id^="searchResultRowDomain_"]');
    const priceElement = row.querySelector('[id^="searchResultRowPrice_"]');

    if (!domainElement || !priceElement) return;

    const domain = domainElement.textContent.trim();
    const domainParts = domain.split(".");
    const tld = domainParts.slice(1).join(".");
    const sld = domainParts[0];

    // Check if domain is available
    const isAvailable = !row.classList.contains("unavailableDomainRow");
    const isAftermarket = row
      .querySelector(".badge")
      ?.textContent.includes("Aftermarket");

    // Skip if we don't want unavailable domains
    if (!config.showUnavailable && !isAvailable) return;

    // Skip aftermarket if not included
    if (isAftermarket && !config.includeAftermarket) return;

    // Parse price information
    let price = null;
    let renewalPrice = null;
    let salePrice = null;
    let isSale = false;

    // First try to get price from parent element's data-price attribute
    const parentWithPrice = row.closest('[data-price]');
    if (parentWithPrice && parentWithPrice.dataset.price) {
      price = parseFloat(parentWithPrice.dataset.price);
    }

    if (isAvailable && !isAftermarket) {
      // Look for prices in the price element
      const priceText = priceElement.textContent;

      // Check for sale
      if (priceText.includes("$") && priceElement.querySelector("s")) {
        isSale = true;
        const strikePrice = priceElement
          .querySelector("s")
          ?.textContent.replace(/[^\d.]/g, "");
        salePrice = parseFloat(strikePrice) || null;
      }

      // Extract current price if not already found from data-price
      if (price === null) {
        const priceMatch = priceText.match(/\$(\d+\.?\d*)/);
        if (priceMatch) {
          price = parseFloat(priceMatch[1]);
        }
      }

      // Extract renewal price
      const renewalMatch = priceText.match(/renews at \$(\d+\.?\d*)/);
      if (renewalMatch) {
        renewalPrice = parseFloat(renewalMatch[1]);
      } else {
        renewalPrice = price; // If no renewal price shown, assume same as regular price
      }
    } else if (isAftermarket) {
      // Parse aftermarket price
      const priceText = priceElement.textContent;
      if (price === null) {
        const priceMatch = priceText.match(/\$([0-9,]+\.?\d*)/);
        if (priceMatch) {
          price = parseFloat(priceMatch[1].replace(/,/g, ""));
        }
      }
    }

    // Apply TLD filters
    if (config.includeTLDs.length > 0 && !config.includeTLDs.includes(tld))
      return;
    if (config.excludeTLDs.length > 0 && config.excludeTLDs.includes(tld))
      return;

    // Apply TLD length filter
    if (config.maxTLDLength !== null && tld.length > config.maxTLDLength)
      return;

    // Apply price filters
    if (config.minPrice !== null && price !== null && price < config.minPrice)
      return;
    if (config.maxPrice !== null && price !== null && price > config.maxPrice)
      return;

    // Check for badges
    const badges = [];
    row.querySelectorAll(".badge").forEach((badge) => {
      badges.push(badge.textContent.trim());
    });

    domains.push({
      domain,
      sld,
      tld,
      isAvailable,
      isAftermarket,
      price,
      renewalPrice,
      salePrice,
      isSale,
      badges,
      status: isAvailable
        ? isAftermarket
          ? "aftermarket"
          : "available"
        : "registered",
    });
  });

  // Sort domains
  domains.sort((a, b) => {
    let compareValue = 0;

    switch (config.sortBy) {
      case "price":
        compareValue = (a.price || 999999) - (b.price || 999999);
        break;
      case "renewal":
        compareValue = (a.renewalPrice || 999999) - (b.renewalPrice || 999999);
        break;
      case "domain":
        compareValue = a.domain.localeCompare(b.domain);
        break;
      case "tld":
        compareValue = a.tld.localeCompare(b.tld);
        break;
      default:
        compareValue = 0;
    }

    return config.sortOrder === "desc" ? -compareValue : compareValue;
  });

  // Apply limit
  const finalDomains = config.limit ? domains.slice(0, config.limit) : domains;

  // Create and display table
  displayTable(finalDomains, config);

  return finalDomains;
}

function displayTable(domains, config) {
  // Format data for console.table
  const tableData = domains.map((d) => ({
    Domain: d.domain,
    TLD: `.${d.tld}`,
    Price: d.price !== null ? d.price : null,
    Renewal: d.renewalPrice !== null ? d.renewalPrice : null,
  }));

  // Show summary information only if enabled
  if (config.showSummary) {
    console.log(
      `\n📊 Summary: Found ${domains.length} domains matching your criteria`
    );

    if (domains.length > 0) {
      const availableDomains = domains.filter((d) => d.status === "available");
      const onSale = domains.filter((d) => d.isSale);
      const cheapest = domains
        .filter((d) => d.price !== null)
        .sort((a, b) => a.price - b.price)[0];
      const bestRenewal = domains
        .filter((d) => d.renewalPrice !== null)
        .sort((a, b) => a.renewalPrice - b.renewalPrice)[0];

      console.log(`✅ Available: ${availableDomains.length} domains`);
      console.log(`💰 On Sale: ${onSale.length} domains`);
      if (cheapest) {
        console.log(
          `🏷️ Cheapest: ${cheapest.domain} at $${cheapest.price.toFixed(2)}`
        );
      }
      if (bestRenewal) {
        console.log(
          `🔄 Best Renewal: ${
            bestRenewal.domain
          } renews at $${bestRenewal.renewalPrice.toFixed(2)}`
        );
      }
    }
  }

  // Display the table in console
  console.table(tableData);
}

// Only show initial message if showSummary is enabled
if (parsePorkbunResults.showInitialMessage !== false) {
  console.log(`
Porkbun Domain Parser loaded! 

Usage examples:

// Show all available domains under $20
parsePorkbunResults({ maxPrice: 20 });

// Show only .com and .org domains
parsePorkbunResults({ includeTLDs: ['com', 'org'] });

// Show only short TLDs (2 characters or less like .io, .co, .ai)
parsePorkbunResults({ maxTLDLength: 2 });

// Exclude certain TLDs
parsePorkbunResults({ excludeTLDs: ['xyz', 'club', 'online'] });

// Show domains with summary statistics
parsePorkbunResults({ 
  maxPrice: 15,
  showSummary: true  // Enable summary logs
});

// Show only short TLDs under $10
parsePorkbunResults({ 
  maxTLDLength: 2,
  maxPrice: 10
});

// Show only the 10 cheapest available domains
parsePorkbunResults({ 
  sortBy: 'price',
  limit: 10
});
`);
}

// Auto-run with default settings (table only, no extra logs)
parsePorkbunResults();
