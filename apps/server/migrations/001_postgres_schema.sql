-- =============================================================================
-- Pokemon Online Adventure MMORPG (Kanto & Sevii) — Production PostgreSQL Schema
-- Aligned 100% with docs/plan/02_quests_and_events.md Section 1.1 + Authoritative MMO State
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- SECTION 1: ACCOUNTS, PLAYERS & ANTI-DUPE / ECONOMY TABLES
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS accounts (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    username        VARCHAR(64)  NOT NULL UNIQUE,
    password_hash   TEXT         NOT NULL,
    display_name    VARCHAR(64)  NOT NULL,
    token           TEXT         NOT NULL UNIQUE,
    profile_json    JSONB        NOT NULL,
    pvp_elo         INTEGER      NOT NULL DEFAULT 1000,
    pvp_wins        INTEGER      NOT NULL DEFAULT 0,
    pvp_losses      INTEGER      NOT NULL DEFAULT 0,
    battle_tower_streak INTEGER  NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_accounts_pvp_elo ON accounts (pvp_elo DESC, pvp_wins DESC);
CREATE INDEX IF NOT EXISTS idx_accounts_token ON accounts (token);

CREATE TABLE IF NOT EXISTS claimed_rewards (
    player_id           UUID         NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    quest_id            VARCHAR(16)  NOT NULL,
    reward_claim_token  UUID         NOT NULL,
    claimed_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    PRIMARY KEY (player_id, quest_id, reward_claim_token)
);
CREATE INDEX IF NOT EXISTS idx_claimed_rewards_player_quest ON claimed_rewards (player_id, quest_id);

CREATE TABLE IF NOT EXISTS market_listings (
    id                  UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id           UUID         NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    seller_name         VARCHAR(64)  NOT NULL,
    pokemon_json        JSONB        NOT NULL,
    price_pokedollars   INTEGER      NOT NULL CHECK (price_pokedollars > 0),
    active              BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_market_listings_active ON market_listings (active, created_at DESC);

CREATE TABLE IF NOT EXISTS guilds (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(64)  NOT NULL UNIQUE,
    tag             VARCHAR(12)  NOT NULL,
    leader_id       UUID         NOT NULL REFERENCES accounts(id),
    gym_type        VARCHAR(16)  NOT NULL,
    members_json    JSONB        NOT NULL DEFAULT '[]'::jsonb,
    points          INTEGER      NOT NULL DEFAULT 0,
    controls_gym    BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_guilds_points ON guilds (points DESC);

CREATE TABLE IF NOT EXISTS audit_logs (
    id              BIGSERIAL    PRIMARY KEY,
    player_id       UUID         NULL REFERENCES accounts(id) ON DELETE SET NULL,
    action          VARCHAR(64)  NOT NULL,
    payload_json    JSONB        NOT NULL DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_player_time ON audit_logs (player_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- SECTION 2: QUEST & WORLD EVENT RELATIONAL TABLES (docs/plan/02_quests_and_events.md §1.1)
-- -----------------------------------------------------------------------------

-- 1. Static Quest Master (MQ-01..32, SQ-01..28, RQ-01..10, WE-01..12)
CREATE TABLE IF NOT EXISTS quests (
    quest_id             VARCHAR(16)  PRIMARY KEY,        -- e.g. 'MQ-01', 'SQ-14', 'RQ-08', 'WE-01'
    quest_type           VARCHAR(20)  NOT NULL,           -- MAIN | SIDE | RESEARCH | WORLD_EVENT | DAILY_BOUNTY | GUILD_CONTRACT
    chapter_id           VARCHAR(16)  NULL,               -- 'CH-00' .. 'CH-10', NULL for global WE
    title_vi             VARCHAR(160) NOT NULL,
    title_en             VARCHAR(160) NOT NULL,
    summary_vi           TEXT         NOT NULL,
    recommended_lv_min   SMALLINT     NOT NULL DEFAULT 1,
    recommended_lv_max   SMALLINT     NOT NULL DEFAULT 100,
    instance_mode        VARCHAR(24)  NOT NULL,           -- OPEN_WORLD | SOLO_PHASED | PARTY_COOP_4P | RAID_12P | SERVER_GLOBAL
    world_phase_id       VARCHAR(64)  NULL,
    npc_giver_id         VARCHAR(64)  NOT NULL,
    npc_turn_in_id       VARCHAR(64)  NOT NULL,
    repeatable           BOOLEAN      NOT NULL DEFAULT FALSE,
    cooldown_seconds     INTEGER      NOT NULL DEFAULT 0, -- 0 = once; 86400 = daily; 604800 = weekly
    cron_schedule        VARCHAR(64)  NULL,               -- e.g. '0 20 * * 6,0'
    version_tag          VARCHAR(16)  NOT NULL DEFAULT '1.2.0'
);

-- 2. Quest Prerequisites
CREATE TABLE IF NOT EXISTS quest_prerequisites (
    prereq_id            BIGSERIAL    PRIMARY KEY,
    quest_id             VARCHAR(16)  NOT NULL REFERENCES quests(quest_id) ON DELETE CASCADE,
    prereq_type          VARCHAR(32)  NOT NULL,           -- QUEST_COMPLETED | BADGE_OWNED | FIELD_SKILL | TRAINER_RANK | POKEDEX_CAUGHT | ITEM_OWNED | TIME_WINDOW | WEATHER | GUILD_LEVEL
    prereq_key           VARCHAR(64)  NOT NULL,           -- e.g. 'MQ-15', 'SOUL_BADGE', 'BFS-05', 'NIGHT_20_06'
    prereq_value         INTEGER      NOT NULL DEFAULT 1,
    logic_group          SMALLINT     NOT NULL DEFAULT 1  -- Same group = AND; different group = OR
);

-- 3. Quest Steps & Objectives
CREATE TABLE IF NOT EXISTS quest_steps (
    step_id              VARCHAR(24)  PRIMARY KEY,        -- e.g. 'MQ-16-S1'
    quest_id             VARCHAR(16)  NOT NULL REFERENCES quests(quest_id) ON DELETE CASCADE,
    step_index           SMALLINT     NOT NULL,
    branch_group         VARCHAR(16)  NULL,               -- e.g. 'HELIX' vs 'DOME' in SQ-02
    title_vi             VARCHAR(200) NOT NULL,
    objective_type       VARCHAR(32)  NOT NULL,
    target_id            VARCHAR(64)  NOT NULL,
    required_count       INTEGER      NOT NULL DEFAULT 1,
    zone_id              VARCHAR(64)  NOT NULL,
    party_shared_credit  BOOLEAN      NOT NULL DEFAULT TRUE,
    is_optional          BOOLEAN      NOT NULL DEFAULT FALSE,
    extra_params_json    JSONB        NOT NULL DEFAULT '{}'::jsonb
);

-- 4. Quest Rewards
CREATE TABLE IF NOT EXISTS quest_rewards (
    reward_id            BIGSERIAL    PRIMARY KEY,
    quest_id             VARCHAR(16)  NOT NULL REFERENCES quests(quest_id) ON DELETE CASCADE,
    reward_tier          VARCHAR(16)  NOT NULL DEFAULT 'GUARANTEED', -- GUARANTEED | CHOICE_ONE | RANK_S | RANK_A | RANK_B | DROP_TABLE
    reward_type          VARCHAR(24)  NOT NULL,           -- TRAINER_EXP | POKEDOLLAR | ITEM | TM | TUTOR_SCROLL | POKEMON | BADGE | FIELD_SKILL | OUTFIT_PIECE | OUTFIT_MAT | RESEARCH_PTS | BATTLE_PTS | GUILD_MERIT | TITLE
    reward_ref_id        VARCHAR(64)  NOT NULL,
    quantity             INTEGER      NOT NULL DEFAULT 1,
    drop_chance_bps      SMALLINT     NOT NULL DEFAULT 10000, -- 10000 = 100.00%
    bind_on_pickup       BOOLEAN      NOT NULL DEFAULT FALSE,
    metadata_json        JSONB        NOT NULL DEFAULT '{}'::jsonb
);

-- 5. Player Quest Progress (Runtime) with Idempotent reward_claim_token
CREATE TABLE IF NOT EXISTS player_quest_progress (
    player_id            UUID         NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    quest_id             VARCHAR(16)  NOT NULL REFERENCES quests(quest_id),
    quest_state          VARCHAR(20)  NOT NULL,           -- LOCKED | AVAILABLE | ACCEPTED | IN_PROGRESS | READY_TO_TURN_IN | COMPLETED | EXPIRED | COOLDOWN
    current_step_index   SMALLINT     NOT NULL DEFAULT 1,
    step_counters_json   JSONB        NOT NULL DEFAULT '{}'::jsonb,
    chosen_branch        VARCHAR(16)  NULL,
    accepted_at          TIMESTAMPTZ  NULL,
    completed_at         TIMESTAMPTZ  NULL,
    next_available_at    TIMESTAMPTZ  NULL,
    completion_count     INTEGER      NOT NULL DEFAULT 0,
    reward_claim_token   UUID         NULL UNIQUE,        -- Idempotency key preventing reward duplication
    PRIMARY KEY (player_id, quest_id)
);
CREATE INDEX IF NOT EXISTS idx_pqp_player_state ON player_quest_progress (player_id, quest_state);
