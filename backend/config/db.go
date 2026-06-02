package config

import (
	"database/sql"
	"fmt"
	_ "github.com/lib/pq"
	"log"
	"os"
)

var DB *sql.DB

func ConnectDB() {
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		os.Getenv("DB_HOST"), os.Getenv("DB_PORT"),
		os.Getenv("DB_USER"), os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_NAME"),
	)
	var err error
	DB, err = sql.Open("postgres", dsn)
	if err != nil { log.Fatal("❌ DB open:", err) }
	if err = DB.Ping(); err != nil { log.Fatal("❌ DB ping:", err) }
	log.Println("✅ Database connected!")
	RunMigrations()
}

func RunMigrations() {
	steps := []struct{ name, sql string }{
		{"pgcrypto", `CREATE EXTENSION IF NOT EXISTS "pgcrypto"`},

		// ── Core tables ──────────────────────────────────────────────
		{"branches table", `CREATE TABLE IF NOT EXISTS branches (
			id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			name       TEXT NOT NULL,
			address    TEXT DEFAULT '',
			city       TEXT DEFAULT '',
			phone      TEXT DEFAULT '',
			email      TEXT DEFAULT '',
			is_active  BOOLEAN NOT NULL DEFAULT true,
			created_at TIMESTAMPTZ DEFAULT NOW()
		)`},

		{"roles table", `CREATE TABLE IF NOT EXISTS roles (
			id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			name                    TEXT UNIQUE NOT NULL,
			description             TEXT DEFAULT '',
			can_manage_appointments BOOLEAN NOT NULL DEFAULT false,
			can_manage_clients      BOOLEAN NOT NULL DEFAULT false,
			can_manage_inventory    BOOLEAN NOT NULL DEFAULT false,
			can_manage_users        BOOLEAN NOT NULL DEFAULT false,
			can_view_reports        BOOLEAN NOT NULL DEFAULT false,
			created_at              TIMESTAMPTZ DEFAULT NOW()
		)`},

		{"users table", `CREATE TABLE IF NOT EXISTS users (
			id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			name          TEXT NOT NULL,
			email         TEXT UNIQUE NOT NULL,
			password_hash TEXT NOT NULL,
			role          TEXT NOT NULL DEFAULT 'employee'
			              CHECK (role IN ('admin','employee')),
			branch_id     UUID REFERENCES branches(id) ON DELETE SET NULL,
			is_active     BOOLEAN NOT NULL DEFAULT true,
			created_at    TIMESTAMPTZ DEFAULT NOW()
		)`},

		{"clients table", `CREATE TABLE IF NOT EXISTS clients (
			id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			name       TEXT NOT NULL,
			phone      TEXT UNIQUE NOT NULL,
			email      TEXT,
			notes      TEXT,
			created_at TIMESTAMPTZ DEFAULT NOW()
		)`},

		{"services table", `CREATE TABLE IF NOT EXISTS services (
			id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			name             TEXT NOT NULL,
			price            NUMERIC(10,2) NOT NULL,
			duration_minutes INT NOT NULL,
			created_at       TIMESTAMPTZ DEFAULT NOW()
		)`},

		{"appointments table", `CREATE TABLE IF NOT EXISTS appointments (
			id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			client_id     UUID REFERENCES clients(id),
			service_id    UUID REFERENCES services(id),
			employee_id   UUID REFERENCES users(id),
			date          DATE NOT NULL,
			time          TEXT NOT NULL,
			discount      NUMERIC(10,2) DEFAULT 0,
			status        TEXT NOT NULL DEFAULT 'pending'
			              CHECK (status IN ('pending','confirmed','completed','cancelled')),
			created_at    TIMESTAMPTZ DEFAULT NOW()
		)`},

		{"inventory table", `CREATE TABLE IF NOT EXISTS inventory (
			id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			product_name    TEXT NOT NULL,
			category        TEXT NOT NULL,
			quantity        INT NOT NULL DEFAULT 0,
			low_stock_limit INT NOT NULL DEFAULT 5,
			created_at      TIMESTAMPTZ DEFAULT NOW()
		)`},

		// ── Safe ALTER TABLE columns (idempotent) ─────────────────────
		{"clients.email",             `ALTER TABLE clients      ADD COLUMN IF NOT EXISTS email         TEXT`},
		{"users.branch_id",           `ALTER TABLE users        ADD COLUMN IF NOT EXISTS branch_id     UUID REFERENCES branches(id) ON DELETE SET NULL`},
		{"users.is_active",           `ALTER TABLE users        ADD COLUMN IF NOT EXISTS is_active     BOOLEAN NOT NULL DEFAULT true`},
		{"appts.cancel_reason",       `ALTER TABLE appointments ADD COLUMN IF NOT EXISTS cancel_reason TEXT`},
		{"appts.deleted_at",          `ALTER TABLE appointments ADD COLUMN IF NOT EXISTS deleted_at    TIMESTAMPTZ`},
		{"appts.deleted_by",          `ALTER TABLE appointments ADD COLUMN IF NOT EXISTS deleted_by    UUID`},
		{"appts.delete_reason",       `ALTER TABLE appointments ADD COLUMN IF NOT EXISTS delete_reason TEXT`},

		// ── Indexes ───────────────────────────────────────────────────
		{"idx appts deleted", `CREATE INDEX IF NOT EXISTS idx_appointments_deleted ON appointments (deleted_at)`},
		{"idx appts date",    `CREATE INDEX IF NOT EXISTS idx_appointments_date    ON appointments (date)`},

		// ── Seed data ─────────────────────────────────────────────────
		{"seed admin", `INSERT INTO users (name,email,password_hash,role)
			VALUES ('Admin','admin@nailstudio.com',
			'$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','admin')
			ON CONFLICT (email) DO NOTHING`},

		{"seed employee", `INSERT INTO users (name,email,password_hash,role)
			VALUES ('Priya Kumari','priya@nailstudio.com',
			'$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','employee')
			ON CONFLICT (email) DO NOTHING`},

		{"seed services", `INSERT INTO services (name,price,duration_minutes) VALUES
			('Basic Manicure',350,30),('Gel Nails',800,60),
			('Nail Art Design',500,45),('Pedicure',450,40),
			('Full Set Acrylic',1200,90),('Nail Extension',950,75)
			ON CONFLICT DO NOTHING`},

		{"seed inventory", `INSERT INTO inventory (product_name,category,quantity,low_stock_limit) VALUES
			('OPI Gel Polish - Red','Polish',12,5),('Nail Glue','Adhesive',3,5),
			('Acrylic Powder','Acrylic',8,5),('UV Lamp','Equipment',2,1),
			('Cuticle Oil','Care',15,5),('Nail Files (pack)','Tools',4,5)
			ON CONFLICT DO NOTHING`},

		{"seed roles", `INSERT INTO roles
			(name,description,can_manage_appointments,can_manage_clients,
			 can_manage_inventory,can_manage_users,can_view_reports)
			VALUES
			('Branch Manager','Can manage all studio operations',true,true,true,false,true),
			('Receptionist','Manages bookings and clients',true,true,false,false,false),
			('Nail Artist','Views own appointments only',false,false,false,false,false)
			ON CONFLICT (name) DO NOTHING`},
	}

	for _, s := range steps {
		if _, err := DB.Exec(s.sql); err != nil {
			log.Fatalf("❌ Migration [%s] failed: %v", s.name, err)
		}
		log.Printf("   ✓ %s", s.name)
	}
	log.Println("✅ All migrations applied!")
}