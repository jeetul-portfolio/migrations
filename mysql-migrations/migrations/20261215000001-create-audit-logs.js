/**
 * General application audit trail.
 *
 * Complements auth_audit_logs (authentication/security events) with business,
 * administrative, API, AI-agent, and MCP activity.
 *
 * module identifies the portfolio/application section (ARTICLES, EXPERIENCES,
 * PROJECTS, SKILLS, CATEGORIES, TAGS, SERIES, AUTH, USERS, SYSTEM, etc.).
 * resource_type identifies the entity within that module (ARTICLE, EXPERIENCE).
 * action identifies the operation (CREATED, UPDATED, DELETED, PUBLISHED,
 * UNPUBLISHED, LOGIN, LOGOUT, EXECUTED, etc.).
 *
 * actor_type values: HUMAN, AI_AGENT, MCP_CLIENT, SERVICE, SYSTEM, API_CLIENT.
 * source values: ADMIN_UI, API, MCP, BACKGROUND_JOB, WEBHOOK, INTERNAL.
 * outcome values: SUCCESS, FAILURE, DENIED.
 *
 * Actor identifiers are intentionally not foreign-keyed to users: agent and
 * integration identities are not users, and audit history must survive account
 * deletion. principal_user_id records the authenticated human principal when an
 * agent/client acts on that person's behalf.
 *
 * Do not put credentials, access tokens, secrets, or unredacted sensitive data
 * in before_data, after_data, or context.
 */
module.exports = {
  up: async ({ context: queryInterface }) => {
    await queryInterface.sequelize.query(`
      CREATE TABLE audit_logs (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,

        module VARCHAR(64) NOT NULL,
        actor_type VARCHAR(32) NOT NULL,
        actor_id VARCHAR(191) NULL,
        actor_name VARCHAR(191) NULL,

        principal_user_id BIGINT UNSIGNED NULL,

        source VARCHAR(32) NOT NULL,
        action VARCHAR(100) NOT NULL,
        outcome VARCHAR(24) NOT NULL DEFAULT 'SUCCESS',

        resource_type VARCHAR(100) NULL,
        resource_id VARCHAR(191) NULL,

        agent_id VARCHAR(191) NULL,
        agent_name VARCHAR(191) NULL,
        agent_provider VARCHAR(100) NULL,
        agent_model VARCHAR(191) NULL,
        agent_run_id VARCHAR(191) NULL,
        agent_parent_run_id VARCHAR(191) NULL,

        mcp_client_name VARCHAR(191) NULL,
        mcp_client_version VARCHAR(100) NULL,
        mcp_session_id VARCHAR(191) NULL,
        mcp_tool_name VARCHAR(191) NULL,
        mcp_tool_call_id VARCHAR(191) NULL,

        request_id VARCHAR(128) NULL,
        trace_id VARCHAR(128) NULL,

        ip_address VARCHAR(64) NULL,
        user_agent VARCHAR(512) NULL,

        before_data JSON NULL,
        after_data JSON NULL,
        context JSON NULL,

        error_code VARCHAR(100) NULL,

        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

        PRIMARY KEY (id),

        KEY idx_audit_module_created (module, created_at),
        KEY idx_audit_module_action_created (module, action, created_at),
        KEY idx_audit_module_resource_created (module, resource_type, resource_id, created_at),
        KEY idx_audit_resource_created (resource_type, resource_id, created_at),
        KEY idx_audit_actor_created (actor_type, actor_id, created_at),
        KEY idx_audit_action_created (action, created_at),
        KEY idx_audit_source_created (source, created_at),
        KEY idx_audit_outcome_created (outcome, created_at),
        KEY idx_audit_request_id (request_id),
        KEY idx_audit_agent_run (agent_id, agent_run_id),
        KEY idx_audit_mcp_tool_created (mcp_client_name, mcp_tool_name, created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
  },

  down: async ({ context: queryInterface }) => {
    await queryInterface.sequelize.query('DROP TABLE IF EXISTS audit_logs;');
  },
};
