"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <AlertTriangle className="h-12 w-12 text-red-400" />
      <h1 className="text-xl font-bold">Что-то пошло не так</h1>
      <p className="max-w-md text-sm text-muted">
        Произошла ошибка при отображении страницы. Попробуйте обновить — система мониторинга продолжает работать.
      </p>
      <button
        onClick={reset}
        className="btn btn-active flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
      >
        <RotateCw className="h-4 w-4" /> Повторить
      </button>
    </div>
  );
}
