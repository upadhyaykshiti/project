'use client';

import { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DataEntity, ValidationError } from '@/app/page';
import { Users, Briefcase, ClipboardList, Search, Edit2, Save, X } from 'lucide-react';

interface DataGridProps {
  clients: DataEntity[];
  workers: DataEntity[];
  tasks: DataEntity[];
  validationErrors: ValidationError[];
  onDataUpdate: (entityType: 'clients' | 'workers' | 'tasks', data: DataEntity[]) => void;
  onValidationUpdate: (errors: ValidationError[]) => void;
}

interface EditingCell {
  entityType: 'clients' | 'workers' | 'tasks';
  entityId: string;
  field: string;
}

export function DataGrid({ 
  clients, 
  workers, 
  tasks, 
  validationErrors, 
  onDataUpdate,
  onValidationUpdate 
}: DataGridProps) {
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [editValue, setEditValue] = useState('');
  const [filter, setFilter] = useState('');

  const hasErrors = (entityType: string, entityId: string, field?: string) => {
    return validationErrors.some(error => 
      error.entityType === entityType && 
      error.entityId === entityId && 
      (!field || error.field === field)
    );
  };

  const getErrorsForCell = (entityType: string, entityId: string, field?: string) => {
    return validationErrors.filter(error => 
      error.entityType === entityType && 
      error.entityId === entityId && 
      (!field || error.field === field)
    );
  };

  const startEditing = (entityType: 'clients' | 'workers' | 'tasks', entityId: string, field: string, currentValue: any) => {
    setEditingCell({ entityType, entityId, field });
    setEditValue(typeof currentValue === 'object' ? JSON.stringify(currentValue) : String(currentValue || ''));
  };

  const saveEdit = () => {
    if (!editingCell) return;

    const { entityType, entityId, field } = editingCell;
    
    let data: DataEntity[];
    switch (entityType) {
      case 'clients':
        data = [...clients];
        break;
      case 'workers':
        data = [...workers];
        break;
      case 'tasks':
        data = [...tasks];
        break;
    }

    const entityIndex = data.findIndex(item => item.id === entityId);
    if (entityIndex >= 0) {
      // Try to parse as JSON if it looks like an object/array
      let parsedValue = editValue;
      if (editValue.startsWith('{') || editValue.startsWith('[')) {
        try {
          parsedValue = JSON.parse(editValue);
        } catch {
          // Keep as string if JSON parsing fails
        }
      }
      
      data[entityIndex][field] = parsedValue;
      onDataUpdate(entityType, data);
      
      // Clear related validation errors
      const newErrors = validationErrors.filter(error => 
        !(error.entityType === entityType && error.entityId === entityId && error.field === field)
      );
      onValidationUpdate(newErrors);
    }

    setEditingCell(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingCell(null);
    setEditValue('');
  };

  const filterData = (data: DataEntity[]) => {
    if (!filter) return data;
    return data.filter(item => 
      Object.values(item).some(value => 
        String(value).toLowerCase().includes(filter.toLowerCase())
      )
    );
  };

  const renderTable = (
    data: DataEntity[], 
    entityType: 'clients' | 'workers' | 'tasks',
    columns: string[]
  ) => {
    const filteredData = filterData(data);

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder={`Search ${entityType}...`}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-10"
            />
          </div>
          <Badge variant="outline">
            {filteredData.length} of {data.length} {entityType}
          </Badge>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map(column => (
                  <TableHead key={column} className="font-semibold">
                    {column.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </TableHead>
                ))}
                <TableHead className="w-16">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((item) => (
                <TableRow key={item.id} className={hasErrors(entityType, item.id) ? 'bg-red-50' : ''}>
                  {columns.map(column => {
                    const cellValue = item[column];
                    const isEditing = editingCell?.entityType === entityType && 
                                    editingCell?.entityId === item.id && 
                                    editingCell?.field === column;
                    const cellErrors = getErrorsForCell(entityType, item.id, column);
                    
                    return (
                      <TableCell 
                        key={column} 
                        className={`relative ${cellErrors.length > 0 ? 'bg-red-100 border-red-300' : ''}`}
                      >
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="h-8"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveEdit();
                                if (e.key === 'Escape') cancelEdit();
                              }}
                            />
                            <Button size="sm" variant="outline" onClick={saveEdit}>
                              <Save className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={cancelEdit}>
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ) : (
                          <div 
                            className="cursor-pointer hover:bg-gray-100 p-1 rounded min-h-8 flex items-center"
                            onClick={() => startEditing(entityType, item.id, column, cellValue)}
                          >
                            <span className="flex-1">
                              {typeof cellValue === 'object' 
                                ? JSON.stringify(cellValue, null, 2) 
                                : String(cellValue || '')}
                            </span>
                            <Edit2 className="h-3 w-3 opacity-0 group-hover:opacity-100 ml-2" />
                          </div>
                        )}
                        
                        {cellErrors.length > 0 && (
                          <div className="absolute top-0 right-0 transform translate-x-1 -translate-y-1">
                            <div className="w-3 h-3 bg-red-500 rounded-full" />
                          </div>
                        )}
                      </TableCell>
                    );
                  })}
                  <TableCell>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        // Add quick edit functionality
                      }}
                    >
                      <Edit2 className="h-3 w-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Data Management
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="clients" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="clients" className="flex items-center gap-2">
              Clients ({clients.length})
            </TabsTrigger>
            <TabsTrigger value="workers" className="flex items-center gap-2">
              Workers ({workers.length})
            </TabsTrigger>
            <TabsTrigger value="tasks" className="flex items-center gap-2">
              Tasks ({tasks.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="clients" className="mt-6">
            {renderTable(clients, 'clients', ['ClientID', 'ClientName', 'PriorityLevel', 'RequestedTaskIDs', 'GroupTag', 'AttributesJSON'])}
          </TabsContent>

          <TabsContent value="workers" className="mt-6">
            {renderTable(workers, 'workers', ['WorkerID', 'WorkerName', 'Skills', 'AvailableSlots', 'MaxLoadPerPhase', 'WorkerGroup', 'QualificationLevel'])}
          </TabsContent>

          <TabsContent value="tasks" className="mt-6">
            {renderTable(tasks, 'tasks', ['TaskID', 'TaskName', 'Category', 'Duration', 'RequiredSkills', 'PreferredPhases', 'MaxConcurrent'])}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}