CREATE TABLE users (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone         VARCHAR(20),
  city          VARCHAR(50),
  avatar_url    TEXT,
  role          VARCHAR(10) NOT NULL DEFAULT 'user'
                CHECK (role IN ('user', 'admin')),
  status        VARCHAR(10) NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'suspended')),
  is_verified   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_email_lowercase CHECK (email = LOWER(email))
);

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();