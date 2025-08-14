'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DataEntity, BusinessRule } from '@/app/page';
import { Download, FileText, Settings, CheckCircle, Package } from 'lucide-react';

interface ExportPanelProps {
  clients: DataEntity[];
  workers: DataEntity[];
  tasks: DataEntity[];
  rules: BusinessRule[];
  priorities: Record<string, number>;
}

export function ExportPanel({ clients, workers, tasks, rules, priorities }: ExportPanelProps) {
  const [exportOptions, setExportOptions] = useState({
    clients: true,
    workers: true,
    tasks: true,
    rules: true,
    priorities: true,
    cleanedData: true,
    originalData: false
  });
  const [isExporting, setIsExporting] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);

  const downloadCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          if (typeof value === 'object') {
            return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
          }
          return `"${String(value || '').replace(/"/g, '""')}"`;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadJSON = (data: any, filename: string) => {
    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportData = async () => {
    setIsExporting(true);

    // Simulate export processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      // Export data files
      if (exportOptions.clients && clients.length > 0) {
        downloadCSV(clients, 'clients_cleaned.csv');
      }
      if (exportOptions.workers && workers.length > 0) {
        downloadCSV(workers, 'workers_cleaned.csv');
      }
      if (exportOptions.tasks && tasks.length > 0) {
        downloadCSV(tasks, 'tasks_cleaned.csv');
      }

      // Export configuration files
      if (exportOptions.rules && rules.length > 0) {
        const rulesConfig = {
          rules: rules.filter(rule => rule.active).map(rule => ({
            type: rule.type,
            name: rule.name,
            config: rule.config
          })),
          metadata: {
            generatedAt: new Date().toISOString(),
            totalRules: rules.filter(rule => rule.active).length
          }
        };
        downloadJSON(rulesConfig, 'rules_config.json');
      }

      if (exportOptions.priorities && Object.keys(priorities).length > 0) {
        const prioritiesConfig = {
          priorities,
          metadata: {
            generatedAt: new Date().toISOString(),
            totalCriteria: Object.keys(priorities).length
          }
        };
        downloadJSON(prioritiesConfig, 'priorities_config.json');
      }

      setExportComplete(true);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const updateExportOption = (option: keyof typeof exportOptions, checked: boolean) => {
    setExportOptions(prev => ({ ...prev, [option]: checked }));
  };

  const totalRecords = clients.length + workers.length + tasks.length;
  const activeRules = rules.filter(rule => rule.active).length;

  return (
    <div className="space-y-6">
      {/* Export Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Export Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-2xl font-bold text-blue-700">{totalRecords}</div>
              <div className="text-sm text-blue-600">Total Records</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
              <div className="text-2xl font-bold text-purple-700">{activeRules}</div>
              <div className="text-sm text-purple-600">Active Rules</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
              <div className="text-2xl font-bold text-orange-700">{Object.keys(priorities).length}</div>
              <div className="text-sm text-orange-600">Priority Criteria</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-2xl font-bold text-green-700">✓</div>
              <div className="text-sm text-green-600">Ready to Export</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Export Options
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Data Files</h4>
              {[
                { key: 'clients', label: 'Clients Data', count: clients.length },
                { key: 'workers', label: 'Workers Data', count: workers.length },
                { key: 'tasks', label: 'Tasks Data', count: tasks.length }
              ].map(item => (
                <div key={item.key} className="flex items-center space-x-3">
                  <Checkbox
                    id={item.key}
                    checked={exportOptions[item.key as keyof typeof exportOptions]}
                    onCheckedChange={(checked) => updateExportOption(item.key as keyof typeof exportOptions, !!checked)}
                  />
                  <label
                    htmlFor={item.key}
                    className="flex items-center gap-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {item.label}
                    <Badge variant="outline">{item.count} records</Badge>
                  </label>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Configuration Files</h4>
              {[
                { key: 'rules', label: 'Business Rules', count: activeRules },
                { key: 'priorities', label: 'Priority Settings', count: Object.keys(priorities).length }
              ].map(item => (
                <div key={item.key} className="flex items-center space-x-3">
                  <Checkbox
                    id={item.key}
                    checked={exportOptions[item.key as keyof typeof exportOptions]}
                    onCheckedChange={(checked) => updateExportOption(item.key as keyof typeof exportOptions, !!checked)}
                  />
                  <label
                    htmlFor={item.key}
                    className="flex items-center gap-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {item.label}
                    <Badge variant="outline">{item.count} items</Badge>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Export Your Clean Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">
              Your data is ready for export. 
            </AlertDescription>
          </Alert>

          <div className="flex gap-4">
            <Button
              onClick={exportData}
              disabled={isExporting || exportComplete}
              className="flex items-center gap-2"
              size="lg"
            >
              {isExporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Exporting...
                </>
              ) : exportComplete ? (
                <>
                  Export Complete
                </>
              ) : (
                <>
                  Export All Selected
                </>
              )}
            </Button>

            {exportComplete && (
              <Button
                variant="outline"
                onClick={() => setExportComplete(false)}
              >
                Export Again
              </Button>
            )}
          </div>

          {exportComplete && (
            <Alert className="bg-blue-50 border-blue-200">
              <AlertDescription className="text-blue-800">
                Your files have been downloaded successfully! Check your Downloads folder for:
                <ul className="list-disc list-inside mt-2 space-y-1">
                  {exportOptions.clients && <li>clients_cleaned.csv</li>}
                  {exportOptions.workers && <li>workers_cleaned.csv</li>}
                  {exportOptions.tasks && <li>tasks_cleaned.csv</li>}
                  {exportOptions.rules && <li>rules_config.json</li>}
                  {exportOptions.priorities && <li>priorities_config.json</li>}
                </ul>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}