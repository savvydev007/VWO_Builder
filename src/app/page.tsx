'use client'

import FlowBuilder from "@/components/flow-builder/flow-builder";
import { ErrorBoundary } from "react-error-boundary";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const ErrorFallback = ({
  error,
  resetErrorBoundary
}: {
  error: Error;
  resetErrorBoundary: () => void
}): React.ReactElement => (
  <div
    role="alert"
    className="h-screen w-screen flex flex-col items-center justify-center bg-red-50 p-8"
    aria-live="assertive"
  >
    <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
      <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" aria-hidden="true" />
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Application Error</h1>
      <p className="text-gray-600 mb-6">
        The flow builder encountered an unexpected error. Please try again.
      </p>
      <pre className="text-xs text-red-500 bg-red-100 p-2 rounded mb-6 overflow-auto">
        Error: {error.message}
      </pre>
      <Button
        onClick={resetErrorBoundary}
        className="bg-red-500 hover:bg-red-600 text-white"
        aria-label="Retry loading the flow builder"
      >
        Try Again
      </Button>
    </div>
  </div>
);

export default function Home(): React.ReactElement {
  return (
    <main
      className="h-screen w-screen overflow-hidden"
      data-testid="home-page-container"
    >
      <ErrorBoundary
        FallbackComponent={ErrorFallback}
        onError={(error, info) => {
          console.error("FlowBuilder Crash:", error, info.componentStack);
        }}
        onReset={() => {
          window.location.reload();
        }}
      >
        <FlowBuilder />
      </ErrorBoundary>
    </main>
  );
}