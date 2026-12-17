# Lil9 — Artist Website

A custom, responsive artist website designed and developed for **Lil9**, creating a centralized digital platform for showcasing music, content, and brand identity.

The website provides fans and visitors with a modern way to discover Lil9's music, explore content, and connect with the artist's online presence.

## ✨ Features

* 🎵 Artist and music-focused content
* 💿 Music and release showcase
* 🎨 Custom visual identity and artist-focused UI
* 📱 Fully responsive design across desktop and mobile
* 🔗 Social media and streaming platform integration
* 🧭 Intuitive navigation and modern page layouts
* ⚡ Smooth and streamlined user experience

## 🎯 Project Goals

The goal was to create a professional digital home for Lil9 that brings his music, content, and brand together in one centralized platform.

The website focuses on:

* Strong visual identity
* Modern UI/UX
* Responsive design
* Clear content organization
* Mobile usability
* Easy access to music and social platforms

## 🛠️ Technology

* **Language:** TypeScript
* **Framework:** React + Vite, Tailwind CSS v4
* **Motion:** Framer Motion, Lenis smooth scroll
* **Type:** Archivo (variable width and weight, self-hosted)
* **Package Manager:** pnpm workspace
* **Hosting:** Vercel

## 🚀 Deploying on Vercel

1. In Vercel, choose **Add New → Project** and import this repository.
2. Leave **Root Directory** as the repository root. Build settings come from `vercel.json`, so there is nothing else to fill in.
3. Deploy. Add `lil92230.com` under **Settings → Domains** to serve it on the live domain.

`vercel.json` installs with pnpm 10, builds only the site (`artifacts/lil9`) and serves `artifacts/lil9/dist/public`.

## ✏️ Updating the site

All copy, links, videos and records live in [`artifacts/lil9/src/content.ts`](artifacts/lil9/src/content.ts).

* **New song:** change `LATEST` (YouTube video id, title, featured artist, year). The hero button, the "New single" section, the video list and the floating player all update from it.
* **New release:** add an entry to `CHAPTERS` with its cover in `artifacts/lil9/src/assets/` and the colour the page should turn when it is on screen.

## 💻 Running locally

```bash
pnpm install
pnpm --filter @workspace/lil9 run dev
```

## 🌐 Live Website

**https://lil92230.com**

## 👨‍💻 Development

I designed and developed the website from concept through deployment, handling the UI/UX, responsive layouts, music presentation, content organization, and overall digital experience.

This project involved translating an artist's brand into a **real-world, client-facing digital product** designed to give fans an engaging and seamless way to explore the artist's work.

---

**Built by Mohanadas Kavin**
