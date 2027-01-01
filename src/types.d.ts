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
  configuration_url?: string | null;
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
  forecast_type?: string;
  hide_name?: boolean;
  hide_current_temperature?: boolean;
  hide_condition?: boolean;
  hide_short_forecast?: boolean;
  hide_alert?: boolean;
  hide_temperature?: boolean;
  hide_icons?: boolean;
  hide_wind?: boolean;
  hide_wind_description?: boolean;
  hide_sun?: boolean;
  hide_day_names?: boolean;
  hide_times?: boolean;
  hide_row_names?: boolean;
  hide_land?: boolean;
  hide_background?: boolean;
  hide_source?: boolean;
  hide_animation?: boolean;
  min_height?: number;
  fade_start?: number;
  fade_end?: number;
  sun_size?: number;
  moon_size?: number;
  cloud_motion?: string;
  hide_phenomena?: boolean;
  hide_precipitation?: boolean;
  items?: string[];
  hide_levels?: boolean;
  hide_types?: boolean;
  only_active?: boolean;
  hide_dress?: boolean;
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
