# Portfolio

Personal portfolio built with Next.js 15, TypeScript, and Tailwind CSS.
Live at [mateogarrido.vercel.app](https://mateogarrido.vercel.app)

## Tech stack

- **Framework** Next.js 15 (App Router)
- **Language** TypeScript
- **Styling** Tailwind CSS
- **3D and animations** three.js, Framer Motion
- **Email** Resend
- **Icons** Lucide React

## Getting started

1. Clone the repo and install dependencies:

```bash
git clone https://github.com/mateogdr/portfolio
cd portfolio
npm install
```

2. Create a `.env.local` file in the root:

```
RESEND_API_KEY=your_key_here
```

The key is only used to send the contact form. Without a [Resend](https://resend.com) account, any placeholder such as `re_dummy` lets the site run and build, but messages will not be sent.

3. Start the dev server:

```bash
npm run dev
```

Open http://localhost:3000 to view it locally.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Project structure

| Path | Content |
|---|---|
| `app/` | Pages, project pages, contact API route, sitemap and social images |
| `components/` | Interface components, by section |
| `lib/data.ts` | Profile, projects, education and skills shown on the site |
| `lib/` | Helpers: site URL, contact form rate limit and HTML escaping |
| `public/` | CV and project images |

---

**Author:** Mateo Garrido, Data Systems Engineering student at ETSIT-UPM
