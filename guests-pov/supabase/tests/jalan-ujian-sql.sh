#!/usr/bin/env bash
# Uji migrasi + RLS pada Postgres tulen (tanpa Docker), guna stub minimum auth/storage.
# Guna: bash supabase/tests/jalan-ujian-sql.sh   (perlu akses superuser Postgres tempatan)
set -euo pipefail
cd "$(dirname "$0")/.."
DB=${DB:-gp_ujian}
PSQL=${PSQL:-"su postgres -c psql"}
su postgres -c "dropdb --if-exists $DB && createdb $DB"
cat tests/stub-supabase.sql migrations/*.sql seed.sql | su postgres -c "psql -v ON_ERROR_STOP=1 -q -d $DB"
echo "Migrasi OK"
su postgres -c "psql -q -d $DB" < tests/ujian-rls.sql
