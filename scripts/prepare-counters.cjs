// Only install the additive progress tables on the production deployment.
// The repository also contains historical SQLite migrations.
if (process.env.VERCEL_ENV === 'production') {
  const { execFileSync } = require('node:child_process')
  for (const migration of ['20261228000000_daily_counters', '20261229000000_qalam_progress', '20261230000000_learning_progress']) {
    execFileSync(process.execPath, [require.resolve('prisma'), 'db', 'execute',
      '--schema', 'prisma/schema.prisma',
      '--file', 'prisma/migrations/' + migration + '/migration.sql',
    ], { stdio: 'inherit' })
  }
}
