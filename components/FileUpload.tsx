'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { DataEntity, ValidationError } from '@/app/page';
import { validateData } from '@/lib/validation';
import { parseWithAI } from '@/lib/ai-parser';

interface FileUploadProps {
  onDataLoaded: (entityType: 'clients' | 'workers' | 'tasks', data: DataEntity[]) => void;
  onValidationErrors: (errors: ValidationError[]) => void;
}

interface UploadedFile {
  name: string;
  type: 'clients' | 'workers' | 'tasks' | 'unknown';
  data: DataEntity[];
  status: 'uploading' | 'parsing' | 'validating' | 'complete' | 'error';
  progress: number;
}

export function FileUpload({ onDataLoaded, onValidationErrors }: FileUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const determineFileType = (filename: string, headers: string[]): 'clients' | 'workers' | 'tasks' | 'unknown' => {
    const name = filename.toLowerCase();
    const headerStr = headers.join(' ').toLowerCase();

    if (name.includes('client') || headerStr.includes('clientid') || headerStr.includes('requestedtask')) {
      return 'clients';
    }
    if (name.includes('worker') || headerStr.includes('workerid') || headerStr.includes('availableslot')) {
      return 'workers';
    }
    if (name.includes('task') || headerStr.includes('taskid') || headerStr.includes('requiredskill')) {
      return 'tasks';
    }
    return 'unknown';
  };

  const processFile = async (file: File): Promise<UploadedFile> => {
    const uploadedFile: UploadedFile = {
      name: file.name,
      type: 'unknown',
      data: [],
      status: 'uploading',
      progress: 0
    };

    try {
      // Step 1: Read file
      uploadedFile.progress = 25;
      const data = await file.arrayBuffer();
      
      // Step 2: Parse file
      uploadedFile.status = 'parsing';
      uploadedFile.progress = 50;
      
      let worksheet: XLSX.WorkSheet;
      if (file.name.endsWith('.csv')) {
        const text = new TextDecoder().decode(data);
        const workbook = XLSX.read(text, { type: 'string' });
        worksheet = workbook.Sheets[workbook.SheetNames[0]];
      } else {
        const workbook = XLSX.read(data);
        worksheet = workbook.Sheets[workbook.SheetNames[0]];
      }

      const rawData = XLSX.utils.sheet_to_json(worksheet);
      
      // Step 3: AI-powered parsing and column mapping
      uploadedFile.progress = 75;
      const headers = Object.keys(rawData[0] || {});
      uploadedFile.type = determineFileType(file.name, headers);
      
      // Use AI to clean and map the data
      // const cleanedData = await parseWithAI(rawData, uploadedFile.type);
      const cleanedData = await parseWithAI(
  rawData,
  uploadedFile.type === "unknown" ? "clients" : uploadedFile.type
);

      uploadedFile.data = cleanedData;
      
      // Step 4: Complete
      uploadedFile.status = 'complete';
      uploadedFile.progress = 100;
      
      return uploadedFile;
    } catch (error) {
      uploadedFile.status = 'error';
      uploadedFile.progress = 0;
      return uploadedFile;
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setIsProcessing(true);
    
    const processedFiles: UploadedFile[] = [];
    
    for (const file of acceptedFiles) {
      const processed = await processFile(file);
      processedFiles.push(processed);
      setFiles(prev => [...prev, processed]);
      
      // if (processed.status === 'complete') {
      //   onDataLoaded(processed.type, processed.data);
      // }
      if (processed.status === 'complete') {
  const safeType: 'clients' | 'workers' | 'tasks' =
    processed.type === 'unknown' ? 'clients' : processed.type;
  onDataLoaded(safeType, processed.data);
}

    }

    // Run validation on all uploaded data
    const allData = {
      clients: processedFiles.filter(f => f.type === 'clients').flatMap(f => f.data),
      workers: processedFiles.filter(f => f.type === 'workers').flatMap(f => f.data),
      tasks: processedFiles.filter(f => f.type === 'tasks').flatMap(f => f.data)
    };

    const errors = validateData(allData.clients, allData.workers, allData.tasks);
    onValidationErrors(errors);
    
    setIsProcessing(false);
  }, [onDataLoaded, onValidationErrors]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    multiple: true
  });

  const clearFiles = () => {
    setFiles([]);
    onValidationErrors([]);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Upload Your Data Files
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
              isDragActive 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 rounded-full bg-blue-100">
                <Upload className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">
                  {isDragActive ? 'Drop files here' : 'Drag & drop your CSV or XLSX files'}
                </h3>
                <p className="text-gray-600 mb-4">
                  Upload files for clients, workers, and tasks data
                </p>
                <Button variant="outline">
                  Choose Files
                </Button>
              </div>
            </div>
          </div>

          {files.length > 0 && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-medium">Uploaded Files</h4>
                <Button variant="outline" size="sm" onClick={clearFiles}>
                  Clear All
                </Button>
              </div>
              
              {files.map((file, index) => (
                <Card key={index} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant={file.type === 'unknown' ? 'destructive' : 'default'}
                          >
                            {file.type === 'unknown' ? 'Unknown Type' : file.type}
                          </Badge>
                          <Badge variant="outline" className="flex items-center gap-1">
                            AI Enhanced
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {file.status === 'complete' && (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      )}
                      {file.status === 'error' && (
                        <AlertCircle className="h-5 w-5 text-red-600" />
                      )}
                    </div>
                  </div>
                  
                  {file.status !== 'complete' && file.status !== 'error' && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>{file.status === 'uploading' ? 'Uploading...' : 
                              file.status === 'parsing' ? 'AI Processing...' : 
                              'Validating...'}</span>
                        <span>{file.progress}%</span>
                      </div>
                      <Progress value={file.progress} className="h-2" />
                    </div>
                  )}
                  
                  {file.status === 'complete' && (
                    <p className="text-sm text-green-600">
                      Successfully processed {file.data.length} records
                    </p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {isProcessing && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <div>
                <p className="font-medium text-blue-900">AI is analyzing your data...</p>
                <p className="text-sm text-blue-700">
                  Mapping columns, cleaning data, and running initial validations
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}