
'use client';

import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { DataGrid } from '@/components/DataGrid';
import { ValidationPanel } from '@/components/ValidationPanel';
import { RulesBuilder } from '@/components/RulesBuilder';
import { PrioritizationPanel } from '@/components/PrioritizationPanel';
import { ExportPanel } from '@/components/ExportPanel';
import { NaturalLanguageSearch } from '@/components/NaturalLanguageSearch';
import { AIAssistant } from '@/components/AIAssistant';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle} from 'lucide-react';

export interface DataEntity {
  id: string;
  [key: string]: any;
}

export interface ValidationError {
  id: string;
  entityType: 'clients' | 'workers' | 'tasks';
  entityId: string;
  field?: string;
  type: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface BusinessRule {
  id: string;
  type: string;
  name: string;
  description: string;
  config: any;
  active: boolean;
}

export default function Home() {
  const [clients, setClients] = useState<DataEntity[]>([]);
  const [workers, setWorkers] = useState<DataEntity[]>([]);
  const [tasks, setTasks] = useState<DataEntity[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [businessRules, setBusinessRules] = useState<BusinessRule[]>([]);
  const [priorities, setPriorities] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState('upload');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const hasData = clients.length > 0 || workers.length > 0 || tasks.length > 0;
  const errorCount = validationErrors.filter(e => e.severity === 'error').length;
  const warningCount = validationErrors.filter(e => e.severity === 'warning').length;

  const handleDataUpdate = (entityType: 'clients' | 'workers' | 'tasks', data: DataEntity[]) => {
    switch (entityType) {
      case 'clients':
        setClients(data);
        break;
      case 'workers':
        setWorkers(data);
        break;
      case 'tasks':
        setTasks(data);
        break;
    }
  };

  const handleSearch = async (query: string) => {
    setIsSearching(true);
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // AI-powered natural language search logic
    const allData = [...clients, ...workers, ...tasks];
    let results: any[] = [];
    
    const queryLower = query.toLowerCase();
    
    // Parse different types of natural language queries
    if (queryLower.includes('duration') && queryLower.includes('more than')) {
      const durationMatch = queryLower.match(/more than (\d+)/);
      if (durationMatch) {
        const threshold = parseInt(durationMatch[1]);
        results = tasks.filter(task => task.Duration && task.Duration > threshold)
          .map(task => ({ ...task, entityType: 'tasks', matchReason: `Duration: ${task.Duration} > ${threshold}` }));
      }
    }
    else if (queryLower.includes('available') && queryLower.includes('phase')) {
      const phaseMatches = queryLower.match(/phase (\d+)/g);
      if (phaseMatches) {
        const phases = phaseMatches.map(match => parseInt(match.replace('phase ', '')));
        results = workers.filter(worker => {
          if (worker.AvailableSlots) {
            const slots = Array.isArray(worker.AvailableSlots) ? worker.AvailableSlots : JSON.parse(worker.AvailableSlots || '[]');
            return phases.every(phase => slots.includes(phase));
          }
          return false;
        }).map(worker => ({ ...worker, entityType: 'workers', matchReason: `Available in phases: ${phases.join(', ')}` }));
      }
    }
    else if (queryLower.includes('priority') && (queryLower.includes('high') || queryLower.includes('level'))) {
      const levelMatch = queryLower.match(/level (\d+)/);
      const priorityLevel = levelMatch ? parseInt(levelMatch[1]) : (queryLower.includes('high') ? 4 : 3);
      
      results = clients.filter(client => client.PriorityLevel >= priorityLevel)
        .map(client => ({ ...client, entityType: 'clients', matchReason: `Priority Level: ${client.PriorityLevel}` }));
      
      if (queryLower.includes('requesting') || queryLower.includes('task')) {
        const taskMatch = queryLower.match(/task ([A-Z]\d+)/i);
        if (taskMatch) {
          const taskId = taskMatch[1].toUpperCase();
          results = results.filter(client => {
            const requestedTasks = client.RequestedTaskIDs || '';
            return requestedTasks.includes(taskId);
          }).map(client => ({ ...client, matchReason: `Priority: ${client.PriorityLevel}, Requests: ${taskId}` }));
        }
      }
    }
    else if (queryLower.includes('skill') || queryLower.includes('javascript') || queryLower.includes('python')) {
      let skillToFind = '';
      if (queryLower.includes('javascript')) skillToFind = 'JavaScript';
      else if (queryLower.includes('python')) skillToFind = 'Python';
      else {
        const skillMatch = queryLower.match(/requiring ([a-zA-Z]+)/);
        if (skillMatch) skillToFind = skillMatch[1];
      }
      
      if (skillToFind) {
        // Find tasks requiring this skill
        const tasksWithSkill = tasks.filter(task => {
          const skills = task.RequiredSkills || '';
          return skills.toLowerCase().includes(skillToFind.toLowerCase());
        }).map(task => ({ ...task, entityType: 'tasks', matchReason: `Requires skill: ${skillToFind}` }));
        
        // Find workers with this skill
        const workersWithSkill = workers.filter(worker => {
          const skills = worker.Skills || '';
          return skills.toLowerCase().includes(skillToFind.toLowerCase());
        }).map(worker => ({ ...worker, entityType: 'workers', matchReason: `Has skill: ${skillToFind}` }));
        
        results = [...tasksWithSkill, ...workersWithSkill];
      }
    }
    else if (queryLower.includes('engineering') || queryLower.includes('group')) {
      const groupMatch = queryLower.match(/([a-zA-Z]+) group/);
      const groupName = groupMatch ? groupMatch[1] : 'Engineering';
      
      results = workers.filter(worker => {
        const group = worker.WorkerGroup || '';
        return group.toLowerCase().includes(groupName.toLowerCase());
      });
      
      if (queryLower.includes('qualification') && queryLower.includes('above')) {
        const levelMatch = queryLower.match(/above (\d+)/);
        if (levelMatch) {
          const threshold = parseInt(levelMatch[1]);
          results = results.filter(worker => worker.QualificationLevel > threshold);
        }
      }
      
      results = results.map(worker => ({ 
        ...worker, 
        entityType: 'workers', 
        matchReason: `Group: ${worker.WorkerGroup}, Qualification: ${worker.QualificationLevel}` 
      }));
    }
    else if (queryLower.includes('clients') && queryLower.includes('priority')) {
      const levelMatch = queryLower.match(/priority (\d+)/);
      if (levelMatch) {
        const level = parseInt(levelMatch[1]);
        results = clients.filter(client => client.PriorityLevel === level)
          .map(client => ({ ...client, entityType: 'clients', matchReason: `Priority Level: ${level}` }));
      }
    }
    else {
      // Fallback: general text search
      results = allData.filter(item => {
        const searchText = JSON.stringify(item).toLowerCase();
        return searchText.includes(queryLower);
      }).map(item => {
        let entityType = 'unknown';
        if (item.ClientID) entityType = 'clients';
        else if (item.WorkerID) entityType = 'workers';
        else if (item.TaskID) entityType = 'tasks';
        
        return { ...item, entityType, matchReason: 'Text match' };
      });
    }
    
    setSearchResults(results);
    setIsSearching(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Data Management Platform
          </h1>          
        </div>

        {/* Status Bar */}
        {hasData && (
          <Card className="mb-6 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="flex items-center gap-2">
                  {clients.length} Clients
                </Badge>
                <Badge variant="outline" className="flex items-center gap-2">
                  {workers.length} Workers
                </Badge>
                <Badge variant="outline" className="flex items-center gap-2">
                  {tasks.length} Tasks
                </Badge>
              </div>
              <div className="flex items-center gap-4">
                {errorCount > 0 && (
                  <Badge variant="destructive" className="flex items-center gap-2">
                    {errorCount} Errors
                  </Badge>
                )}
                {warningCount > 0 && (
                  <Badge variant="secondary" className="flex items-center gap-2">
                    {warningCount} Warnings
                  </Badge>
                )}
                {errorCount === 0 && warningCount === 0 && hasData && (
                  <Badge variant="default" className="flex items-center gap-2 bg-green-600">
                    <CheckCircle className="h-4 w-4" />
                    All Valid
                  </Badge>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Main Interface */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="upload" className="flex items-center gap-2">
              Upload
            </TabsTrigger>
            <TabsTrigger value="data" disabled={!hasData} className="flex items-center gap-2">
              Data
            </TabsTrigger>
            <TabsTrigger value="validation" disabled={!hasData} className="flex items-center gap-2">
              Validation
            </TabsTrigger>
            <TabsTrigger value="rules" disabled={!hasData} className="flex items-center gap-2">
              Rules
            </TabsTrigger>
            <TabsTrigger value="priorities" disabled={!hasData} className="flex items-center gap-2">
              Priorities
            </TabsTrigger>
            <TabsTrigger value="export" disabled={!hasData || errorCount > 0} className="flex items-center gap-2">
              Export
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6">
            <FileUpload 
              onDataLoaded={handleDataUpdate}
              onValidationErrors={setValidationErrors}
            />
          </TabsContent>

          <TabsContent value="data" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3 space-y-6">
                <NaturalLanguageSearch 
                  onSearch={handleSearch}
                  isSearching={isSearching}
                  results={searchResults}
                />
                <DataGrid
                  clients={clients}
                  workers={workers}
                  tasks={tasks}
                  validationErrors={validationErrors}
                  onDataUpdate={handleDataUpdate}
                  onValidationUpdate={setValidationErrors}
                />
              </div>
              <div className="lg:col-span-1">
                <AIAssistant 
                  data={{ clients, workers, tasks }}
                  validationErrors={validationErrors}
                  onSuggestionApply={(suggestion) => {
                    console.log('Applying suggestion:', suggestion);
                  }}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="validation" className="space-y-6">
            <ValidationPanel
              errors={validationErrors}
              clients={clients}
              workers={workers}
              tasks={tasks}
              onErrorFix={(errorId) => {
                setValidationErrors(prev => prev.filter(e => e.id !== errorId));
              }}
            />
          </TabsContent>

          <TabsContent value="rules" className="space-y-6">
            <RulesBuilder
              rules={businessRules}
              clients={clients}
              workers={workers}
              tasks={tasks}
              onRulesUpdate={setBusinessRules}
            />
          </TabsContent>

          <TabsContent value="priorities" className="space-y-6">
            <PrioritizationPanel
              priorities={priorities}
              onPrioritiesUpdate={setPriorities}
            />
          </TabsContent>

          <TabsContent value="export" className="space-y-6">
            <ExportPanel
              clients={clients}
              workers={workers}
              tasks={tasks}
              rules={businessRules}
              priorities={priorities}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}