export const API_VERSION = "v1"

export const ROUTES = {
  HEALTH: `${API_VERSION}/health`,
  AUTH: `${API_VERSION}/auth`,
  USERS: `${API_VERSION}/users`,
  BARBERS: `${API_VERSION}/barbers`,
  SERVICES: `${API_VERSION}/services`,
  APPOINTMENTS: `${API_VERSION}/appointments`,
} as const
