import type { ROUTES } from "../constants/routes";

export type RouteName = (typeof ROUTES)[keyof typeof ROUTES];
