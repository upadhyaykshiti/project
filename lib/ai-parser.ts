import { DataEntity } from '@/app/page';

// Simulated AI-powered data parsing and column mapping
export async function parseWithAI(rawData: any[], entityType: 'clients' | 'workers' | 'tasks'): Promise<DataEntity[]> {
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 500));

  return rawData.map((row, index) => {
    const cleanedRow: DataEntity = {
      id: generateId(row, entityType, index)
    };

    // AI-powered column mapping and data cleaning
    switch (entityType) {
      case 'clients':
        cleanedRow.ClientID = findFieldValue(row, ['ClientID', 'Client_ID', 'client_id', 'ID', 'id']) || `C${String(index + 1).padStart(3, '0')}`;
        cleanedRow.ClientName = findFieldValue(row, ['ClientName', 'Client_Name', 'Name', 'client_name', 'name']);
        cleanedRow.PriorityLevel = normalizeNumber(findFieldValue(row, ['PriorityLevel', 'Priority_Level', 'Priority', 'priority']));
        cleanedRow.RequestedTaskIDs = normalizeList(findFieldValue(row, ['RequestedTaskIDs', 'Requested_Task_IDs', 'Tasks', 'tasks']));
        cleanedRow.GroupTag = findFieldValue(row, ['GroupTag', 'Group_Tag', 'Group', 'group']);
        cleanedRow.AttributesJSON = normalizeJSON(findFieldValue(row, ['AttributesJSON', 'Attributes_JSON', 'Attributes', 'attributes']));
        break;

      case 'workers':
        cleanedRow.WorkerID = findFieldValue(row, ['WorkerID', 'Worker_ID', 'worker_id', 'ID', 'id']) || `W${String(index + 1).padStart(3, '0')}`;
        cleanedRow.WorkerName = findFieldValue(row, ['WorkerName', 'Worker_Name', 'Name', 'worker_name', 'name']);
        cleanedRow.Skills = normalizeList(findFieldValue(row, ['Skills', 'skills', 'Skill', 'skill']));
        cleanedRow.AvailableSlots = normalizeArray(findFieldValue(row, ['AvailableSlots', 'Available_Slots', 'Slots', 'slots']));
        cleanedRow.MaxLoadPerPhase = normalizeNumber(findFieldValue(row, ['MaxLoadPerPhase', 'Max_Load_Per_Phase', 'MaxLoad', 'max_load']));
        cleanedRow.WorkerGroup = findFieldValue(row, ['WorkerGroup', 'Worker_Group', 'Group', 'group']);
        cleanedRow.QualificationLevel = normalizeNumber(findFieldValue(row, ['QualificationLevel', 'Qualification_Level', 'Qualification', 'qualification']));
        break;

      case 'tasks':
        cleanedRow.TaskID = findFieldValue(row, ['TaskID', 'Task_ID', 'task_id', 'ID', 'id']) || `T${String(index + 1).padStart(3, '0')}`;
        cleanedRow.TaskName = findFieldValue(row, ['TaskName', 'Task_Name', 'Name', 'task_name', 'name']);
        cleanedRow.Category = findFieldValue(row, ['Category', 'category', 'Type', 'type']);
        cleanedRow.Duration = normalizeNumber(findFieldValue(row, ['Duration', 'duration']));
        cleanedRow.RequiredSkills = normalizeList(findFieldValue(row, ['RequiredSkills', 'Required_Skills', 'Skills', 'skills']));
        cleanedRow.PreferredPhases = normalizePhases(findFieldValue(row, ['PreferredPhases', 'Preferred_Phases', 'Phases', 'phases']));
        cleanedRow.MaxConcurrent = normalizeNumber(findFieldValue(row, ['MaxConcurrent', 'Max_Concurrent', 'Concurrent', 'concurrent']));
        break;
    }

    return cleanedRow;
  });
}

function generateId(row: any, entityType: 'clients' | 'workers' | 'tasks', index: number): string {
  const prefix = entityType === 'clients' ? 'C' : entityType === 'workers' ? 'W' : 'T';
  const idField = entityType === 'clients' ? 'ClientID' : entityType === 'workers' ? 'WorkerID' : 'TaskID';
  
  return findFieldValue(row, [idField, 'ID', 'id']) || `${prefix}${String(index + 1).padStart(3, '0')}`;
}

function findFieldValue(row: any, possibleFields: string[]): any {
  for (const field of possibleFields) {
    if (row[field] !== undefined && row[field] !== null && row[field] !== '') {
      return row[field];
    }
  }
  return null;
}

function normalizeNumber(value: any): number | null {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return isNaN(num) ? null : num;
}

function normalizeList(value: any): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.join(', ');
  return String(value);
}

function normalizeArray(value: any): number[] {
  if (!value) return [];
  
  if (typeof value === 'string') {
    try {
      // Try to parse as JSON first
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map(v => Number(v)).filter(v => !isNaN(v));
      }
    } catch {
      // If JSON parsing fails, try comma-separated values
      return value.split(',').map(v => Number(v.trim())).filter(v => !isNaN(v));
    }
  }
  
  if (Array.isArray(value)) {
    return value.map(v => Number(v)).filter(v => !isNaN(v));
  }
  
  return [];
}

function normalizePhases(value: any): string {
  if (!value) return '';
  
  if (typeof value === 'string') {
    // Handle range format like "1-3" or "2-5"
    if (value.match(/^\d+-\d+$/)) {
      return value;
    }
    return value;
  }
  
  if (Array.isArray(value)) {
    return value.join(',');
  }
  
  return String(value);
}

function normalizeJSON(value: any): string {
  if (!value) return '{}';
  
  if (typeof value === 'string') {
    try {
      // Validate that it's proper JSON
      JSON.parse(value);
      return value;
    } catch {
      // If it's not valid JSON, wrap it as a simple object
      return JSON.stringify({ value: value });
    }
  }
  
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  
  return JSON.stringify({ value: String(value) });
}