import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read .env file
const envPath = path.resolve(__dirname, '../.env');
let env = {};
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split(/\r?\n/).forEach(line => {
    // Skip comments and empty lines
    if (line.trim().startsWith('#') || !line.includes('=')) return;
    const parts = line.split('=');
    const key = parts[0].trim();
    let value = parts.slice(1).join('=').trim();
    // Remove quotes if any
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
    env[key] = value.trim();
  });
}

// Target domain for the portfolio (can be configured via VITE_SITE_URL in .env)
const siteUrl = env.VITE_SITE_URL || 'https://komanganrasansya.vercel.app';
const supabaseUrl = env.VITE_SUPABASE_URL ? env.VITE_SUPABASE_URL.replace(/\/rest\/v1\/?$/, '') : '';
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY;

console.log(`Generating sitemap for site URL: ${siteUrl}`);

async function generateSitemap() {
  const urls = [
    { loc: `${siteUrl}/`, changefreq: 'daily', priority: '1.0' }
  ];

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const apiUrl = `${supabaseUrl}/rest/v1/projects?select=id,created_at&order=sort_order.asc`;
      console.log(`Fetching projects from Supabase to add to sitemap...`);
      const response = await fetch(apiUrl, {
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`Supabase API responded with status ${response.status}`);
      }
      
      const projects = await response.json();
      console.log(`Found ${projects.length} projects.`);
      
      projects.forEach(project => {
        urls.push({
          loc: `${siteUrl}/project/${project.id}`,
          changefreq: 'weekly',
          priority: '0.8',
          lastmod: project.created_at ? new Date(project.created_at).toISOString().split('T')[0] : undefined
        });
      });
    } catch (error) {
      console.error('Warning: Failed to fetch projects from Supabase for sitemap:', error.message);
    }
  } else {
    console.log('Supabase credentials not found in .env, skipping project fetching.');
  }

  // Generate XML
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  
  urls.forEach(url => {
    xml += '  <url>\n';
    xml += `    <loc>${url.loc}</loc>\n`;
    if (url.lastmod) {
      xml += `    <lastmod>${url.lastmod}</lastmod>\n`;
    }
    xml += `    <changefreq>${url.changefreq}</changefreq>\n`;
    xml += `    <priority>${url.priority}</priority>\n`;
    xml += '  </url>\n';
  });
  
  xml += '</urlset>\n';

  // Write to public/sitemap.xml
  const publicDir = path.resolve(__dirname, '../public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  
  const sitemapPath = path.join(publicDir, 'sitemap.xml');
  fs.writeFileSync(sitemapPath, xml, 'utf8');
  console.log(`Successfully generated ${sitemapPath}`);

  // Generate robots.txt
  let robots = `User-agent: *\n`;
  robots += `Allow: /\n`;
  robots += `Allow: /project/\n`;
  robots += `Disallow: /admin/\n`;
  robots += `Disallow: /admin/login\n\n`;
  robots += `Sitemap: ${siteUrl}/sitemap.xml\n`;

  const robotsPath = path.join(publicDir, 'robots.txt');
  fs.writeFileSync(robotsPath, robots, 'utf8');
  console.log(`Successfully generated ${robotsPath}`);
}

generateSitemap();
