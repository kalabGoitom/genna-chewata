# Ye-Genna Chewata

A small browser game inspired by Genna, the traditional Ethiopian Christmas game played with curved sticks and a ball. This is a simplified version: you against one computer player, seen from above.

**Play it:** [https://genna-chewata.vercel.app]

## Rules

- A match lasts 60 seconds.
- You are red. Touch the ball to hit it.
- Score in the blue goal and protect the red one.
- After a goal, the ball and players return to their starting places.
- The higher score wins. Equal scores are a draw.

Move with the arrow keys, or the on-screen arrows on a phone.

## Features

- Easy, medium and hard computer opponents
- English and Amharic commentary
- Live AI commentary for goals and full time, with pre-written fallback lines
- Keyboard and touch controls

## Built with

React, Vite, HTML canvas 2D, a Vercel serverless function and the Gemini API. No game engine.

## How the commentary works

A written line appears immediately. For goals and full time, the browser also asks `/api/commentary` for an AI line and swaps it in if it arrives in time. The server function keeps the API key private, validates each request and limits how often it calls Gemini. If anything fails, the written line stays and the game carries on.

## Run it locally

You need Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

`npm run dev` runs the game with written commentary only. For AI commentary, create a `.env` file in the project root:

```
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

Then run it with the Vercel CLI:

```bash
npm i -g vercel
vercel dev
```

Never commit `.env`.

## Project structure

```
api/             server function for commentary
src/game/        constants, physics, opponent, input, drawing
src/commentary/  written lines and commentary requests
src/components/  start screen
src/App.jsx      game loop and screen
src/Root.jsx     switches from the start page to the game
```

## Not in this version

Online multiplayer, accounts and leaderboards.

## Author

Kalab, computer science student and web developer in Mekelle.
