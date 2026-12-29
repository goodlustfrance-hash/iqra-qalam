// Only install the additive counters table on the production deployment.
// The repository also contains historical SQLite migrations.
if (process.env.VERCEL_ENV === 'production') {
  const { execFileSync } = require('node:child_process')
  execFileSync(process.execPath, [require.resolve('prisma'), 'db', 'execute',
    '--schema', 'prisma/schema.prisma',
    '--file', 'prisma/migrations/20261228000000_daily_counters/migration.sql',
  ], { stdio: 'inherit' })
}
