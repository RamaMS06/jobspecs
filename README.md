# Jobspecs

Remote jobs you can really get, with little experience, from your country.

- Shows whether each remote job is open to people in your country
- Warns when an "entry-level" job asks for two or more years of experience
- Saves jobs and tracks applications in your browser, with no login

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

It works without an API key, but the job source slows down after a few quick searches. For real use, get a free key at https://himalayas.app/api, copy `.env.example` to `.env.local`, and paste it there.

## Check it

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

See [PLAN.md](PLAN.md) for the product plan, job data rules and design system.

Jobs come from [Himalayas](https://himalayas.app). Jobspecs began as [Workly, a Flutter app](https://github.com/RamaMS06/find-jobs-app).
