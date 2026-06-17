#!/usr/bin/env node

// Script to parse glossary.txt and extract terms with definitions
// Outputs JSON data ready for Sanity migration

const fs = require('fs');
const path = require('path');

// Read the glossary file
const glossaryPath = path.join(__dirname, '../../glossary.txt');
const glossaryContent = fs.readFileSync(glossaryPath, 'utf-8');

// Function to generate slug from term
function generateSlug(term) {
  return term
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-')      // Replace spaces with hyphens
    .replace(/-+/g, '-');      // Replace multiple hyphens with single hyphen
}

// Function to create a unique key
function createKey(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .substring(0, 20) + '_' + Math.random().toString(36).substring(2, 9);
}

// Function to convert HTML text to portable text block
function htmlToPortableText(html) {
  // Remove HTML tags but preserve text
  const text = html
    .replace(/<br\s*\/?>/gi, '\n')  // Replace <br> with newlines
    .replace(/<[^>]*>/g, '')         // Remove all HTML tags
    .replace(/&nbsp;/g, ' ')         // Replace &nbsp; with space
    .replace(/&amp;/g, '&')          // Replace &amp; with &
    .replace(/&lt;/g, '<')           // Replace &lt; with <
    .replace(/&gt;/g, '>')           // Replace &gt; with >
    .replace(/&quot;/g, '"')         // Replace &quot; with "
    .replace(/&#39;/g, "'")          // Replace &#39; with '
    .trim();

  // Split by double newlines to create separate blocks
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim());

  return paragraphs.map(paragraph => ({
    _type: 'block',
    _key: createKey(paragraph),
    style: 'normal',
    markDefs: [],
    children: [{
      _type: 'span',
      _key: createKey('span'),
      text: paragraph.trim(),
      marks: []
    }]
  }));
}

// Function to extract glossary items from HTML
function parseGlossary(html) {
  const items = [];

  // Match each glossary entry div
  const entryPattern = /<div class="border-b[^"]*">\s*<a href="([^"]+)"[^>]*>[\s\S]*?<h3[^>]*>([^<]+?)(?:<!-- -->)?\s*→?\s*<\/h3>[\s\S]*?<div class="prose[^"]*">([\s\S]*?)<\/div>\s*<\/a>\s*<\/div>/gi;

  let match;
  while ((match = entryPattern.exec(html)) !== null) {
    const href = match[1];
    const term = match[2].trim();
    const definitionHtml = match[3];

    // Extract slug from href or generate from term
    let slug = href.replace('/data-security-101/', '').trim();
    if (!slug) {
      slug = generateSlug(term);
    }

    // Extract all paragraphs from the definition
    const paragraphPattern = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let combinedText = '';
    let paragraphMatch;
    const paragraphs = [];

    while ((paragraphMatch = paragraphPattern.exec(definitionHtml)) !== null) {
      const paragraphText = paragraphMatch[1]
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')  // Replace multiple spaces/newlines with single space
        .trim();

      if (paragraphText && paragraphText !== '<br>') {
        paragraphs.push(paragraphText);
        if (combinedText) combinedText += '\n\n';
        combinedText += paragraphText;
      }
    }

    // Create portable text blocks
    const definition = paragraphs.map(paragraph => ({
      _type: 'block',
      _key: createKey(paragraph),
      style: 'normal',
      markDefs: [],
      children: [{
        _type: 'span',
        _key: createKey('span'),
        text: paragraph,
        marks: []
      }]
    }));

    // Generate SEO metadata
    const seoDescription = combinedText.substring(0, 160).trim();
    const seoTitle = `${term} - Data Security Glossary`;

    items.push({
      _type: 'glossaryItem',
      _id: `glossaryItem-${slug}`,
      term: term,
      slug: {
        current: slug,
        _type: 'slug'
      },
      definition: definition,
      metadata: {
        _type: 'metadata',
        title: seoTitle,
        description: seoDescription,
        ogTitle: seoTitle,
        ogDescription: seoDescription
      }
    });
  }

  return items;
}

// Parse the glossary
console.log('📚 Parsing glossary...');
const glossaryItems = parseGlossary(glossaryContent);

// Sort items alphabetically by term
glossaryItems.sort((a, b) => a.term.localeCompare(b.term));

// Group items by first letter for the glossary object
const groupedByLetter = {};
const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');

alphabet.forEach(letter => {
  groupedByLetter[letter] = glossaryItems
    .filter(item => item.term.toLowerCase().startsWith(letter))
    .map(item => ({
      _key: createKey(item.term),
      term: item.term,
      definition: item.definition
    }));
});

// Output results
console.log(`✅ Parsed ${glossaryItems.length} glossary items`);
console.log('\n📊 Distribution by letter:');
Object.entries(groupedByLetter).forEach(([letter, items]) => {
  if (items.length > 0) {
    console.log(`   ${letter.toUpperCase()}: ${items.length} terms`);
  }
});

// Save to JSON files
const outputDir = path.join(__dirname, '../data');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Save individual glossary items
fs.writeFileSync(
  path.join(outputDir, 'glossary-items.json'),
  JSON.stringify(glossaryItems, null, 2)
);

// Save grouped glossary data
fs.writeFileSync(
  path.join(outputDir, 'glossary-grouped.json'),
  JSON.stringify(groupedByLetter, null, 2)
);

console.log(`\n💾 Saved data to:`);
console.log(`   - ${path.join(outputDir, 'glossary-items.json')}`);
console.log(`   - ${path.join(outputDir, 'glossary-grouped.json')}`);

console.log('\n✨ Parsing complete! Ready for migration.');