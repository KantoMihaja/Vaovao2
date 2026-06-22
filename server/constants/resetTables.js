/**
 * Tables système Snipe-IT — NE JAMAIS vider entièrement.
 * users et users_groups sont nettoyés partiellement (superadmin conservé).
 */
export const PROTECTED_TABLES = [
  'settings',
  'permission_groups',
  'oauth_access_tokens',
  'oauth_auth_codes',
  'oauth_clients',
  'oauth_refresh_tokens',
  'oauth_personal_access_clients',
  'migrations',
  'password_resets',
  'telescope_entries',
  'telescope_entries_tags',
  'telescope_monitoring',
  'throttle',
]

/**
 * Tables métier / données importées — vidées entièrement lors du reset.
 * Ordre : enfants (logs, pivots, sièges) → parents (assets, modèles, référentiels).
 */
export const SAFE_TABLES = [
  'checkout_acceptances',
  'checkout_requests',
  'requested_assets',
  'asset_logs',
  'action_logs',
  'asset_uploads',
  'asset_maintenances',
  'accessories_users',
  'consumables_users',
  'components_assets',
  'license_seats',
  'kits_models',
  'kits_licenses',
  'kits_accessories',
  'kits_consumables',
  'models_custom_fields',
  'custom_field_custom_fieldset',
  'assets',
  'components',
  'accessories',
  'consumables',
  'licenses',
  'kits',
  'imports',
  'requests',
  'custom_fields',
  'custom_fieldsets',
  'models',
  'categories',
  'manufacturers',
  'locations',
  'departments',
  'suppliers',
  'status_labels',
  'depreciations',
  'companies',
  'report_templates',
  'login_attempts',
  'saml_nonces',
  'maintenance_types',
]

/**
 * Vérifie que le plan de reset ne touche aucune table protégée
 * et ne contient que des tables explicitement autorisées.
 */
export function validateResetPlan(tables) {
  for (const table of tables) {
    if (PROTECTED_TABLES.includes(table)) {
      throw new Error(
        `Sécurité : la table système "${table}" est protégée et ne peut pas être réinitialisée.`,
      )
    }

    if (!SAFE_TABLES.includes(table)) {
      throw new Error(
        `Sécurité : la table "${table}" n'est pas dans la liste blanche du reset métier.`,
      )
    }
  }
}
