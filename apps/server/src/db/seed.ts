import { DatabaseSync } from 'node:sqlite';
import { SEED_FIELDS, SEED_COMPARISONS } from './seedFields.js';
import { SEED_TOOLS, SEED_FIELD_TOOL_MAPPINGS } from './seedTools.js';
import { syncCurriculum } from '../services/learningCenter.js';
import { SEED_ROADMAPS, SEED_PROJECTS, SEED_RESOURCES } from './seedLearning.js';
import { withTransaction } from './transaction.js';

export function seedDatabase(db: DatabaseSync): void {
  seedCatalog(db);
  syncCurriculum(db);
}

function seedCatalog(db: DatabaseSync): void {
  const existingFields = db.prepare('SELECT COUNT(*) as cnt FROM technical_fields').get() as { cnt: number };
  if (existingFields.cnt > 0) {
    // Non-destructive catalog sync for newly added tools & mappings on existing DBs
    // Wrap in a transaction so hundreds of INSERT/UPSERT statements share one disk sync
    // instead of one per row (critical for Sandbox / low-resource environments).
    withTransaction(db, () => {
    const insertToolIgnore = db.prepare(`
      INSERT OR IGNORE INTO software_tools (
        id, slug, name, category, description, why_useful, level, pricing,
        official_website, download_url, docs_url, tutorial_url, supported_os,
        min_ram_gb, recommended_ram_gb, min_vram_gb, approx_size_mb,
        install_instructions, config_instructions, verify_instructions,
        alternatives, is_cloud_based
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertRecipeIgnore = db.prepare(`
      INSERT OR IGNORE INTO installation_recipes (
        id, tool_id, os, package_manager, package_id, install_command,
        verify_command, uninstall_command, requires_admin, checksum_note, post_install_steps
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertMappingIgnore = db.prepare(`
      INSERT OR IGNORE INTO field_tool_mappings (field_id, tool_id, role, priority, reason)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const t of SEED_TOOLS) {
      insertToolIgnore.run(
        t.id, t.slug, t.name, t.category, t.description, t.whyUseful, t.level, t.pricing,
        t.officialWebsite, t.downloadUrl, t.docsUrl, t.tutorialUrl, JSON.stringify(t.supportedOs),
        t.minRamGb, t.recommendedRamGb, t.minVramGb, t.approxSizeMb,
        t.installInstructions, t.configInstructions, t.verifyInstructions,
        JSON.stringify(t.alternatives), t.isCloudBased ? 1 : 0
      );
      for (const r of t.recipes) {
        insertRecipeIgnore.run(
          r.id, r.toolId, r.os, r.packageManager, r.packageId, r.installCommand,
          r.verifyCommand, r.uninstallCommand ?? null, r.requiresAdmin ? 1 : 0,
          r.checksumNote ?? null, JSON.stringify(r.postInstallSteps)
        );
      }
    }
    for (const m of SEED_FIELD_TOOL_MAPPINGS) {
      insertMappingIgnore.run(m.fieldId, m.toolId, m.role, m.priority, m.reason);
    }
    refreshReviewedCatalog(db);

    // Non-destructive sync for v0.8.0 roadmaps, resources, and projects metadata
    const upsertRoadmap = db.prepare(`
      INSERT INTO learning_roadmaps (id, field_id, title, overview) VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET title = excluded.title, overview = excluded.overview
    `);
    const upsertMilestoneMeta = db.prepare(`
      INSERT INTO roadmap_milestones (
        id, roadmap_id, stage_number, stage_title, title, description,
        skills, required_tool_ids, prerequisites, learning_objectives,
        recommended_resource_ids, related_project_id, estimated_hours,
        assignment, checkpoint, status, completed, completed_exercises, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'not_started', 0, 0, '')
      ON CONFLICT(id) DO UPDATE SET
        stage_number = excluded.stage_number,
        stage_title = excluded.stage_title,
        title = excluded.title,
        description = excluded.description,
        skills = excluded.skills,
        required_tool_ids = excluded.required_tool_ids,
        prerequisites = excluded.prerequisites,
        learning_objectives = excluded.learning_objectives,
        recommended_resource_ids = excluded.recommended_resource_ids,
        related_project_id = excluded.related_project_id,
        estimated_hours = excluded.estimated_hours,
        assignment = excluded.assignment,
        checkpoint = excluded.checkpoint
    `);
    for (const rm of SEED_ROADMAPS) {
      upsertRoadmap.run(rm.id, rm.fieldId, rm.title, rm.overview);
      for (const ms of rm.milestones) {
        upsertMilestoneMeta.run(
          ms.id, ms.roadmapId, ms.stageNumber, ms.stageTitle, ms.title, ms.description,
          JSON.stringify(ms.skills), JSON.stringify(ms.requiredToolIds),
          JSON.stringify(ms.prerequisites), JSON.stringify(ms.learningObjectives),
          JSON.stringify(ms.recommendedResourceIds), ms.relatedProjectId ?? null,
          ms.estimatedHours, ms.assignment, ms.checkpoint
        );
      }
    }

    const upsertRes = db.prepare(`
      INSERT INTO learning_resources (id, field_id, title, kind, level, is_official, is_free, url, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title, kind = excluded.kind, level = excluded.level,
        is_official = excluded.is_official, is_free = excluded.is_free,
        url = excluded.url, description = excluded.description
    `);
    for (const res of SEED_RESOURCES) {
      upsertRes.run(
        res.id, res.fieldId, res.title, res.kind, res.level,
        res.isOfficial ? 1 : 0, res.isFree ? 1 : 0, res.url, res.description
      );
    }

    const upsertProjMeta = db.prepare(`
      UPDATE projects SET prerequisites = ?, skills_demonstrated = ? WHERE id = ?
    `);
    for (const p of SEED_PROJECTS) {
      upsertProjMeta.run(JSON.stringify(p.prerequisites), JSON.stringify(p.skillsDemonstrated), p.id);
    }
    });
    return;
  }

  withTransaction(db, () => {
    const insertField = db.prepare(`
      INSERT INTO technical_fields (
        id, slug, name, category, summary, what_professionals_do,
        essential_skills, languages, industry_applications, beginner_difficulty,
        career_opportunities, recommended_learning_order,
        min_ram_gb, recommended_ram_gb, gpu_required, min_storage_gb
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const f of SEED_FIELDS) {
      insertField.run(
        f.id,
        f.slug,
        f.name,
        f.category,
        f.summary,
        f.whatProfessionalsDo,
        JSON.stringify(f.essentialSkills),
        JSON.stringify(f.languages),
        JSON.stringify(f.industryApplications),
        f.beginnerDifficulty,
        JSON.stringify(f.careerOpportunities),
        JSON.stringify(f.recommendedLearningOrder),
        f.minRamGb,
        f.recommendedRamGb,
        f.gpuRequired ? 1 : 0,
        f.minStorageGb
      );
    }

    const insertComparison = db.prepare(`
      INSERT INTO field_comparisons (
        id, title, field_a_id, field_b_id, focus_difference,
        overlap, field_a_strengths, field_b_strengths, how_to_choose
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const c of SEED_COMPARISONS) {
      insertComparison.run(
        c.id,
        c.title,
        c.fieldAId,
        c.fieldBId,
        c.focusDifference,
        JSON.stringify(c.overlap),
        JSON.stringify(c.fieldAStrengths),
        JSON.stringify(c.fieldBStrengths),
        c.howToChoose
      );
    }

    const insertTool = db.prepare(`
      INSERT INTO software_tools (
        id, slug, name, category, description, why_useful, level, pricing,
        official_website, download_url, docs_url, tutorial_url, supported_os,
        min_ram_gb, recommended_ram_gb, min_vram_gb, approx_size_mb,
        install_instructions, config_instructions, verify_instructions,
        alternatives, is_cloud_based
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertRecipe = db.prepare(`
      INSERT INTO installation_recipes (
        id, tool_id, os, package_manager, package_id, install_command,
        verify_command, uninstall_command, requires_admin, checksum_note, post_install_steps
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const t of SEED_TOOLS) {
      insertTool.run(
        t.id,
        t.slug,
        t.name,
        t.category,
        t.description,
        t.whyUseful,
        t.level,
        t.pricing,
        t.officialWebsite,
        t.downloadUrl,
        t.docsUrl,
        t.tutorialUrl,
        JSON.stringify(t.supportedOs),
        t.minRamGb,
        t.recommendedRamGb,
        t.minVramGb,
        t.approxSizeMb,
        t.installInstructions,
        t.configInstructions,
        t.verifyInstructions,
        JSON.stringify(t.alternatives),
        t.isCloudBased ? 1 : 0
      );

      for (const r of t.recipes) {
        insertRecipe.run(
          r.id,
          r.toolId,
          r.os,
          r.packageManager,
          r.packageId,
          r.installCommand,
          r.verifyCommand,
          r.uninstallCommand ?? null,
          r.requiresAdmin ? 1 : 0,
          r.checksumNote ?? null,
          JSON.stringify(r.postInstallSteps)
        );
      }
    }

    const insertMapping = db.prepare(`
      INSERT OR IGNORE INTO field_tool_mappings (field_id, tool_id, role, priority, reason)
      VALUES (?, ?, ?, ?, ?)
    `);

    const mappedFieldIds = new Set<string>();
    for (const m of SEED_FIELD_TOOL_MAPPINGS) {
      insertMapping.run(m.fieldId, m.toolId, m.role, m.priority, m.reason);
      mappedFieldIds.add(m.fieldId);
    }

    // Ensure every field in the 45-discipline directory has a sensible starter toolkit
    for (const f of SEED_FIELDS) {
      if (!mappedFieldIds.has(f.id)) {
        insertMapping.run(f.id, 'vscode', 'essential', 95, `Primary lightweight code and documentation editor for ${f.name}.`);
        insertMapping.run(f.id, 'git', 'essential', 90, `Version control for ${f.name} projects and portfolios.`);
        insertMapping.run(f.id, 'python', 'recommended', 85, `Scripting, automation, and numerical analysis for ${f.name}.`);
        if (f.category === 'engineering') {
          insertMapping.run(f.id, 'octave', 'lightweight_alternative', 80, `Open-source MATLAB-compatible numerical modeling for ${f.name}.`);
        }
      }
    }

    const insertRoadmap = db.prepare(`
      INSERT INTO learning_roadmaps (id, field_id, title, overview) VALUES (?, ?, ?, ?)
    `);
    const insertMilestone = db.prepare(`
      INSERT INTO roadmap_milestones (
        id, roadmap_id, stage_number, stage_title, title, description,
        skills, required_tool_ids, prerequisites, learning_objectives,
        recommended_resource_ids, related_project_id, estimated_hours,
        assignment, checkpoint, status, completed, completed_exercises, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const roadmapFieldIds = new Set<string>();
    for (const rm of SEED_ROADMAPS) {
      insertRoadmap.run(rm.id, rm.fieldId, rm.title, rm.overview);
      roadmapFieldIds.add(rm.fieldId);
      for (const ms of rm.milestones) {
        insertMilestone.run(
          ms.id,
          ms.roadmapId,
          ms.stageNumber,
          ms.stageTitle,
          ms.title,
          ms.description,
          JSON.stringify(ms.skills),
          JSON.stringify(ms.requiredToolIds),
          JSON.stringify(ms.prerequisites),
          JSON.stringify(ms.learningObjectives),
          JSON.stringify(ms.recommendedResourceIds),
          ms.relatedProjectId ?? null,
          ms.estimatedHours,
          ms.assignment,
          ms.checkpoint,
          ms.status,
          ms.completed ? 1 : 0,
          ms.completedExercises,
          ms.notes
        );
      }
    }

    // Generate structured roadmaps from recommendedLearningOrder for remaining fields
    const stageNames = ['Foundations', 'Core Skills', 'Tools & Technologies', 'Intermediate Concepts', 'Practical Projects', 'Advanced Skills', 'Career Preparation'];
    for (const f of SEED_FIELDS) {
      if (!roadmapFieldIds.has(f.id)) {
        const rmId = `roadmap-${f.id}`;
        insertRoadmap.run(
          rmId,
          f.id,
          `${f.name} Learning Roadmap`,
          `Structured progression for ${f.name}: ${f.summary}`
        );
        f.recommendedLearningOrder.forEach((stepTitle, idx) => {
          const prevId = idx > 0 ? [`${f.id}-m${idx}`] : [];
          insertMilestone.run(
            `${f.id}-m${idx + 1}`,
            rmId,
            idx + 1,
            stageNames[idx] || `Stage ${idx + 1}`,
            stepTitle,
            `Build core competency in ${stepTitle} for ${f.name}.`,
            JSON.stringify(f.essentialSkills.slice(0, 3)),
            JSON.stringify(['vscode', 'git', 'python']),
            JSON.stringify(prevId),
            JSON.stringify([`Understand ${stepTitle} principles`, `Apply ${stepTitle} in a small exercise`]),
            JSON.stringify([]),
            idx === f.recommendedLearningOrder.length - 1 ? `proj-${f.id}-starter` : null,
            20,
            `Complete a focused practical exercise demonstrating ${stepTitle}.`,
            `Document your ${stepTitle} notes and verify your environment tools.`,
            'not_started',
            0,
            0,
            ''
          );
        });
      }
    }

    const insertProject = db.prepare(`
      INSERT INTO projects (
        id, field_id, title, difficulty, overview, required_skills, required_tool_ids,
        prerequisites, skills_demonstrated, dataset_or_resources, stages, completed_stages,
        expected_outcome, estimated_hours, repo_structure, testing_checklist, status, github_url, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const projectFieldIds = new Set<string>();
    for (const p of SEED_PROJECTS) {
      insertProject.run(
        p.id,
        p.fieldId,
        p.title,
        p.difficulty,
        p.overview,
        JSON.stringify(p.requiredSkills),
        JSON.stringify(p.requiredToolIds),
        JSON.stringify(p.prerequisites),
        JSON.stringify(p.skillsDemonstrated),
        p.datasetOrResources,
        JSON.stringify(p.stages),
        JSON.stringify(p.completedStages),
        p.expectedOutcome,
        p.estimatedHours,
        JSON.stringify(p.repoStructure),
        JSON.stringify(p.testingChecklist),
        p.status,
        p.githubUrl,
        p.notes
      );
      projectFieldIds.add(p.fieldId);
    }

    // Add a starter project for every remaining field
    for (const f of SEED_FIELDS) {
      if (!projectFieldIds.has(f.id)) {
        insertProject.run(
          `proj-${f.id}-starter`,
          f.id,
          `${f.name} Foundations Portfolio Project`,
          'beginner',
          `Apply ${f.essentialSkills.slice(0, 3).join(', ')} in a practical ${f.name} starter build.`,
          JSON.stringify(f.essentialSkills.slice(0, 3)),
          JSON.stringify(['vscode', 'git', 'python']),
          JSON.stringify(['Basic familiarity with core tools']),
          JSON.stringify(f.essentialSkills.slice(0, 3)),
          `Official ${f.name} documentation and sample datasets`,
          JSON.stringify([
            'Set up isolated workspace and Git repository',
            `Implement core ${f.name} workflow`,
            'Validate output with reproducible tests',
            'Write clear README documentation',
          ]),
          JSON.stringify([]),
          `A documented, reproducible ${f.name} starter repository.`,
          12,
          JSON.stringify(['src/', 'docs/', 'tests/', 'README.md']),
          JSON.stringify(['Runs cleanly in a fresh environment', 'Includes usage instructions']),
          'not_started',
          '',
          ''
        );
      }
    }

    const insertResource = db.prepare(`
      INSERT INTO learning_resources (
        id, field_id, title, kind, level, is_official, is_free, url, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const res of SEED_RESOURCES) {
      insertResource.run(
        res.id,
        res.fieldId,
        res.title,
        res.kind,
        res.level,
        res.isOfficial ? 1 : 0,
        res.isFree ? 1 : 0,
        res.url,
        res.description
      );
    }

    // Seed a default environment profile
    db.prepare(`
      INSERT INTO environment_profiles (
        id, name, field_id, runtime_type, runtime_version, packages, env_vars, export_manifest, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'env-ds-starter',
      'Python Data Science Environment',
      'data-science',
      'python_venv',
      '3.12',
      JSON.stringify(['numpy', 'pandas', 'scikit-learn', 'matplotlib', 'jupyterlab']),
      JSON.stringify({ PYTHONUNBUFFERED: '1', JUPYTER_PREFER_ENV_PATH: '1' }),
      'numpy>=2.0\npandas>=2.2\nscikit-learn>=1.5\nmatplotlib>=3.9\njupyterlab>=4.2\n',
      new Date().toISOString()
    );

  });
}

/**
 * Tools and their installation recipes are reviewed catalog data, never edited by the person. INSERT OR IGNORE leaves
 * old rows alone, so a corrected recipe (for example a fixed package ID) would never reach an existing installation.
 * This brings existing rows up to date and removes recipes the catalog no longer has. User data is not touched: job
 * history keeps its own copy of the command, and installed-tool results are kept.
 */
export function refreshReviewedCatalog(db: DatabaseSync): void {
  const updateTool = db.prepare(`
    UPDATE software_tools SET name = ?, category = ?, description = ?, why_useful = ?, level = ?, pricing = ?,
      official_website = ?, download_url = ?, docs_url = ?, tutorial_url = ?, supported_os = ?, install_instructions = ?,
      config_instructions = ?, verify_instructions = ?, is_cloud_based = ?
    WHERE id = ?
  `);
  const upsertRecipe = db.prepare(`
    INSERT INTO installation_recipes (
      id, tool_id, os, package_manager, package_id, install_command,
      verify_command, uninstall_command, requires_admin, checksum_note, post_install_steps
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      tool_id = excluded.tool_id, os = excluded.os, package_manager = excluded.package_manager,
      package_id = excluded.package_id, install_command = excluded.install_command, verify_command = excluded.verify_command,
      uninstall_command = excluded.uninstall_command, requires_admin = excluded.requires_admin,
      checksum_note = excluded.checksum_note, post_install_steps = excluded.post_install_steps
  `);
  const keep = new Set<string>();
  for (const t of SEED_TOOLS) {
    updateTool.run(
      t.name, t.category, t.description, t.whyUseful, t.level, t.pricing, t.officialWebsite, t.downloadUrl, t.docsUrl,
      t.tutorialUrl, JSON.stringify(t.supportedOs), t.installInstructions, t.configInstructions, t.verifyInstructions,
      t.isCloudBased ? 1 : 0, t.id
    );
    for (const r of t.recipes) {
      keep.add(r.id);
      upsertRecipe.run(
        r.id, r.toolId, r.os, r.packageManager, r.packageId, r.installCommand, r.verifyCommand,
        r.uninstallCommand ?? null, r.requiresAdmin ? 1 : 0, r.checksumNote ?? null, JSON.stringify(r.postInstallSteps)
      );
    }
  }
  const catalogTools = new Set(SEED_TOOLS.map((t) => t.id));
  for (const row of db.prepare('SELECT id, tool_id FROM installation_recipes').all() as Array<{ id: string; tool_id: string }>) {
    if (catalogTools.has(row.tool_id) && !keep.has(row.id)) db.prepare('DELETE FROM installation_recipes WHERE id = ?').run(row.id);
  }
}
