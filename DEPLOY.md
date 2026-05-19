# Deploy Anime Finder Pro

## Fastest Option: Vercel

1. Create a GitHub account if you do not already have one.
2. Put this project in a GitHub repository.
3. Go to https://vercel.com/new and import the repository.
4. Vercel should detect Vite automatically.
5. Use these settings if asked:
   - Build command: `npm run build`
   - Output directory: `dist`
6. Click Deploy.

## Also Good: Netlify

1. Go to https://app.netlify.com/start.
2. Import the GitHub repository.
3. Use these settings if asked:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Click Deploy.

The `netlify.toml` file already contains the right settings.

## Make People Find It On Google

1. Buy or connect a domain, like `animefinderpro.com`.
2. Attach the domain inside Vercel or Netlify.
3. Go to https://search.google.com/search-console.
4. Add your domain as a property.
5. Verify ownership using the DNS record Google gives you.
6. Submit the sitemap URL after deployment:
   - `https://your-domain.com/sitemap.xml`

## Before Launch

Replace these placeholders:

- `https://your-domain.com` in `public/sitemap.xml`
- The merch affiliate link in `src/main.jsx`
- Stripe payment handling for the Pro plan
