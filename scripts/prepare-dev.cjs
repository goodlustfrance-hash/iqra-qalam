const fs = require('node:fs')
const { execFileSync } = require('node:child_process')
require('@next/env').loadEnvConfig(process.cwd(), true)

const sqlite = process.env.DATABASE_URL?.startsWith('file:')
const schema = fs.readFileSync('prisma/schema.prisma', 'utf8')
const target = sqlite ? schema.replace('provider = "postgresql"', 'provider = "sqlite"') : schema
const generated = 'node_modules/.prisma/client/schema.prisma'
if (!fs.existsSync(generated) || fs.readFileSync(generated, 'utf8').trim() !== target.trim()) {
  const file = 'prisma/.schema-dev.prisma'
  fs.writeFileSync(file, target)
  try {
    execFileSync(process.execPath, [require.resolve('prisma'), 'generate', '--schema', file], { stdio: 'inherit' })
  } finally {
    fs.unlinkSync(file)
  }
}
