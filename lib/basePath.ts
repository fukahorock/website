export const BASE_PATH =
  process.env.DEPLOY_TARGET === "production" ? "" : "/website";

export function withBasePath(path: string): string {
  return `${BASE_PATH}${path}`;
}
