'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ValidationError, DataEntity } from '@/app/page';
import { AlertTriangle, AlertCircle, CheckCircle, RefreshCw, Zap } from 'lucide-react';

interface ValidationPanelProps {
  errors: ValidationError[];
  clients: DataEntity[];
  workers: DataEntity[];
  tasks: DataEntity[];
  onErrorFix: (errorId: string) => void;
}

export function ValidationPanel({ errors, clients, workers, tasks, onErrorFix }: ValidationPanelProps) {
  const [isRunningValidation, setIsRunningValidation] = useState(false);
  const [autoFixing, setAutoFixing] = useState<string | null>(null);

  const errorsByType = errors.reduce((acc, error) => {
    if (!acc[error.type]) acc[error.type] = [];
    acc[error.type].push(error);
    return acc;
  }, {} as Record<string, ValidationError[]>);

  const errorCount = errors.filter(e => e.severity === 'error').length;
  const warningCount = errors.filter(e => e.severity === 'warning').length;

  
  const autoFixError = async (errorId: string) => {
    setAutoFixing(errorId);
    // Simulate AI-powered error correction
    await new Promise(resolve => setTimeout(resolve, 1500));
    onErrorFix(errorId);
    setAutoFixing(null);
  };

  const getErrorIcon = (severity: 'error' | 'warning') => {
    return severity === 'error' ? (
      <AlertCircle className="h-4 w-4 text-red-500" />
    ) : (
      <AlertTriangle className="h-4 w-4 text-yellow-500" />
    );
  };

  const getErrorColor = (severity: 'error' | 'warning') => {
    return severity === 'error' ? 'bg-red-50 border-red-200' : 'bg-yellow-50 border-yellow-200';
  };

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Validation Summary
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
              <div className="text-2xl font-bold text-red-700">{errorCount}</div>
              <div className="text-sm text-red-600">Critical Errors</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="text-2xl font-bold text-yellow-700">{warningCount}</div>
              <div className="text-sm text-yellow-600">Warnings</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-2xl font-bold text-green-700">{clients.length + workers.length + tasks.length}</div>
              <div className="text-sm text-green-600">Total Records</div>
            </div>
          </div>

          {errors.length === 0 && (
            <Alert className="mt-4 bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                All data has passed validation! Your dataset is ready for processing.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Error Details */}
      {errors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Validation Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="all" className="w-full">
              <TabsList>
                <TabsTrigger value="all">All Issues ({errors.length})</TabsTrigger>
                <TabsTrigger value="errors">Errors ({errorCount})</TabsTrigger>
                <TabsTrigger value="warnings">Warnings ({warningCount})</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-4 mt-4">
                {Object.entries(errorsByType).map(([type, typeErrors]) => (
                  <div key={type} className="space-y-3">
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                      {type.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      <Badge variant="outline">{typeErrors.length}</Badge>
                    </h4>
                    {typeErrors.map(error => (
                      <Alert key={error.id} className={getErrorColor(error.severity)}>
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1">
                            {getErrorIcon(error.severity)}
                            <div className="flex-1">
                              <div className="font-medium mb-1">
                                {error.entityType.toUpperCase()} - {error.entityId}
                                {error.field && ` (${error.field})`}
                              </div>
                              <AlertDescription className="text-sm">
                                {error.message}
                              </AlertDescription>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => autoFixError(error.id)}
                              disabled={autoFixing === error.id}
                              className="flex items-center gap-2"                           >
                                AI Fix
                            </Button>
                          </div>
                        </div>
                      </Alert>
                    ))}
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="errors" className="space-y-4 mt-4">
                {errors.filter(e => e.severity === 'error').map(error => (
                  <Alert key={error.id} className="bg-red-50 border-red-200">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <AlertCircle className="h-4 w-4 text-red-500" />
                        <div className="flex-1">
                          <div className="font-medium mb-1">
                            {error.entityType.toUpperCase()} - {error.entityId}
                            {error.field && ` (${error.field})`}
                          </div>
                          <AlertDescription className="text-sm text-red-800">
                            {error.message}
                          </AlertDescription>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => autoFixError(error.id)}
                        disabled={autoFixing === error.id}
                        className="flex items-center gap-2"
                      >
                        {autoFixing === error.id ? (
                          <RefreshCw className="h-3 w-3 animate-spin" />
                        ) : (
                          <Zap className="h-3 w-3" />
                        )}
                        AI Fix
                      </Button>
                    </div>
                  </Alert>
                ))}
              </TabsContent>

              <TabsContent value="warnings" className="space-y-4 mt-4">
                {errors.filter(e => e.severity === 'warning').map(error => (
                  <Alert key={error.id} className="bg-yellow-50 border-yellow-200">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <AlertTriangle className="h-4 w-4 text-yellow-500" />
                        <div className="flex-1">
                          <div className="font-medium mb-1">
                            {error.entityType.toUpperCase()} - {error.entityId}
                            {error.field && ` (${error.field})`}
                          </div>
                          <AlertDescription className="text-sm text-yellow-800">
                            {error.message}
                          </AlertDescription>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onErrorFix(error.id)}
                        className="text-yellow-700"
                      >
                        Dismiss
                      </Button>
                    </div>
                  </Alert>
                ))}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}