import { copyBeforeUpgrade } from '../services/learningCenter.js';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { withTransaction } from './transaction.js';

let dbInstance: DatabaseSync | null = null;

export function getDb(dbPath?: string): DatabaseSync {
  if (dbInstance && !dbPath) {
    return dbInstance;
  }

  const resolvedPath =
    dbPath ??
    process.env.DEVLAUNCH_DB_PATH ??
    path.resolve(process.cwd(), 'data', 'devlaunch.db');

  if (resolvedPath !== ':memory:') {
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
  }

  copyBeforeUpgrade(resolvedPath, (file) => new DatabaseSync(file));
  const db = new DatabaseSync(resolvedPath);
  // Damage in a table that startup does not touch (the profile, for example) would otherwise show up later as a page
  // that always fails. A read-only check of every page takes milliseconds; the file is left exactly as it is.
  const check = (db.prepare('PRAGMA quick_check(1)').get() as { quick_check: string } | undefined)?.quick_check;
  if (check !== 'ok') {
    db.close();
    throw new Error(`database disk image is malformed (quick_check: ${check})`);
  }
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;'); // the reminder check may be writing at the same moment
  initializeSchema(db);

  if (!dbPath) {
    dbInstance = db;
  }
  return db;
}

/**
 * Creates the tables and upgrades older databases. One transaction: about 45 statements share one disk sync, and an
 * upgrade that stops half way (power cut, full disk) leaves the database as it was instead of half migrated. Several
 * upgrade steps add more than one column and are skipped when the first column exists, so a half-applied step would
 * never be completed.
 */
export function initializeSchema(db: DatabaseSync): void {
  withTransaction(db, () => createAndUpgrade(db));
}

function createAndUpgrade(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      primary_field_id TEXT NOT NULL,
      active_field_ids TEXT NOT NULL, -- JSON array
      experience_level TEXT NOT NULL,
      status TEXT NOT NULL,
      primary_goal TEXT NOT NULL,
      budget_preference TEXT NOT NULL,
      tool_preference TEXT NOT NULL,
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hardware_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      os TEXT NOT NULL,
      os_version TEXT NOT NULL,
      cpu_model TEXT NOT NULL,
      cpu_cores INTEGER NOT NULL,
      cpu_arch TEXT NOT NULL,
      ram_gb REAL NOT NULL,
      gpu_model TEXT NOT NULL,
      gpu_type TEXT NOT NULL,
      vram_gb REAL NOT NULL,
      free_storage_gb REAL NOT NULL,
      total_storage_gb REAL NOT NULL,
      detected_automatically INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS technical_fields (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      what_professionals_do TEXT NOT NULL,
      essential_skills TEXT NOT NULL, -- JSON
      languages TEXT NOT NULL, -- JSON
      industry_applications TEXT NOT NULL, -- JSON
      beginner_difficulty TEXT NOT NULL,
      career_opportunities TEXT NOT NULL, -- JSON
      recommended_learning_order TEXT NOT NULL, -- JSON
      min_ram_gb REAL NOT NULL,
      recommended_ram_gb REAL NOT NULL,
      gpu_required INTEGER NOT NULL DEFAULT 0,
      min_storage_gb REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS field_comparisons (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      field_a_id TEXT NOT NULL,
      field_b_id TEXT NOT NULL,
      focus_difference TEXT NOT NULL,
      overlap TEXT NOT NULL, -- JSON
      field_a_strengths TEXT NOT NULL, -- JSON
      field_b_strengths TEXT NOT NULL, -- JSON
      how_to_choose TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS software_tools (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      why_useful TEXT NOT NULL,
      level TEXT NOT NULL,
      pricing TEXT NOT NULL,
      official_website TEXT NOT NULL,
      download_url TEXT NOT NULL,
      docs_url TEXT NOT NULL,
      tutorial_url TEXT NOT NULL,
      supported_os TEXT NOT NULL, -- JSON
      min_ram_gb REAL NOT NULL,
      recommended_ram_gb REAL NOT NULL,
      min_vram_gb REAL NOT NULL,
      approx_size_mb REAL,
      install_instructions TEXT NOT NULL,
      config_instructions TEXT NOT NULL,
      verify_instructions TEXT NOT NULL,
      alternatives TEXT NOT NULL, -- JSON
      is_cloud_based INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS field_tool_mappings (
      field_id TEXT NOT NULL,
      tool_id TEXT NOT NULL,
      role TEXT NOT NULL,
      priority INTEGER NOT NULL DEFAULT 50,
      reason TEXT NOT NULL,
      PRIMARY KEY (field_id, tool_id, role),
      FOREIGN KEY (field_id) REFERENCES technical_fields(id) ON DELETE CASCADE,
      FOREIGN KEY (tool_id) REFERENCES software_tools(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS installation_recipes (
      id TEXT PRIMARY KEY,
      tool_id TEXT NOT NULL,
      os TEXT NOT NULL,
      package_manager TEXT NOT NULL,
      package_id TEXT NOT NULL,
      install_command TEXT NOT NULL,
      verify_command TEXT NOT NULL,
      uninstall_command TEXT,
      requires_admin INTEGER NOT NULL DEFAULT 0,
      checksum_note TEXT,
      post_install_steps TEXT NOT NULL, -- JSON
      FOREIGN KEY (tool_id) REFERENCES software_tools(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS installed_tool_status (
      tool_id TEXT PRIMARY KEY,
      installed INTEGER NOT NULL DEFAULT 0,
      detected_version TEXT,
      latest_known_version TEXT,
      update_available INTEGER NOT NULL DEFAULT 0,
      executable_path TEXT,
      checked_at TEXT NOT NULL,
      FOREIGN KEY (tool_id) REFERENCES software_tools(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS installation_jobs (
      id TEXT PRIMARY KEY,
      tool_id TEXT NOT NULL,
      tool_name TEXT NOT NULL,
      recipe_id TEXT NOT NULL,
      command TEXT NOT NULL,
      status TEXT NOT NULL,
      logs TEXT NOT NULL, -- JSON
      verified INTEGER NOT NULL DEFAULT 0,
      error_message TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS diagnostic_reports (
      id TEXT PRIMARY KEY,
      mode TEXT NOT NULL,
      field_id TEXT,
      ran_at TEXT NOT NULL,
      summary TEXT NOT NULL, -- JSON
      issues TEXT NOT NULL -- JSON
    );

    CREATE TABLE IF NOT EXISTS learning_roadmaps (
      id TEXT PRIMARY KEY,
      field_id TEXT NOT NULL,
      title TEXT NOT NULL,
      overview TEXT NOT NULL,
      FOREIGN KEY (field_id) REFERENCES technical_fields(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS roadmap_milestones (
      id TEXT PRIMARY KEY,
      roadmap_id TEXT NOT NULL,
      stage_number INTEGER NOT NULL,
      stage_title TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      skills TEXT NOT NULL, -- JSON
      required_tool_ids TEXT NOT NULL, -- JSON
      estimated_hours INTEGER NOT NULL,
      assignment TEXT NOT NULL,
      checkpoint TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (roadmap_id) REFERENCES learning_roadmaps(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      field_id TEXT NOT NULL,
      title TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      overview TEXT NOT NULL,
      required_skills TEXT NOT NULL, -- JSON
      required_tool_ids TEXT NOT NULL, -- JSON
      dataset_or_resources TEXT NOT NULL,
      stages TEXT NOT NULL, -- JSON
      expected_outcome TEXT NOT NULL,
      estimated_hours INTEGER NOT NULL,
      repo_structure TEXT NOT NULL, -- JSON
      testing_checklist TEXT NOT NULL, -- JSON
      status TEXT NOT NULL DEFAULT 'not_started',
      github_url TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (field_id) REFERENCES technical_fields(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS learning_resources (
      id TEXT PRIMARY KEY,
      field_id TEXT NOT NULL,
      title TEXT NOT NULL,
      kind TEXT NOT NULL,
      is_official INTEGER NOT NULL DEFAULT 0,
      is_free INTEGER NOT NULL DEFAULT 1,
      url TEXT NOT NULL,
      description TEXT NOT NULL,
      FOREIGN KEY (field_id) REFERENCES technical_fields(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS environment_profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      field_id TEXT NOT NULL,
      runtime_type TEXT NOT NULL,
      runtime_version TEXT NOT NULL,
      packages TEXT NOT NULL, -- JSON
      env_vars TEXT NOT NULL, -- JSON
      export_manifest TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      context_snapshot TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      item_type TEXT NOT NULL,
      item_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (item_type, item_id)
    );

    CREATE TABLE IF NOT EXISTS activity_history (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      detail TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );

    -- v1.1.0: what the learner does. The lessons themselves ship with the app, so an update never touches these.
    CREATE TABLE IF NOT EXISTS learning_journeys (
      field_id TEXT PRIMARY KEY,
      status TEXT NOT NULL DEFAULT 'active',
      started_at TEXT NOT NULL,
      last_activity_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS module_progress (
      module_id TEXT PRIMARY KEY,
      field_id TEXT NOT NULL,
      exercises TEXT NOT NULL DEFAULT '[]', -- JSON: ids of finished exercises
      best_score INTEGER,
      attempts INTEGER NOT NULL DEFAULT 0,
      earlier INTEGER NOT NULL DEFAULT 0, -- completed in DevLaunch 1.0, without an assessment
      notes TEXT NOT NULL DEFAULT '',
      completed_at TEXT,
      updated_at TEXT NOT NULL
    );
    -- v1.1.0 learning progress: one row for each study step that the learner marks. The step is the lesson text of a
    -- module (item_type 'lesson', item_id 'lesson') or one of its external resources (item_type 'resource', item_id =
    -- resource id). Exercises and the assessment are not stored here: they keep their own evidence in module_progress.
    -- reason says why the step counts: 'completed' (worked through) or 'already_know' (skipped, known already).
    -- carried_over = 1: counted for a module that was completed before these steps were tracked.
    CREATE TABLE IF NOT EXISTS learning_item_progress (
      module_id TEXT NOT NULL,
      item_type TEXT NOT NULL CHECK (item_type IN ('lesson', 'resource')),
      item_id TEXT NOT NULL,
      field_id TEXT NOT NULL,
      reason TEXT NOT NULL CHECK (reason IN ('completed', 'already_know')),
      carried_over INTEGER NOT NULL DEFAULT 0,
      marked_at TEXT NOT NULL,
      PRIMARY KEY (module_id, item_type, item_id)
    );
    CREATE INDEX IF NOT EXISTS idx_learning_item_progress_field ON learning_item_progress (field_id);
    CREATE TABLE IF NOT EXISTS project_scores (
      project_id TEXT PRIMARY KEY,
      scores TEXT NOT NULL, -- JSON: percent for each rubric line, given by the learner
      total INTEGER NOT NULL,
      reflection TEXT NOT NULL,
      scored_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS learning_activity (
      id TEXT PRIMARY KEY,
      field_id TEXT NOT NULL,
      item_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      minutes INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS beta_feedback (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      context_field_id TEXT,
      section TEXT,
      tool_id TEXT,
      status TEXT NOT NULL DEFAULT 'saved_locally',
      created_at TEXT NOT NULL
    );
  `);

  // 1.1.0: an approved job knows whether it installs or updates, so an update is not skipped as "already installed"
  if (!(db.prepare('PRAGMA table_info(installation_jobs)').all() as Array<{ name: string }>).some((c) => c.name === 'purpose')) {
    db.exec("ALTER TABLE installation_jobs ADD COLUMN purpose TEXT NOT NULL DEFAULT 'install';");
  }

  // Safe additive column migration for existing v0.6.0 databases
  const fbCols = db.prepare('PRAGMA table_info(beta_feedback)').all() as Array<{ name: string }>;
  const fbColNames = new Set(fbCols.map((c) => c.name));
  if (!fbColNames.has('section')) {
    db.exec('ALTER TABLE beta_feedback ADD COLUMN section TEXT;');
  }
  if (!fbColNames.has('tool_id')) {
    db.exec('ALTER TABLE beta_feedback ADD COLUMN tool_id TEXT;');
  }

  // Safe additive migrations for v0.8.0 Learning Intelligence
  const msCols = new Set(
    (db.prepare('PRAGMA table_info(roadmap_milestones)').all() as Array<{ name: string }>).map((c) => c.name)
  );
  if (!msCols.has('status')) {
    db.exec("ALTER TABLE roadmap_milestones ADD COLUMN status TEXT NOT NULL DEFAULT 'not_started';");
    db.exec("UPDATE roadmap_milestones SET status = 'completed' WHERE completed = 1;");
  }
  if (!msCols.has('prerequisites')) {
    db.exec("ALTER TABLE roadmap_milestones ADD COLUMN prerequisites TEXT NOT NULL DEFAULT '[]';");
  }
  if (!msCols.has('learning_objectives')) {
    db.exec("ALTER TABLE roadmap_milestones ADD COLUMN learning_objectives TEXT NOT NULL DEFAULT '[]';");
  }
  if (!msCols.has('recommended_resource_ids')) {
    db.exec("ALTER TABLE roadmap_milestones ADD COLUMN recommended_resource_ids TEXT NOT NULL DEFAULT '[]';");
  }
  if (!msCols.has('related_project_id')) {
    db.exec('ALTER TABLE roadmap_milestones ADD COLUMN related_project_id TEXT;');
  }
  if (!msCols.has('completed_exercises')) {
    db.exec('ALTER TABLE roadmap_milestones ADD COLUMN completed_exercises INTEGER NOT NULL DEFAULT 0;');
  }

  const resCols = new Set(
    (db.prepare('PRAGMA table_info(learning_resources)').all() as Array<{ name: string }>).map((c) => c.name)
  );
  if (!resCols.has('level')) {
    db.exec("ALTER TABLE learning_resources ADD COLUMN level TEXT NOT NULL DEFAULT 'beginner';");
  }

  const projCols = new Set(
    (db.prepare('PRAGMA table_info(projects)').all() as Array<{ name: string }>).map((c) => c.name)
  );
  if (!projCols.has('prerequisites')) {
    db.exec("ALTER TABLE projects ADD COLUMN prerequisites TEXT NOT NULL DEFAULT '[]';");
  }
  if (!projCols.has('skills_demonstrated')) {
    db.exec("ALTER TABLE projects ADD COLUMN skills_demonstrated TEXT NOT NULL DEFAULT '[]';");
  }
  if (!projCols.has('completed_stages')) {
    db.exec("ALTER TABLE projects ADD COLUMN completed_stages TEXT NOT NULL DEFAULT '[]';");
  }

  // v1.1.0 learning progress: when a lesson was opened, and how long it was open and in use. Additive columns; nothing
  // that is stored already changes.
  const mpCols = new Set((db.prepare('PRAGMA table_info(module_progress)').all() as Array<{ name: string }>).map((c) => c.name));
  if (!mpCols.has('first_visited_at')) db.exec('ALTER TABLE module_progress ADD COLUMN first_visited_at TEXT;');
  if (!mpCols.has('last_visited_at')) db.exec('ALTER TABLE module_progress ADD COLUMN last_visited_at TEXT;');
  if (!mpCols.has('active_seconds')) db.exec('ALTER TABLE module_progress ADD COLUMN active_seconds INTEGER NOT NULL DEFAULT 0;');

  // v1.0.1: tool status records its evidence. Old rows compared versions with a fixed list and counted web apps
  // as installed; those claims are cleared and the next scan replaces them.
  const statusCols = new Set(
    (db.prepare('PRAGMA table_info(installed_tool_status)').all() as Array<{ name: string }>).map((c) => c.name)
  );
  if (!statusCols.has('update_status')) {
    db.exec(`
      ALTER TABLE installed_tool_status ADD COLUMN update_status TEXT NOT NULL DEFAULT 'not_checked';
      ALTER TABLE installed_tool_status ADD COLUMN detection_source TEXT;
      UPDATE installed_tool_status SET latest_known_version = NULL, update_available = 0;
      DELETE FROM installed_tool_status WHERE tool_id IN (SELECT id FROM software_tools WHERE is_cloud_based = 1);
    `);
  }

  const now = new Date().toISOString();
  db.prepare('INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (?, ?)').run('1.0.0', now);
  db.prepare('INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (?, ?)').run('1.0.1', now);

  // Queued jobs have no process to wait for after a restart: ask for approval again
  db.prepare("UPDATE installation_jobs SET status = 'awaiting_approval', updated_at = ? WHERE status = 'queued'").run(now);

  // Recover any installation jobs left mid-flight from an unclean shutdown / crash
  const interrupted = db
    .prepare(
      "SELECT id, logs FROM installation_jobs WHERE status IN ('validating', 'downloading', 'installing', 'verifying')"
    )
    .all() as Array<{ id: string; logs: string }>;

  for (const job of interrupted) {
    const logs: string[] = JSON.parse(job.logs || '[]');
    const msg = 'Installation was interrupted by an unexpected application shutdown. Click Retry to run again.';
    logs.push(`[${now}] ${msg}`);
    db.prepare(
      "UPDATE installation_jobs SET status = 'failed', verified = 0, error_message = ?, logs = ?, updated_at = ? WHERE id = ?"
    ).run(msg, JSON.stringify(logs), now, job.id);
  }
}
