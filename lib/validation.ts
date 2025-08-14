import { DataEntity, ValidationError } from '@/app/page';

export function validateData(
  clients: DataEntity[],
  workers: DataEntity[],
  tasks: DataEntity[]
): ValidationError[] {
  const errors: ValidationError[] = [];

  // 1. Missing required columns
  validateRequiredColumns(clients, 'clients', ['ClientID', 'ClientName', 'PriorityLevel'], errors);
  validateRequiredColumns(workers, 'workers', ['WorkerID', 'WorkerName', 'Skills', 'AvailableSlots'], errors);
  validateRequiredColumns(tasks, 'tasks', ['TaskID', 'TaskName', 'Duration', 'RequiredSkills'], errors);

  // 2. Duplicate IDs
  validateDuplicateIds(clients, 'clients', 'ClientID', errors);
  validateDuplicateIds(workers, 'workers', 'WorkerID', errors);
  validateDuplicateIds(tasks, 'tasks', 'TaskID', errors);

  // 3. Out-of-range values
  validatePriorityLevels(clients, errors);
  validateDurations(tasks, errors);

  // 4. Malformed lists
  validateAvailableSlots(workers, errors);
  validateSkillLists(workers, 'workers', 'Skills', errors);
  validateSkillLists(tasks, 'tasks', 'RequiredSkills', errors);

  // 5. Broken JSON in AttributesJSON
  validateJSON(clients, 'AttributesJSON', errors);

  // 6. Unknown references
  validateTaskReferences(clients, tasks, errors);

  // 7. Skill coverage matrix
  validateSkillCoverage(tasks, workers, errors);

  // 8. Worker load validation
  validateWorkerLoad(workers, errors);

  return errors;
}

function validateRequiredColumns(
  data: DataEntity[],
  entityType: 'clients' | 'workers' | 'tasks',
  requiredColumns: string[],
  errors: ValidationError[]
) {
  if (data.length === 0) return;

  const sampleRecord = data[0];
  for (const column of requiredColumns) {
    if (!(column in sampleRecord)) {
      errors.push({
        id: `missing_column_${entityType}_${column}`,
        entityType,
        entityId: 'SCHEMA',
        field: column,
        type: 'missing_required_column',
        message: `Required column '${column}' is missing from ${entityType} data`,
        severity: 'error'
      });
    }
  }
}

function validateDuplicateIds(
  data: DataEntity[],
  entityType: 'clients' | 'workers' | 'tasks',
  idField: string,
  errors: ValidationError[]
) {
  const idCounts: Record<string, number> = {};
  
  for (const record of data) {
    const id = record[idField];
    if (id) {
      idCounts[id] = (idCounts[id] || 0) + 1;
    }
  }

  for (const [id, count] of Object.entries(idCounts)) {
    if (count > 1) {
      errors.push({
        id: `duplicate_id_${entityType}_${id}`,
        entityType,
        entityId: id,
        field: idField,
        type: 'duplicate_id',
        message: `Duplicate ${idField}: '${id}' appears ${count} times`,
        severity: 'error'
      });
    }
  }
}

function validatePriorityLevels(clients: DataEntity[], errors: ValidationError[]) {
  for (const client of clients) {
    const priority = client.PriorityLevel;
    if (priority && (priority < 1 || priority > 5)) {
      errors.push({
        id: `invalid_priority_${client.ClientID}`,
        entityType: 'clients',
        entityId: client.ClientID,
        field: 'PriorityLevel',
        type: 'out_of_range_value',
        message: `Priority level must be between 1-5, got: ${priority}`,
        severity: 'error'
      });
    }
  }
}

function validateDurations(tasks: DataEntity[], errors: ValidationError[]) {
  for (const task of tasks) {
    const duration = task.Duration;
    if (duration && duration < 1) {
      errors.push({
        id: `invalid_duration_${task.TaskID}`,
        entityType: 'tasks',
        entityId: task.TaskID,
        field: 'Duration',
        type: 'out_of_range_value',
        message: `Duration must be >= 1, got: ${duration}`,
        severity: 'error'
      });
    }
  }
}

function validateAvailableSlots(workers: DataEntity[], errors: ValidationError[]) {
  for (const worker of workers) {
    const slots = worker.AvailableSlots;
    if (slots) {
      try {
        const parsedSlots = typeof slots === 'string' ? JSON.parse(slots) : slots;
        if (!Array.isArray(parsedSlots)) {
          throw new Error('Not an array');
        }
        
        for (const slot of parsedSlots) {
          if (!Number.isInteger(slot) || slot < 1) {
            errors.push({
              id: `invalid_slot_${worker.WorkerID}_${slot}`,
              entityType: 'workers',
              entityId: worker.WorkerID,
              field: 'AvailableSlots',
              type: 'malformed_list',
              message: `Invalid slot value: ${slot}. Must be positive integer`,
              severity: 'error'
            });
          }
        }
      } catch {
        errors.push({
          id: `malformed_slots_${worker.WorkerID}`,
          entityType: 'workers',
          entityId: worker.WorkerID,
          field: 'AvailableSlots',
          type: 'malformed_list',
          message: `AvailableSlots must be a valid array of integers`,
          severity: 'error'
        });
      }
    }
  }
}

function validateSkillLists(
  data: DataEntity[],
  entityType: 'workers' | 'tasks',
  skillField: string,
  errors: ValidationError[]
) {
  for (const record of data) {
    const skills = record[skillField];
    if (skills && typeof skills === 'string') {
      // Check if it's a comma-separated list
      if (skills.includes(',')) {
        const skillList = skills.split(',').map(s => s.trim());
        for (const skill of skillList) {
          if (!skill) {
            errors.push({
              id: `empty_skill_${record[entityType === 'workers' ? 'WorkerID' : 'TaskID']}`,
              entityType,
              entityId: record[entityType === 'workers' ? 'WorkerID' : 'TaskID'],
              field: skillField,
              type: 'malformed_list',
              message: `Empty skill found in ${skillField}`,
              severity: 'warning'
            });
          }
        }
      }
    }
  }
}

function validateJSON(data: DataEntity[], jsonField: string, errors: ValidationError[]) {
  for (const record of data) {
    const jsonValue = record[jsonField];
    if (jsonValue && typeof jsonValue === 'string') {
      try {
        JSON.parse(jsonValue);
      } catch {
        errors.push({
          id: `broken_json_${record.ClientID}_${jsonField}`,
          entityType: 'clients',
          entityId: record.ClientID,
          field: jsonField,
          type: 'broken_json',
          message: `Invalid JSON in ${jsonField}`,
          severity: 'error'
        });
      }
    }
  }
}

function validateTaskReferences(clients: DataEntity[], tasks: DataEntity[], errors: ValidationError[]) {
  const taskIds = new Set(tasks.map(task => task.TaskID));
  
  for (const client of clients) {
    const requestedTasks = client.RequestedTaskIDs;
    if (requestedTasks) {
      const taskList = typeof requestedTasks === 'string' 
        ? requestedTasks.split(',').map(t => t.trim())
        : Array.isArray(requestedTasks) ? requestedTasks : [requestedTasks];
      
      for (const taskId of taskList) {
        if (!taskIds.has(taskId)) {
          errors.push({
            id: `unknown_task_ref_${client.ClientID}_${taskId}`,
            entityType: 'clients',
            entityId: client.ClientID,
            field: 'RequestedTaskIDs',
            type: 'unknown_reference',
            message: `Referenced task '${taskId}' does not exist`,
            severity: 'error'
          });
        }
      }
    }
  }
}

function validateSkillCoverage(tasks: DataEntity[], workers: DataEntity[], errors: ValidationError[]) {
  const workerSkills = new Set<string>();
  
  for (const worker of workers) {
    const skills = worker.Skills;
    if (skills) {
      const skillList = typeof skills === 'string' 
        ? skills.split(',').map(s => s.trim())
        : Array.isArray(skills) ? skills : [skills];
      
      for (const skill of skillList) {
        workerSkills.add(skill);
      }
    }
  }

  for (const task of tasks) {
    const requiredSkills = task.RequiredSkills;
    if (requiredSkills) {
      const skillList = typeof requiredSkills === 'string' 
        ? requiredSkills.split(',').map(s => s.trim())
        : Array.isArray(requiredSkills) ? requiredSkills : [requiredSkills];
      
      for (const skill of skillList) {
        if (!workerSkills.has(skill)) {
          errors.push({
            id: `missing_skill_coverage_${task.TaskID}_${skill}`,
            entityType: 'tasks',
            entityId: task.TaskID,
            field: 'RequiredSkills',
            type: 'skill_coverage_missing',
            message: `No worker has required skill: '${skill}'`,
            severity: 'warning'
          });
        }
      }
    }
  }
}

function validateWorkerLoad(workers: DataEntity[], errors: ValidationError[]) {
  for (const worker of workers) {
    const availableSlots = worker.AvailableSlots;
    const maxLoad = worker.MaxLoadPerPhase;
    
    if (availableSlots && maxLoad) {
      try {
        const slots = typeof availableSlots === 'string' ? JSON.parse(availableSlots) : availableSlots;
        if (Array.isArray(slots) && slots.length < maxLoad) {
          errors.push({
            id: `overloaded_worker_${worker.WorkerID}`,
            entityType: 'workers',
            entityId: worker.WorkerID,
            type: 'overloaded_worker',
            message: `Worker has ${slots.length} available slots but MaxLoadPerPhase is ${maxLoad}`,
            severity: 'warning'
          });
        }
      } catch {
        // Already handled in other validations
      }
    }
  }
}