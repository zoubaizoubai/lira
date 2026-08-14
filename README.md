# Lira

Traditional project-management shell on top of Linear. Humans use this app; Linear stores the data.

## Setup

1. In Linear: Settings → API → create an OAuth application.
2. Callback URL: `http://localhost:5173/auth/linear/callback` (or your deployed origin + `/auth/linear/callback`).
3. Scopes: `read`, `write`. Actor is `user` (the app requests it on the authorize URL).
4. Copy `.env.example` to `.env` and fill `LINEAR_CLIENT_ID`, `LINEAR_CLIENT_SECRET`, `LINEAR_REDIRECT_URI`, `SESSION_SECRET`.
5. `npm install` and `npm run dev`.

First login bootstraps a workspace label group `Type` with `需求` / `任务` / `缺陷`. Use one Linear team (`LINEAR_TEAM_ID` optional).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
npx sv@0.17.0 create --template minimal --types ts --add vitest="usages:unit" sveltekit-adapter="adapter:auto" --no-download-check --install npm .
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.
