import type { Table } from 'dexie';

// This file defines both the data structure interfaces and the database schema.

// Declare Dexie as a global since it's loaded from CDN
declare const Dexie: any;

// =================================
// DATA INTERFACES
// =================================

export interface Department {
  id?: number; // Primary Key
  name: string;
}

export interface TimeEntry {
  id: number; // Unique identifier for the entry (e.g., timestamp)
  clockIn: string; // ISO format string: YYYY-MM-DDTHH:mm
  clockOut: string; // ISO format string: YYYY-MM-DDTHH:mm
  overtimeType: '0' | '50' | '100';
}

export interface Guard {
  id?: number; // Primary Key
  name: string;
  cnpj: string;
  baseSalary: number;
  workplace: string;
  departmentId: number; // Foreign Key to Department
  timeEntries: TimeEntry[];
}

export interface OvertimeRates {
  rate50: number;
  rate100: number;
}

// Interface for the settings table, which will hold a single settings object
export interface Settings extends OvertimeRates {
    id: number; // Primary key, will always be 1
}


// =================================
// DATABASE DEFINITION (DEXIE)
// =================================

export class AppDB extends Dexie {
  guards!: Table<Guard, number>;
  departments!: Table<Department, number>;
  settings!: Table<Settings, number>;

  constructor() {
    super('vigilantesDB'); // Database name
    this.version(1).stores({
      guards: '++id, name, departmentId', // ++id is auto-incrementing, fields are indexed
      departments: '++id, name',
      settings: 'id', // Standard primary key
    });
  }
}

// Export a single instance of the database
export const db = new AppDB();