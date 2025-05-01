"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ResultEntryForm } from "@/components/lab/ResultEntryForm";
import { ResultsTable } from "@/components/lab/ResultsTable";
import { mockLabResults } from "@/lib/mockData";
import type { LabResult } from "@/lib/types";
import { Toaster } from "@/components/ui/toaster";
import { BeakerIcon } from "lucide-react"; // Assuming BeakerIcon exists or use another relevant icon


export default function Home() {
  const [labResults, setLabResults] = React.useState<LabResult[]>(mockLabResults);

  const addResult = (newResult: LabResult) => {
    // Use functional update to ensure state consistency
    setLabResults(prevResults => [newResult, ...prevResults]);
  };

  const deleteResult = (id: string) => {
     // Use functional update
    setLabResults(prevResults => prevResults.filter(result => result.id !== id));
  };


  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-12 bg-background">
      <div className="w-full max-w-7xl space-y-8">
         <header className="flex items-center justify-center mb-8 text-center">
           {/* Replaced BeakerIcon with inline SVG */}
           <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--secondary))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-3"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><path d="M6 14h12"></path><path d="M14.5 10.5 12 7l-2.5 3.5"></path></svg>
          <h1 className="text-3xl font-bold text-secondary">
            LabLogix - LIMS
          </h1>
        </header>

        <Tabs defaultValue="viewResults" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="addResult">Add New Result</TabsTrigger>
            <TabsTrigger value="viewResults">View & Manage Results</TabsTrigger>
          </TabsList>
          <TabsContent value="addResult">
              <ResultEntryForm addResult={addResult} />
          </TabsContent>
          <TabsContent value="viewResults">
            <ResultsTable data={labResults} deleteResult={deleteResult} />
          </TabsContent>
        </Tabs>
      </div>
       <Toaster />
    </main>
  );
}
