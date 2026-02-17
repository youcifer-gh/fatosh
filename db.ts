import Dexie, { type Table } from 'dexie';
import { Patient, Appointment, TestResult, SiteContent } from './types';

export class SchemaProDatabase extends Dexie {
    patients!: Table<Patient>;
    appointments!: Table<Appointment>;
    testResults!: Table<TestResult>;
    siteContent!: Table<{ id: string; content: SiteContent }>;

    constructor() {
        super('SchemaProDB');
        this.version(1).stores({
            patients: 'id, name, phone',
            appointments: 'id, patientId, date, status',
            testResults: 'id, patientId, testType, date',
            siteContent: 'id'
        });
    }
}

export const db = new SchemaProDatabase();
