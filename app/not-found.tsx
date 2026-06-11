import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <Compass className="h-12 w-12 text-teal" />
      <h1 className="text-2xl font-bold">404 — Страница не найдена</h1>
      <p className="text-sm text-muted">Похоже, вы уплыли за пределы зоны мониторинга.</p>
      <Link href="/" className="btn btn-active rounded-md px-4 py-2 text-sm font-medium">
        Вернуться на карту
      </Link>
    </div>
  );
}
