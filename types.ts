
export interface ForeignKey {
  referencesTable: string;
  referencesColumn: string;
}

export interface Column {
  name: string;
  dataType: string;
  isPrimaryKey?: boolean;
  foreignKey?: ForeignKey;
}

export interface Table {
  name: string;
  columns: Column[];
  data: Record<string, any>[];
}

export interface Schema {
  tables: Table[];
}

export enum ActiveTab {
  Diagram = 'diagram',
  SQL = 'sql',
}
