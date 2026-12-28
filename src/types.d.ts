/** The parts of Home Assistant that the cards use. */

export interface Entity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
}

export interface EntityEntry {
  entity_id: string;
  device_id?: string;
  platform?: string;
  translation_key?: string;
}

export interface Device {
  name?: string | null;
  name_by_user?: string | null;
  config_entries?: string[];
  primary_config_entry?: string | null;
}

export interface Hass {
  states: Record<string, Entity>;
  entities?: Record<string, EntityEntry>;
  devices?: Record<string, Device>;
  language?: string;
  locale?: { language: string; time_zone?: string; time_format?: string };
  config?: { time_zone?: string };
  connection: {
    subscribeMessage<T>(callback: (message: T) => void, message: object): Promise<() => unknown>;
  };
  localize?(key: string): string;
  formatEntityState?(entity: Entity): string;
}

export interface Hour {
  datetime: string;
  condition?: string | null;
  temperature?: number | null;
  precipitation?: number | null;
  precipitation_probability?: number | null;
  wind_speed?: number | null;
  wind_bearing?: number | null;
  wind_description?: string | null;
}

export interface Day {
  datetime: string;
  condition?: string | null;
  temperature?: number | null;
  templow?: number | null;
  precipitation?: number | null;
}

export interface CardConfig {
  type?: string;
  entity?: string;
  entities?: string[];
  title?: string;
  hide_title?: boolean;
  hours?: number;
  days?: number;
  hide_phenomena?: boolean;
  hide_precipitation?: boolean;
  items?: string[];
  hide_levels?: boolean;
  hide_types?: boolean;
  only_active?: boolean;
  station?: string;
  hide_stations?: boolean;
}

export interface GridOptions {
  columns: number | "full";
  rows?: number;
  min_rows?: number;
  min_columns?: number;
}

export type Suggest = (hass: Hass, entry: EntityEntry, entity: string) => CardConfig | null;

declare global {
  var customCards: object[] | undefined;
}
